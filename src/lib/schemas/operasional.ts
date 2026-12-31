import { z } from "zod";

const angka = z.coerce.number().finite();

// ── Pesanan Pembelian (PO) ───────────────────────────────────────────────────
export const poStatusEnum = z.enum([
  "DRAFT",
  "SENT",
  "PARTIAL_RECEIVED",
  "RECEIVED",
  "CANCELLED",
]);

const poItemSchema = z
  .object({
    barang_id: z.string().trim().min(1),
    harga_satuan_id: z.string().nullable().optional(),
    jumlah: angka.positive(),
    nama_satuan: z.string().trim().min(1),
    faktor_konversi: angka.positive().default(1),
    harga_satuan: angka.nonnegative(),
    subtotal: angka.nonnegative().optional(),
    panjang: angka.positive().nullable().optional(),
    lebar: angka.positive().nullable().optional(),
    jumlah_roll: angka.int().min(1).nullable().optional(),
  })
  .passthrough();

export const upsertPesananPembelianSchema = z
  .object({
    nomor_po: z.string().optional(),
    vendor_id: z.string().nullable().optional(),
    tanggal: z.string().date().optional(),
    expected_date: z.string().date().nullable().optional(),
    status: poStatusEnum.optional(),
    catatan: z.string().nullable().optional(),
    kena_ppn: z.boolean().optional(),
    ppn_persen: angka.nonnegative().optional(),
    ppn_metode: z.enum(["EKSKLUSIF", "INKLUSIF"]).optional(),
    items: z.array(poItemSchema).min(1, "Minimal satu item pesanan pembelian"),
  })
  .passthrough();

export const statusPesananPembelianSchema = z.object({
  status: poStatusEnum,
});

export const terimaPesananPembelianSchema = z
  .object({
    nomor_faktur: z.string().optional(),
    tanggal: z.string().date().optional(),
    metode_pembayaran: z.string().trim().min(1).default("CASH"),
    jumlah_dibayar: angka.nonnegative().nullable().optional(),
    catatan: z.string().nullable().optional(),
    diterima_oleh: z.string().nullable().optional(),
    items: z
      .array(
        z.object({
          purchase_order_item_id: z.string().trim().min(1),
          qty: angka.positive(),
        }),
      )
      .min(1, "Minimal satu item yang diterima"),
  })
  .passthrough();

// ── Penawaran (Quotation) ────────────────────────────────────────────────────
export const penawaranStatusEnum = z.enum([
  "DRAFT",
  "SENT",
  "ACCEPTED",
  "CONVERTED",
  "CANCELLED",
  "EXPIRED",
]);

const penawaranItemSchema = z
  .object({
    barang_id: z.string().trim().min(1),
    harga_satuan_id: z.string().nullable().optional(),
    jumlah: angka.positive(),
    nama_satuan: z.string().trim().min(1),
    faktor_konversi: angka.positive().default(1),
    harga_satuan: angka.nonnegative(),
    subtotal: angka.nonnegative().optional(),
    panjang: angka.positive().nullable().optional(),
    lebar: angka.positive().nullable().optional(),
    jumlah_lembar: angka.int().min(1).nullable().optional(),
    tipe_item: z.enum(["BARANG", "JASA", "MAKLON"]).optional(),
    vendor_subkontrak_id: z.string().nullable().optional(),
    biaya_subkontrak: angka.nonnegative().nullable().optional(),
    metode_bayar_vendor: z
      .enum(["CASH", "NET30", "TRANSFER"])
      .nullable()
      .optional(),
    deskripsi_pekerjaan: z.string().nullable().optional(),
  })
  .passthrough();

export const upsertPenawaranSchema = z
  .object({
    nomor_penawaran: z.string().optional(),
    pelanggan_id: z.string().nullable().optional(),
    pelanggan_nama_snapshot: z.string().nullable().optional(),
    pelanggan_kota: z.string().nullable().optional(),
    tanggal: z.string().date().optional(),
    berlaku_sampai: z.string().date().nullable().optional(),
    status: penawaranStatusEnum.optional(),
    catatan: z.string().nullable().optional(),
    kena_ppn: z.boolean().optional(),
    ppn_persen: angka.nonnegative().optional(),
    ppn_metode: z.enum(["EKSKLUSIF", "INKLUSIF"]).optional(),
    items: z.array(penawaranItemSchema).min(1, "Minimal satu item penawaran"),
  })
  .passthrough();

export const statusPenawaranSchema = z.object({
  status: penawaranStatusEnum,
});

export const konversiPenawaranSchema = z
  .object({
    metode_pembayaran: z.enum([
      "CASH",
      "TRANSFER",
      "QRIS",
      "DEBIT",
      "DOWN_PAYMENT",
      "NET30",
    ]),
    jumlah_dibayar: angka.nonnegative(),
    jumlah_kembalian: angka.default(0),
    tanggal: z.string().date().optional(),
    prioritas: z.enum(["NORMAL", "KILAT"]).optional(),
    catatan: z.string().optional(),
  })
  .passthrough();

// ── Surat Jalan ──────────────────────────────────────────────────────────────
export const suratJalanStatusEnum = z.enum([
  "DRAFT",
  "TERKIRIM",
  "DITERIMA",
  "BATAL",
]);

const suratJalanItemSchema = z
  .object({
    nama_barang: z.string().trim().min(1),
    keterangan: z.string().nullable().optional(),
    ukuran: z.string().nullable().optional(),
    qty: angka.positive(),
    satuan: z.string().nullable().optional(),
    urutan: angka.int().optional(),
  })
  .passthrough();

export const createSuratJalanSchema = z
  .object({
    penjualan_id: z.string().nullable().optional(),
    pelanggan_nama: z.string().nullable().optional(),
    pelanggan_alamat: z.string().nullable().optional(),
    pelanggan_telepon: z.string().nullable().optional(),
    tanggal: z.string().date().optional(),
    nomor_kendaraan: z.string().nullable().optional(),
    pengirim_nama: z.string().nullable().optional(),
    catatan: z.string().nullable().optional(),
    items: z.array(suratJalanItemSchema).min(1, "Minimal satu item surat jalan"),
  })
  .passthrough();

export const updateSuratJalanSchema = createSuratJalanSchema.partial();

export const statusSuratJalanSchema = z.object({
  status: suratJalanStatusEnum,
  diterima_oleh: z.string().nullable().optional(),
});

// ── Retur Penjualan & Retur Pembelian ────────────────────────────────────────
export const returPenjualanSchema = z
  .object({
    sale_id: z.string().trim().min(1),
    tanggal: z.string().date().optional(),
    reason: z.string().trim().min(1, "Alasan retur wajib diisi"),
    catatan: z.string().nullable().optional(),
    items: z
      .array(
        z.object({
          item_penjualan_id: z.string().trim().min(1),
          qty: angka.positive(),
        }),
      )
      .min(1, "Minimal satu item retur"),
  })
  .passthrough();

export const returPembelianSchema = z
  .object({
    purchase_id: z.string().trim().min(1),
    tanggal: z.string().date().optional(),
    reason: z.string().trim().min(1, "Alasan retur wajib diisi"),
    catatan: z.string().nullable().optional(),
    items: z
      .array(
        z.object({
          item_pembelian_id: z.string().trim().min(1),
          qty: angka.positive(),
        }),
      )
      .min(1, "Minimal satu item retur"),
  })
  .passthrough();

// ── Opname Stok ──────────────────────────────────────────────────────────────
export const createOpnameSchema = z
  .object({
    tanggal: z.string().date().optional(),
    catatan: z.string().nullable().optional(),
    barang_ids: z.array(z.string().trim().min(1)).optional(),
  })
  .passthrough();

export const updateOpnameCountsSchema = z
  .object({
    items: z
      .array(
        z.object({
          stock_opname_item_id: z.string().trim().min(1),
          counted_qty: angka.nonnegative().optional(),
          counted_linear_m: angka.nonnegative().optional(),
          catatan: z.string().nullable().optional(),
        }),
      )
      .min(1, "Minimal satu item hasil hitung"),
  })
  .passthrough();
