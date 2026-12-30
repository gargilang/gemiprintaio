import { NextRequest } from "next/server";
import {
  AuthGuardError,
  requireNotDemo,
  requireSession,
} from "@/lib/auth-guard-server";
import { db } from "@/lib/db-unified";
import {
  buatSesiUnggahDrive,
  verifikasiBerkasDrive,
} from "@/lib/drive-senin";
import { tabelLampiran } from "@/lib/lampiran-senin";
import { MAKS_UKURAN_LAMPIRAN } from "@/lib/pratinjau-dokumen";
import type { Lampiran } from "@/lib/senin";
import { friendlyPgError } from "@/lib/pg-error";
import { z } from "zod";

const gagal = (error: string, status: number) =>
  Response.json({ error }, { status });

const skemaMulai = z.object({
  nama: z
    .string()
    .trim()
    .min(1)
    .max(255)
    .refine((v) => !/[\r\n]/.test(v), "Nama berkas tidak valid."),
  jenis: z.string().max(180).default("application/octet-stream"),
  ukuran: z.coerce.number().finite().int().positive(),
});

const skemaSelesai = z.object({
  id_drive: z.string().regex(/^[A-Za-z0-9_-]+$/),
  nama: z
    .string()
    .trim()
    .min(1)
    .max(255)
    .refine((v) => !/[\r\n]/.test(v), "Nama berkas tidak valid.")
    .optional(),
  jenis: z.string().max(180).optional(),
});

async function sesiAktif() {
  const sesi = await requireNotDemo(await requireSession());
  const profil = await db.queryOne("profil", {
    where: { id: sesi.uid },
    select: "aktif_status,role",
  });
  if (
    profil.error ||
    !profil.data?.aktif_status ||
    profil.data.role === "demo"
  ) {
    throw new AuthGuardError("Akses ditolak.", 403);
  }
  return sesi;
}

function tangani(e: unknown) {
  if (e instanceof AuthGuardError) return gagal("Akses ditolak.", e.status);
  return gagal(
    "Gagal menyiapkan unggahan Google Drive. Periksa koneksi dan coba lagi.",
    502,
  );
}

/** Membuat URL sesi Google Drive Resumable Upload agar berkas besar hingga 100 MB diunggah langsung ke Drive. */
export async function POST(request: NextRequest) {
  try {
    const sesi = await sesiAktif();
    const asal = request.nextUrl.origin;
    if (request.headers.get("origin") !== asal) {
      return gagal("Asal permintaan tidak sesuai.", 403);
    }

    const badan = await request.json().catch(() => null);
    const hasil = skemaMulai.safeParse(badan);
    if (!hasil.success) {
      return gagal("Periksa nama, jenis, dan ukuran berkas.", 422);
    }
    if (hasil.data.ukuran > MAKS_UKURAN_LAMPIRAN) {
      return gagal("Ukuran maksimal 100 MB per berkas.", 413);
    }

    const sesiUnggah = await buatSesiUnggahDrive({
      nama: hasil.data.nama,
      jenis: hasil.data.jenis || "application/octet-stream",
      ukuran: hasil.data.ukuran,
      asal,
      uid: sesi.uid,
    });
    return Response.json(sesiUnggah, { status: 200 });
  } catch (e) {
    return tangani(e);
  }
}

/** Memverifikasi berkas yang selesai diunggah ke Google Drive lalu mencatat metadatanya ke database. */
export async function PUT(request: NextRequest) {
  try {
    const sesi = await sesiAktif();
    const badan = await request.json().catch(() => null);
    const hasil = skemaSelesai.safeParse(badan);
    if (!hasil.success) {
      return gagal("Data berkas unggahan tidak valid.", 422);
    }

    const terverifikasi = await verifikasiBerkasDrive(
      hasil.data.id_drive,
      sesi.uid,
      MAKS_UKURAN_LAMPIRAN,
    );

    const metadata: Lampiran = {
      id: crypto.randomUUID(),
      nama: hasil.data.nama ?? terverifikasi.nama,
      jenis: hasil.data.jenis || terverifikasi.jenis,
      ukuran: terverifikasi.ukuran,
    };

    const { error } = await db.insert(tabelLampiran, {
      ...metadata,
      id_drive: terverifikasi.id_drive,
      dibuat_oleh: sesi.uid,
    });
    if (error) return gagal(friendlyPgError(error, tabelLampiran), 500);

    return Response.json(
      {
        ...metadata,
        ...(terverifikasi.sidik ? { sidik: terverifikasi.sidik } : {}),
      },
      { status: 201 },
    );
  } catch (e) {
    return tangani(e);
  }
}
