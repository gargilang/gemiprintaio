import "server-only";
import { createHmac, randomUUID } from "node:crypto";
import { EncryptJWT, jwtDecrypt } from "jose";
import { z } from "zod";
import { AuthGuardError, requireNotDemo } from "@/lib/auth-guard-server";
import { ambilPapan } from "@/lib/services/senin-service";
import { siapkanOperasi, type PermintaanOperasi } from "@/lib/mcp/operasi";
import { asal } from "./alamat";
import type { SessionPayload } from "@/lib/session";

export const asalTugas = asal;
const tujuan = asalTugas + "/api/senin/persetujuan-mcp";
const teks = (maks: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(maks)
    .refine((s) => !/[\p{C}\p{Zl}\p{Zp}]/u.test(s));
const draf = z.object({ ruang: teks(160), judul: teks(100), isi: teks(300) });
const operasi = z
  .object({
    jalur: z.string(),
    metode: z.string().regex(/^(POST|PUT|PATCH|DELETE)$/),
    parameter: z.record(z.string()),
    kueri: z.record(z.string()),
    isi: z.record(z.unknown()),
  })
  .strict();
const identitas = z.object({
  sub: z.string().min(1),
  peran: z.string().min(1),
  jti: z.string().uuid(),
});
const muatan = z.discriminatedUnion("jenis", [
  identitas.merge(draf).extend({
    jenis: z.literal("senin"),
    nama: z.string(),
    privat: z.boolean(),
  }),
  identitas.extend({ jenis: z.literal("api"), data: operasi, url: z.string() }),
]);

function kunci() {
  const rahasia = process.env.SESSION_SECRET;
  if (!rahasia || rahasia.length < 32)
    throw new Error("Rahasia sesi tidak tersedia.");
  return createHmac("sha256", rahasia)
    .update("gemiprint/mcp/persetujuan-senin/v1")
    .digest();
}

async function cariRuang(sesi: SessionPayload, id: string) {
  const papan = await ambilPapan(sesi);
  const ruang = papan.ruang.find((r) => r.id === id);
  if (!ruang || papan.hanyaBaca)
    throw new AuthGuardError("Ruang tidak tersedia.", 403);
  return ruang;
}

export async function tautanTugas(
  sesi: SessionPayload,
  data: z.input<typeof draf>,
): Promise<string> {
  await requireNotDemo(sesi);
  const tugas = draf.parse(data);
  const { nama, privat } = await cariRuang(sesi, tugas.ruang);
  return bungkus(sesi, { jenis: "senin", ...tugas, nama, privat });
}

function tinjau(sesi: SessionPayload, data: z.infer<typeof operasi>) {
  const hasil = siapkanOperasi(sesi.role, data, "tinjau");
  const url = new URL(hasil.url);
  if (
    url.origin !== asalTugas ||
    url.username ||
    url.password ||
    url.hash ||
    (url.pathname !== "/api" && !url.pathname.startsWith("/api/"))
  )
    throw new AuthGuardError("Tujuan tidak sah.", 403);
  return hasil;
}

export async function tautanOperasi(
  sesi: SessionPayload,
  masukan: PermintaanOperasi,
): Promise<string> {
  await requireNotDemo(sesi);
  const data = operasi.parse(masukan);
  const { url } = tinjau(sesi, data);
  return bungkus(sesi, { jenis: "api", data, url });
}

async function bungkus(sesi: SessionPayload, data: Record<string, unknown>) {
  const kode = await new EncryptJWT({ ...data, peran: sesi.role })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setSubject(sesi.uid)
    .setAudience(tujuan)
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime("10m")
    .encrypt(kunci());
  if (kode.length > 6000)
    throw new AuthGuardError(
      "Data terlalu panjang untuk tautan. Gunakan formulir gemiprint.",
      413,
    );
  return tujuan + "?kode=" + kode;
}

export async function periksaTugas(sesi: SessionPayload, kode: string) {
  if (!kode || kode.length > 6000)
    throw new AuthGuardError("Tautan tidak valid.", 400);
  const rahasia = kunci();
  const hasil = await jwtDecrypt(kode, rahasia, {
    audience: tujuan,
    keyManagementAlgorithms: ["dir"],
    contentEncryptionAlgorithms: ["A256GCM"],
    requiredClaims: ["exp", "iat"],
    maxTokenAge: "10m",
    currentDate: new Date(),
  }).catch(() => null);
  const data = muatan.safeParse(hasil?.payload);
  if (!data.success)
    throw new AuthGuardError("Tautan tidak valid atau sudah kedaluwarsa.", 400);
  const tugas = data.data;
  if (tugas.sub !== sesi.uid || tugas.peran !== sesi.role)
    throw new AuthGuardError("Akun tidak cocok.", 403);
  if (tugas.jenis === "api") {
    const hasil = tinjau(sesi, tugas.data);
    if (hasil.url !== tugas.url)
      throw new AuthGuardError("Tujuan berubah.", 409);
    return { ...tugas, keterangan: hasil.keterangan };
  }
  const ruang = await cariRuang(sesi, tugas.ruang);
  if (ruang.privat !== tugas.privat || ruang.nama !== tugas.nama)
    throw new AuthGuardError("Ruang telah berubah.", 409);
  return tugas;
}
