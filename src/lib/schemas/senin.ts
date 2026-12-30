import { z } from "zod";

const id = z.string().trim().min(1).max(160);
const nama = z.string().trim().min(1).max(300);
const lampiranItem = z.object({
  id,
  nama,
  jenis: z.string().max(180),
  ukuran: z.coerce.number().finite().int().positive(),
  sidik: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  grupVersi: z.string().trim().min(1).max(300).optional(),
  catatanVersi: z.string().trim().max(200).optional(),
});
const lampiran = z.array(lampiranItem).max(10);
const indeks = z.number().int().min(0).max(99);
const isi = z.string().trim().max(12000);
const warnaKartu = z.union([
  z.enum(["putih", "biru", "kuning", "hijau", "merah", "ungu"]),
  z.string().regex(/^#[0-9a-fA-F]{6}$/),
]);
export const saluranSchema = z.enum([
  "",
  "whatsapp",
  "email",
  "datang_langsung",
  "telepon",
  "internal",
]);
export const prioritasSchema = z.enum(["normal", "segera", "mendesak"]);
const kontakTeks = z.string().trim().max(120);
const utama = {
  judul: z.string().trim().max(200),
  isi,
  lampiran,
  warna: warnaKartu,
  tugas: z.array(id).max(200),
  tenggat: z.union([z.literal(""), z.string().date()]),
  daftar: z.array(nama).max(100),
  pilihan: z.array(nama).max(100),
};

// Hanya kolom yang ditetapkan untuk tiap tindakan yang boleh disalin ke papan.
export const skemaSenin = z
  .discriminatedUnion("aksi", [
    z.object({
      aksi: z.literal("ruang"),
      nama: nama.max(80),
      privat: z.boolean(),
      anggota: z.array(id).max(200),
    }),
    z.object({
      aksi: z.literal("buat"),
      ruang: id,
      bersama: z.boolean().default(false),
      judul: utama.judul.default(""),
      isi: utama.isi.default(""),
      warna: utama.warna.default("putih"),
      tenggat: utama.tenggat.default(""),
      tugas: utama.tugas.default([]),
      daftar: utama.daftar.default([]),
      pilihan: utama.pilihan.default([]),
      lampiran: utama.lampiran.default([]),
      saluran: saluranSchema.default(""),
      prioritas: prioritasSchema.default("normal"),
      kontakNama: kontakTeks.default(""),
      kontakInfo: kontakTeks.default(""),
    }),
    z.object({
      aksi: z.literal("ubah"),
      id,
      ...utama,
      saluran: saluranSchema.optional(),
      prioritas: prioritasSchema.optional(),
      kontakNama: kontakTeks.optional(),
      kontakInfo: kontakTeks.optional(),
    }),
    z.object({
      aksi: z.literal("atur"),
      id,
      bersama: z.boolean().optional(),
      arsip: z.boolean().optional(),
      semat: z.boolean().optional(),
      status: z
        .enum(["Belum Dimulai", "Dikerjakan", "Selesai", "Menunggu"])
        .optional(),
      tugas: z.array(id).max(200).optional(),
      prioritas: prioritasSchema.optional(),
      saluran: saluranSchema.optional(),
    }),
    z.object({ aksi: z.literal("pilih"), id, indeks }),
    z.object({ aksi: z.literal("centang"), id, indeks, nilai: z.boolean() }),
    z.object({
      aksi: z.literal("komentar"),
      id,
      isi,
      lampiran: lampiran.default([]),
    }),
    z.object({
      aksi: z.literal("versi_lampiran"),
      id,
      grupVersi: z.string().trim().min(1).max(300),
      lampiran: lampiranItem,
      catatan: z.string().trim().max(200).optional(),
    }),
    z.object({ aksi: z.literal("baca"), id }),
    z.object({ aksi: z.literal("hapus"), id }),
  ])
  .refine((a) => {
    if (a.aksi === "buat" || a.aksi === "ubah")
      return (
        a.pilihan.length !== 1 &&
        !!(
          a.judul ||
          a.isi ||
          a.lampiran.length ||
          a.daftar.length ||
          a.pilihan.length
        )
      );
    if (a.aksi === "komentar") return !!(a.isi || a.lampiran.length);
    if (a.aksi === "atur")
      return Object.entries(a).some(
        ([kunci, nilai]) =>
          kunci !== "aksi" && kunci !== "id" && nilai !== undefined,
      );
    return true;
  });
