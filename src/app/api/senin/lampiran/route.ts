import { createHash } from "node:crypto";
import {
  requireSession,
  requireNotDemo,
  AuthGuardError,
} from "@/lib/auth-guard-server";
import { db } from "@/lib/db-unified";
import { unggahDrive, unduhDrive } from "@/lib/drive-senin";
import { tabelLampiran } from "@/lib/lampiran-senin";
import { ambilPapan } from "@/lib/services/senin-service";
import type { Lampiran } from "@/lib/senin";
import { friendlyPgError } from "@/lib/pg-error";
import { z } from "zod";

export const maxDuration = 60;

const gagal = (error: string, status: number) =>
  Response.json({ error }, { status });
function tangani(e: unknown) {
  if (e instanceof AuthGuardError) return gagal("Akses ditolak.", e.status);
  return gagal(
    "Lampiran tidak tersedia. Minta admin memeriksa koneksi Google Drive.",
    502,
  );
}
export async function POST(request: Request) {
  try {
    const sesi = await requireNotDemo(await requireSession());
    const badan = await request.formData().catch(() => null);
    const hasil = z.instanceof(File).safeParse(badan?.get("berkas"));
    if (!hasil.success || !hasil.data.size)
      return gagal("Pilih berkas yang berisi data.", 422);
    const berkas = hasil.data;
    if (berkas.size > 4 * 1024 * 1024)
      return gagal("Ukuran maksimal 4 MB per berkas.", 413);
    if (
      !berkas.name.trim() ||
      berkas.name.length > 255 ||
      /[\r\n]/.test(berkas.name)
    )
      return gagal("Nama berkas tidak valid.", 422);
    const isiBerkas = Buffer.from(await berkas.arrayBuffer());
    const sidik = createHash("sha256").update(isiBerkas).digest("hex");
    const metadata: Lampiran = {
      id: crypto.randomUUID(),
      nama: berkas.name.trim(),
      jenis: berkas.type || "application/octet-stream",
      ukuran: berkas.size,
    };
    const profil = await db.queryOne("profil", {
      where: { id: sesi.uid },
      select: "aktif_status,role",
    });
    if (
      profil.error ||
      !profil.data?.aktif_status ||
      profil.data.role === "demo"
    )
      return gagal("Akses ditolak.", 403);
    const id_drive = await unggahDrive(berkas);
    const { error } = await db.insert(tabelLampiran, {
      ...metadata,
      id_drive,
      dibuat_oleh: sesi.uid,
    });
    if (error) return gagal(friendlyPgError(error, tabelLampiran), 500);
    return Response.json({ ...metadata, sidik }, { status: 201 });
  } catch (e) {
    return tangani(e);
  }
}
export async function GET(request: Request) {
  try {
    const sesi = await requireNotDemo(await requireSession());
    const id = new URL(request.url).searchParams.get("id");
    const hilang = () => gagal("Lampiran tidak ditemukan.", 404);
    if (!id || !z.string().uuid().safeParse(id).success) return hilang();
    const kiriman = new URL(request.url).searchParams.get("kiriman");
    if (!kiriman || !z.string().uuid().safeParse(kiriman).success)
      return hilang();
    const papan = await ambilPapan(sesi, kiriman);
    const cocok = (b: Lampiran) => b.id === id;
    if (
      !papan.kiriman.some(
        (k) =>
          k.lampiran.some(cocok) ||
          k.komentar.some((c) => c.lampiran.some(cocok)) ||
          (k.riwayatLampiran?.some(cocok) ?? false),
      )
    )
      return hilang();
    const { data, error } = await db.queryOne<Lampiran & { id_drive: string }>(
      tabelLampiran,
      { where: { id } },
    );
    if (error) return gagal(friendlyPgError(error, tabelLampiran), 500);
    if (!data) return hilang();
    const hasil = await unduhDrive(data.id_drive);
    const gambar = /^image\/(png|jpeg|webp|gif)$/.test(data.jenis);
    return new Response(hasil.body, {
      headers: {
        "Content-Type": gambar ? data.jenis : "application/octet-stream",
        "Content-Disposition":
          (gambar ? "inline" : "attachment") +
          "; filename*=UTF-8''" +
          encodeURIComponent(data.nama).replace(/'/g, "%27"),
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return tangani(e);
  }
}
