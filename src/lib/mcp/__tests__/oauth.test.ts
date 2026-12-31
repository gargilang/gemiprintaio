import { createHash } from "node:crypto";
import { decodeJwt, SignJWT } from "jose";
import {
  bacaToken,
  buatKode,
  daftarKlien,
  MASA_AKSES_DETIK,
  periksaPermintaan,
  segarkanToken,
  tukarKode,
} from "../oauth";

// Jalankan jose asli lewat Node.js 22 karena Jest belum memuat ESM secara langsung.
jest.mock("jose", () =>
  process.getBuiltinModule("node:module").createRequire(__filename)("jose"),
);
jest.mock("../sekali", () => ({ pakaiSekali: jest.fn() }), { virtual: true });
jest.mock("@/lib/services/users-service", () => ({ getUser: jest.fn() }));
import { pakaiSekali } from "../sekali";
import { getUser } from "@/lib/services/users-service";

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
  jest.mocked(getUser).mockReset().mockResolvedValue({
    id: "u1",
    nama_pengguna: "staf",
    role: "staff",
    aktif_status: 1,
  });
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

test("kode berlaku 90 detik dan sekali pakai, token akses 365 hari + refresh token berputar", async () => {
  const p = await penukaran();
  const kode = decodeJwt(p.get("code")!);
  expect(kode.exp! - kode.iat!).toBe(90);
  const hasil = await tukarKode(p);
  expect(pakaiSekali).toHaveBeenCalledWith("kode", kode.jti);
  await expect(tukarKode(p)).rejects.toThrow();

  const akses = decodeJwt(hasil.access_token);
  expect(akses.exp! - akses.iat!).toBe(MASA_AKSES_DETIK);
  expect(hasil.expires_in).toBe(MASA_AKSES_DETIK);
  await expect(bacaToken(hasil.access_token)).resolves.toBe("u1");
  expect(akses.aud).toBe(resource);
  expect(akses.scope).toBe("gemiprint");
  expect(hasil.refresh_token).toBeTruthy();

  // Refresh token tidak boleh dipakai langsung sebagai bearer access token.
  await expect(bacaToken(hasil.refresh_token)).rejects.toThrow();

  // Refresh token dapat ditukar sekali untuk akun aktif, lalu diputar (replay ditolak).
  jest
    .mocked(pakaiSekali)
    .mockReset()
    .mockResolvedValueOnce(true)
    .mockResolvedValue(false);
  const reqSegar = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: klien,
    refresh_token: hasil.refresh_token,
    resource,
  });
  const baru = await segarkanToken(reqSegar);
  expect(baru.access_token).not.toBe(hasil.access_token);
  expect(baru.refresh_token).not.toBe(hasil.refresh_token);
  await expect(bacaToken(baru.access_token)).resolves.toBe("u1");
  await expect(segarkanToken(reqSegar)).rejects.toThrow();
});

test("penyegaran token menolak akun nonaktif, akun demo, dan klien berbeda", async () => {
  const p = await penukaran();
  const { refresh_token } = await tukarKode(p);
  jest.mocked(pakaiSekali).mockReset().mockResolvedValue(true);

  jest.mocked(getUser).mockResolvedValueOnce({
    id: "u1",
    nama_pengguna: "staf",
    role: "staff",
    aktif_status: 0,
  });
  await expect(
    segarkanToken(
      new URLSearchParams({
        grant_type: "refresh_token",
        client_id: klien,
        refresh_token,
      }),
    ),
  ).rejects.toThrow();

  jest.mocked(getUser).mockResolvedValueOnce({
    id: "u1",
    nama_pengguna: "demo",
    role: "demo",
    aktif_status: 1,
  });
  await expect(
    segarkanToken(
      new URLSearchParams({
        grant_type: "refresh_token",
        client_id: klien,
        refresh_token,
      }),
    ),
  ).rejects.toThrow();

  const klienLain = await daftarKlien([tujuan]);
  await expect(
    segarkanToken(
      new URLSearchParams({
        grant_type: "refresh_token",
        client_id: klienLain,
        refresh_token,
      }),
    ),
  ).rejects.toThrow();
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
  const { access_token } = await tukarKode(tukar);
  const akses = decodeJwt(access_token);
  expect(akses.aud).toBe(resource);
  await expect(bacaToken(access_token)).resolves.toBe("u2");

  // Resource kosong eksplisit tetap ditolak.
  const resourceKosong = new URLSearchParams(izin);
  resourceKosong.set("resource", "");
  await expect(periksaPermintaan(resourceKosong)).rejects.toThrow();
});
