import "server-only";
import { createHash, createHmac, randomUUID } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { pakaiSekali } from "./sekali";

const penerbit = "https://app.gemiprint.com";
const sumber = penerbit + "/api/mcp";
type Jenis = "klien" | "kode" | "akses";

function wajib(ok: unknown): asserts ok {
  if (!ok) throw new Error("Permintaan OAuth gemiprint tidak sah.");
}

function kunci(jenis: Jenis) {
  const rahasia = process.env.SESSION_SECRET;
  wajib(rahasia && rahasia.length >= 32);
  return createHmac("sha256", rahasia)
    .update("gemiprint:mcp:oauth:" + jenis)
    .digest();
}

function sidik(nilai: string) {
  return createHash("sha256").update(nilai).digest("base64url");
}

function terbitkan(
  jenis: Jenis,
  data: Record<string, unknown>,
  durasi: string,
) {
  return new SignJWT(data)
    .setProtectedHeader({ alg: "HS256", typ: "mcp-" + jenis })
    .setIssuer(penerbit)
    .setAudience(sumber)
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime(durasi)
    .sign(kunci(jenis));
}

async function periksa(jenis: Jenis, token: string) {
  wajib(token && token.length <= 4096);
  const { payload } = await jwtVerify(token, kunci(jenis), {
    issuer: penerbit,
    audience: sumber,
    typ: "mcp-" + jenis,
    algorithms: ["HS256"],
    requiredClaims: ["exp", "iat", "jti"],
  });
  return payload;
}

// ID klien hanya memuat sidik alamat yang diizinkan dan tidak memerlukan tabel klien.
export async function daftarKlien(redirectUris: string[]): Promise<string> {
  wajib(
    Array.isArray(redirectUris) &&
      redirectUris.length > 0 &&
      redirectUris.length <= 10,
  );
  for (const uri of redirectUris) {
    wajib(
      typeof uri === "string" &&
        uri.length <= 2048 &&
        /^https?:\/\//.test(uri) &&
        !/[\s#\\]/.test(uri),
    );
    const url = new URL(uri);
    wajib(!url.username && !url.password);
    wajib(
      url.protocol === "https:" ||
        ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname),
    );
    for (const nama of ["code", "state", "error", "iss"])
      wajib(!url.searchParams.has(nama));
  }
  return terbitkan("klien", { tujuan: redirectUris.map(sidik) }, "365d");
}

function periksaUmum(p: URLSearchParams) {
  wajib(new Set(p.keys()).size === p.size);
  const res = p.get("resource");
  const ruangLingkup = p.get("scope");
  // Jika klien mengirim resource, nilainya wajib persis URL MCP; jika dikosongkan/dihilangkan,
  // token tetap terikat ke satu-satunya audiens resmi gemiprint (/api/mcp).
  wajib(
    (res === null || res === sumber) &&
      (!ruangLingkup || ruangLingkup === "gemiprint"),
  );
  const klien = p.get("client_id");
  const tujuan = p.get("redirect_uri");
  wajib(klien && tujuan);
  return { klien, tujuan };
}

export async function periksaPermintaan(p: URLSearchParams): Promise<void> {
  const { klien, tujuan } = periksaUmum(p);
  wajib(
    p.get("response_type") === "code" &&
      p.get("code_challenge_method") === "S256",
  );
  wajib(/^[A-Za-z0-9_-]{43}$/.test(p.get("code_challenge") ?? ""));
  const data = await periksa("klien", klien);
  wajib(Array.isArray(data.tujuan) && data.tujuan.includes(sidik(tujuan)));
}

export async function buatKode(
  p: URLSearchParams,
  uid: string,
): Promise<string> {
  await periksaPermintaan(p);
  wajib(uid);
  return terbitkan(
    "kode",
    {
      sub: uid,
      klien: sidik(p.get("client_id")!),
      tujuan: sidik(p.get("redirect_uri")!),
      tantangan: p.get("code_challenge"),
    },
    "90s",
  );
}

export async function tukarKode(p: URLSearchParams): Promise<string> {
  const { klien, tujuan } = periksaUmum(p);
  const verifier = p.get("code_verifier");
  wajib(
    p.get("grant_type") === "authorization_code" &&
      verifier &&
      /^[A-Za-z0-9._~-]{43,128}$/.test(verifier),
  );
  const kode = await periksa("kode", p.get("code") ?? "");
  wajib(
    kode.sub &&
      kode.jti &&
      kode.klien === sidik(klien) &&
      kode.tujuan === sidik(tujuan) &&
      kode.tantangan === sidik(verifier),
  );
  wajib(await pakaiSekali("kode", kode.jti));
  return terbitkan(
    "akses",
    { sub: kode.sub, scope: "gemiprint", client_id: klien },
    "24h",
  );
}

export async function bacaToken(token: string): Promise<string> {
  const data = await periksa("akses", token);
  wajib(data.sub && data.scope === "gemiprint");
  return data.sub;
}
