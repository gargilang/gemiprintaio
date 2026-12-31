import { createHash } from "node:crypto";
import { decodeJwt, SignJWT } from "jose";
import {
  bacaToken,
  buatKode,
  daftarKlien,
  periksaPermintaan,
  tukarKode,
} from "../oauth";

// Jalankan jose asli lewat Node.js 22 karena Jest belum memuat ESM secara langsung.
jest.mock("jose", () =>
  process.getBuiltinModule("node:module").createRequire(__filename)("jose"),
);
jest.mock("../sekali", () => ({ pakaiSekali: jest.fn() }), { virtual: true });
import { pakaiSekali } from "../sekali";

const rahasia = process.env.SESSION_SECRET;
const tujuan = "http://127.0.0.1:1234/callback";
const verifier = "a".repeat(43);
const resource = "https://app.gemiprint.com/api/mcp";
const challenge = createHash("sha256").update(verifier).digest("base64url");
let izin: URLSearchParams;
let klien: string;
beforeEach(async () => {
  process.env.SESSION_SECRET = "kunci untuk pengujian lokal saja".repeat(2);
  jest
    .mocked(pakaiSekali)
    .mockReset()
    .mockResolvedValueOnce(true)
    .mockResolvedValue(false);
  klien = await daftarKlien([tujuan]);
  izin = new URLSearchParams({
    client_id: klien,
    redirect_uri: tujuan,
    response_type: "code",
    code_challenge_method: "S256",
    code_challenge: challenge,
    resource,
  });
});
afterAll(() => {
  if (rahasia === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = rahasia;
});

async function penukaran() {
  return new URLSearchParams({
    grant_type: "authorization_code",
    client_id: klien,
    redirect_uri: tujuan,
    code: await buatKode(izin, "u1"),
    code_verifier: verifier,
    resource,
  });
}

test("kode berlaku 90 detik dan hanya dapat dipakai sekali, token berlaku 24 jam", async () => {
  const p = await penukaran();
  const kode = decodeJwt(p.get("code")!);
  expect(kode.exp! - kode.iat!).toBe(90);
  const token = await tukarKode(p);
  expect(pakaiSekali).toHaveBeenCalledWith("kode", kode.jti);
  await expect(tukarKode(p)).rejects.toThrow();
  const akses = decodeJwt(token);
  expect(akses.exp! - akses.iat!).toBe(86400);
  await expect(bacaToken(token)).resolves.toBe("u1");
  expect(akses.aud).toBe(resource);
  expect(akses.scope).toBe("gemiprint");
});

test("tolak kode, klien dan sesi aplikasi sebagai token MCP", async () => {
  const sesi = await new SignJWT({ uid: "u1", role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .sign(new TextEncoder().encode(process.env.SESSION_SECRET));
  for (const salah of [sesi, klien, await buatKode(izin, "u1")]) {
    await expect(bacaToken(salah)).rejects.toThrow();
  }
});

test.each([
  "http://example.org/",
  "https://example.org/#",
  "https://example.org/#fragment",
  "https://user@example.org",
  "javascript:foo",
  "https://example.org/?code=test",
])("tolak pengalihan tidak aman %s", async (uri) => {
  await expect(daftarKlien([uri])).rejects.toThrow();
});

test.each([
  ["scope", "admin"],
  ["client_id", "palsu"],
  ["resource", "https://lain.test"],
  ["redirect_uri", tujuan + "x"],
  ["response_type", "token"],
  ["code_challenge_method", "plain"],
  ["code_challenge", "pendek"],
])("tolak permintaan izin dengan %s tidak sah", async (k, v) => {
  izin.set(k, v);
  await expect(periksaPermintaan(izin)).rejects.toThrow();
});

test("tolak parameter ganda", async () => {
  izin.append("redirect_uri", tujuan);
  await expect(periksaPermintaan(izin)).rejects.toThrow();
});

test("validasi PKCE, klien, tujuan dan sumber daya sebelum memakai kode", async () => {
  const p = await penukaran();
  for (const [k, v] of [
    ["client_id", await daftarKlien([tujuan])],
    ["redirect_uri", tujuan + "y"],
    ["resource", "https://lain.test"],
    ["grant_type", "password"],
    ["code_verifier", "b".repeat(43)],
  ]) {
    const salah = new URLSearchParams(p);
    salah.set(k, v);
    await expect(tukarKode(salah)).rejects.toThrow();
  }
  expect(pakaiSekali).not.toHaveBeenCalled();
});

test("kompatibel dengan klien yang tidak mengirim parameter resource atau scope kosong", async () => {
  const tanpaResource = new URLSearchParams(izin);
  tanpaResource.delete("resource");
  tanpaResource.set("scope", "");
  await expect(periksaPermintaan(tanpaResource)).resolves.toBeUndefined();

  const kode = await buatKode(tanpaResource, "u2");
  const tukar = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: klien,
    redirect_uri: tujuan,
    code: kode,
    code_verifier: verifier,
  });
  const token = await tukarKode(tukar);
  const akses = decodeJwt(token);
  expect(akses.aud).toBe(resource);
  await expect(bacaToken(token)).resolves.toBe("u2");

  // Resource kosong eksplisit tetap ditolak.
  const resourceKosong = new URLSearchParams(izin);
  resourceKosong.set("resource", "");
  await expect(periksaPermintaan(resourceKosong)).rejects.toThrow();
});
