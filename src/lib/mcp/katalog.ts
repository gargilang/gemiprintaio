import "server-only";
import { canAccessPath } from "@/components/menuConfig";

type Mode = "baca" | "tinjau" | "aplikasi";
type Metode = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type TingkatEksekusi = "baca" | "langsung" | "tinjau" | "aplikasi";
export type Operasi = {
  jalur: string;
  metode: Metode;
  halaman: string;
  mode: Mode;
  eksekusi: TingkatEksekusi;
  keterangan: string;
};

// Daftar jalur berisiko rendah yang boleh langsung disimpan tanpa tautan persetujuan.
// Semua DELETE, uang, stok, retur, pembatalan, posting opname, dan karyawan tetap wajib tautan tinjau.
const LANGSUNG_SELALU = new Set<string>([
  "POST /api/notifikasi",
  "POST /api/pelanggan",
  "PUT /api/pelanggan",
  "POST /api/vendors",
  "PUT /api/vendors",
  "POST /api/keranjang-tersimpan",
  "POST /api/keranjang-tersimpan/[id]/jadikan-penawaran",
  "POST /api/produksi",
  "PATCH /api/produksi/[id]",
  "PATCH /api/produksi/items/[itemId]",
  "POST /api/produksi/[id]/siap-diambil",
  "POST /api/produksi/pengambilan/[orderId]/sudah-diambil",
  "POST /api/surat-jalan",
  "PUT /api/surat-jalan/[id]",
  "PATCH /api/surat-jalan/[id]",
  "POST /api/inventori/opname",
  "PUT /api/inventori/opname/[id]",
]);

// Jalur yang hanya boleh langsung disimpan untuk isi/status tertentu (non-destruktif / draf).
export function bolehLangsung(
  metode: string,
  jalur: string,
  isi?: Record<string, unknown>,
): boolean {
  if (metode === "GET" || metode === "DELETE") return false;
  const kunci = `${metode} ${jalur}`;
  if (LANGSUNG_SELALU.has(kunci)) return true;

  if (kunci === "POST /api/senin") {
    const aksi = typeof isi?.aksi === "string" ? isi.aksi : "";
    return aksi !== "" && aksi !== "hapus";
  }

  if (
    kunci === "POST /api/pesanan-pembelian" ||
    kunci === "PUT /api/pesanan-pembelian/[id]" ||
    kunci === "POST /api/penawaran" ||
    kunci === "PUT /api/penawaran/[id]"
  ) {
    const status = typeof isi?.status === "string" ? isi.status : "DRAFT";
    return status === "DRAFT";
  }

  if (
    kunci === "PATCH /api/pesanan-pembelian/[id]" ||
    kunci === "PATCH /api/penawaran/[id]"
  ) {
    const status = typeof isi?.status === "string" ? isi.status : "";
    return status === "DRAFT" || status === "SENT";
  }

  return false;
}

function tingkatEksekusi(metode: Metode, jalur: string, mode: Mode): TingkatEksekusi {
  if (mode !== "tinjau") return mode;
  const kunci = `${metode} ${jalur}`;
  if (
    LANGSUNG_SELALU.has(kunci) ||
    kunci === "POST /api/senin" ||
    kunci === "POST /api/pesanan-pembelian" ||
    kunci === "PUT /api/pesanan-pembelian/[id]" ||
    kunci === "PATCH /api/pesanan-pembelian/[id]" ||
    kunci === "POST /api/penawaran" ||
    kunci === "PUT /api/penawaran/[id]" ||
    kunci === "PATCH /api/penawaran/[id]"
  ) {
    return "langsung";
  }
  return "tinjau";
}

const admin = ["admin"];
const pengelola = [...admin, "manager"];
const barang = [...pengelola, "staff", "kasir"];
const produksi = [...pengelola, "staff", "operator"];
const operasional = [...produksi, "kasir"];
const semua = [...operasional, "user"];
type Izin = readonly [Mode, readonly string[]];
const baca: Izin = ["baca", semua];
const bacaPengelola: Izin = ["baca", pengelola];
const tinjau: Izin = ["tinjau", semua];
const kelola: Izin = ["tinjau", pengelola];
const aplikasi: Izin = ["aplikasi", semua];
const terbatas: Izin = ["aplikasi", pengelola];
const khususAdmin: Izin = ["aplikasi", admin];

// Jalur serta metode ditetapkan di sini, tanpa mengambil nama tujuan dari klien.
type Aturan = [
  jalur: string,
  halaman: string,
  keterangan: string,
  izin: Partial<Record<Metode, Izin>>,
];
const aturan: Aturan[] = [
  ["/api/auth/login", "/auth/login", "Masuk", { POST: aplikasi }],
  ["/api/auth/logout", "/beranda", "Keluar", { POST: aplikasi }],
  ["/api/auth/register", "/auth/login", "Pendaftaran akun", { POST: aplikasi }],
  ["/api/auth/me", "/pengguna", "Profil pengguna yang sedang masuk", { GET: baca }],
  [
    "/api/pengguna",
    "/pengguna",
    "Daftar akun pengguna (Admin: semua; peran lain: akun sendiri)",
    { GET: baca, POST: khususAdmin },
  ],
  [
    "/api/pengguna/[id]",
    "/pengguna",
    "Ubah akun sendiri atau kelola akun sebagai Admin",
    { PUT: aplikasi, DELETE: khususAdmin },
  ],
  ["/api/passwords", "/pengguna", "Penyimpanan kata sandi", { GET: aplikasi, POST: aplikasi }],
  ["/api/passwords/[id]", "/pengguna", "Rincian kata sandi", { GET: aplikasi, PUT: aplikasi, DELETE: aplikasi }],
  ["/api/pengaturan/toko", "/pengaturan", "Profil dan rekening toko", { GET: baca }],
  ["/api/notifikasi", "/pengaturan/notifikasi", "Notifikasi pengguna", { GET: baca, POST: tinjau }],

  ["/api/barang", "/barang", "Data barang", { GET: baca, POST: ["tinjau", barang] }],
  ["/api/barang/[id]", "/barang", "Rincian barang", { GET: baca, PUT: ["tinjau", barang], DELETE: ["tinjau", barang] }],
  ["/api", "/barang", "Komponen barang rakitan", { GET: baca, POST: kelola, DELETE: kelola }],
  ["/api/barang-komponen", "/barang", "Komponen barang rakitan", { GET: baca, POST: kelola, DELETE: kelola }],
  ["/api/inventori/adjustments", "/inventori/adjustments", "Penyesuaian stok", { POST: kelola }],
  ["/api/inventori/konversi-rol", "/barang", "Konversi / pemotongan rol barang", { POST: ["tinjau", barang] }],
  ["/api/inventori/movements", "/inventori/movements", "Riwayat mutasi stok", { GET: baca }],
  ["/api/inventori/opname", "/inventori/opname", "Opname stok", { GET: baca, POST: kelola }],
  ["/api/inventori/opname/[id]", "/inventori/opname", "Rincian dan hasil hitung opname stok", { GET: baca, PUT: kelola, DELETE: kelola }],
  ["/api/inventori/opname/[id]/posting", "/inventori/opname", "Posting penyesuaian opname stok", { POST: kelola }],
  ["/api/inventori/opname/[id]/batal", "/inventori/opname", "Batalkan draf opname stok", { POST: kelola }],
  ["/api/finishing-options", "/pos", "Pilihan finishing", { GET: baca }],
  [
    "/api/finishing-options/manage",
    "/pengaturan",
    "Pengelolaan pilihan finishing",
    { GET: bacaPengelola, POST: kelola, PUT: kelola, DELETE: kelola, PATCH: kelola },
  ],
  ["/api/master/categories", "/pengaturan", "Kategori barang", { GET: baca, POST: kelola }],
  ["/api/master/categories/[id]", "/pengaturan", "Rincian kategori barang", { GET: baca, PUT: kelola, DELETE: kelola }],
  ["/api/master/categories/reorder", "/pengaturan", "Urutan kategori barang", { PUT: kelola }],
  ["/api/master/subcategories", "/pengaturan", "Subkategori barang", { GET: baca, POST: kelola }],
  ["/api/master/subcategories/[id]", "/pengaturan", "Rincian subkategori", { PUT: kelola, DELETE: kelola }],
  ["/api/master/subcategories/reorder", "/pengaturan", "Urutan subkategori", { PUT: kelola }],
  ["/api/master/units", "/pengaturan", "Satuan barang", { GET: baca, POST: kelola }],
  ["/api/master/units/[id]", "/pengaturan", "Rincian satuan", { PUT: kelola, DELETE: kelola }],
  ["/api/master/units/reorder", "/pengaturan", "Urutan satuan", { PUT: kelola }],
  ["/api/master/quick-specs", "/pengaturan", "Spesifikasi cepat", { GET: baca, POST: kelola }],
  ["/api/master/quick-specs/[id]", "/pengaturan", "Rincian spesifikasi cepat", { PUT: kelola, DELETE: kelola }],
  ["/api/master/quick-specs/reorder", "/pengaturan", "Urutan spesifikasi cepat", { PUT: kelola }],

  ["/api/pelanggan", "/pelanggan", "Pelanggan", { GET: baca, POST: tinjau, PUT: tinjau, DELETE: tinjau }],
  ["/api/vendors", "/vendors", "Vendor", { GET: baca, POST: tinjau, PUT: tinjau, DELETE: tinjau }],
  ["/api/pembelian", "/pembelian", "Pembelian", { GET: baca, POST: kelola }],
  ["/api/pembelian/[id]", "/pembelian", "Rincian pembelian", { GET: baca, PUT: kelola, DELETE: kelola }],
  ["/api/pembelian/init-data", "/pembelian", "Data awal pembelian", { GET: baca }],
  ["/api/pembelian/debts", "/hutang", "Hutang vendor", { GET: baca }],
  ["/api/pembelian/pay-debt", "/hutang", "Pembayaran hutang", { POST: kelola }],
  ["/api/pembelian/revert-payment", "/hutang", "Pembatalan pembayaran hutang", { POST: kelola }],
  ["/api/pesanan-pembelian", "/pesanan-pembelian", "Pesanan pembelian (PO)", { GET: baca, POST: kelola }],
  [
    "/api/pesanan-pembelian/[id]",
    "/pesanan-pembelian",
    "Rincian, ubah, status, dan hapus draf pesanan pembelian",
    { GET: baca, PUT: kelola, PATCH: kelola, DELETE: kelola },
  ],
  ["/api/pesanan-pembelian/[id]/terima", "/pesanan-pembelian", "Terima barang dari pesanan pembelian", { POST: kelola }],
  ["/api/penawaran", "/penawaran", "Penawaran pelanggan", { GET: baca, POST: kelola }],
  [
    "/api/penawaran/[id]",
    "/penawaran",
    "Rincian, ubah, status, dan hapus draf penawaran",
    { GET: baca, PUT: kelola, PATCH: kelola, DELETE: kelola },
  ],
  ["/api/penawaran/[id]/konversi", "/penawaran", "Konversi penawaran menjadi penjualan POS", { POST: kelola }],
  ["/api/surat-jalan", "/surat-jalan", "Surat jalan pengiriman", { GET: baca, POST: ["tinjau", barang] }],
  [
    "/api/surat-jalan/[id]",
    "/surat-jalan",
    "Rincian, ubah, status kirim/terima, dan hapus surat jalan",
    { GET: baca, PUT: ["tinjau", barang], PATCH: ["tinjau", barang], DELETE: ["tinjau", barang] },
  ],
  ["/api/retur-penjualan", "/retur-penjualan", "Retur penjualan pelanggan", { GET: baca, POST: kelola }],
  ["/api/retur-pembelian", "/retur-pembelian", "Retur pembelian ke vendor", { GET: baca, POST: kelola }],
  ["/api/katalog-maklon", "/katalog-maklon", "Katalog maklon", { GET: baca, POST: kelola }],
  ["/api/katalog-maklon/[id]", "/katalog-maklon", "Rincian produk maklon", { PUT: kelola, DELETE: kelola }],
  ["/api/katalog-maklon/pending", "/katalog-maklon", "Maklon tertunda", { GET: baca }],
  ["/api/katalog-maklon/pending/[id]/reconcile", "/katalog-maklon", "Rekonsiliasi maklon tertunda", { POST: ["tinjau", operasional] }],
  ["/api/keranjang-tersimpan", "/pos", "Keranjang tersimpan", { GET: baca, POST: tinjau }],
  ["/api/keranjang-tersimpan/[id]", "/pos", "Rincian keranjang", { GET: baca, DELETE: tinjau }],
  ["/api/keranjang-tersimpan/[id]/jadikan-penawaran", "/penawaran", "Buat penawaran dari keranjang", { POST: tinjau }],
  ["/api/pos/init-data", "/pos", "Data awal POS", { GET: baca }],
  ["/api/pos/sales", "/pos", "Transaksi penjualan", { GET: baca, POST: tinjau }],
  ["/api/pos/sales/[id]", "/pos", "Pembatalan penjualan", { DELETE: kelola }],
  ["/api/pos/receivables", "/piutang", "Piutang pelanggan", { GET: baca }],
  ["/api/pos/pay-receivable", "/piutang", "Pembayaran piutang", { POST: tinjau }],
  ["/api/pos/sales/revert-payment", "/piutang", "Pembatalan pembayaran piutang", { POST: kelola }],
  ["/api/produksi", "/produksi/spk", "SPK produksi", { GET: baca, POST: tinjau }],
  ["/api/produksi/[id]", "/produksi/spk", "Rincian SPK", { PATCH: tinjau }],
  ["/api/produksi/items/[itemId]", "/produksi/spk", "Rincian item produksi", { PATCH: tinjau }],
  ["/api/produksi/[id]/siap-diambil", "/produksi/spk", "Tandai pesanan siap diambil", { POST: ["tinjau", produksi] }],
  ["/api/produksi/pengambilan", "/produksi/pengambilan", "Daftar pengambilan", { GET: ["baca", operasional] }],
  [
    "/api/produksi/pengambilan/[orderId]/sudah-diambil",
    "/produksi/pengambilan",
    "Tandai pesanan sudah diambil",
    { POST: ["tinjau", operasional] },
  ],

  ["/api/actor-roles", "/penggajian", "Jabatan karyawan", { GET: bacaPengelola, POST: kelola }],
  ["/api/business-actors", "/penggajian", "Data karyawan dan pengurus", { GET: bacaPengelola, POST: kelola }],
  ["/api/penggajian/komponen", "/penggajian", "Komponen gaji", { GET: bacaPengelola, POST: kelola }],
  ["/api/penggajian/pinjaman", "/penggajian", "Kasbon karyawan", { GET: bacaPengelola, POST: kelola }],
  ["/api/penggajian/proses", "/penggajian", "Proses penggajian", { GET: bacaPengelola, POST: kelola }],
  ["/api/penggajian/ringkasan-kasbon", "/penggajian", "Ringkasan kasbon", { GET: bacaPengelola }],
  ["/api/cashbook-formula", "/keuangan", "Rumus buku kas", { GET: bacaPengelola, POST: terbatas }],
  ["/api/cashbook-partner", "/keuangan", "Pengurus buku kas", { GET: bacaPengelola, POST: kelola }],
  ["/api/cashbook/delete-all", "/keuangan", "Penghapusan seluruh buku kas", { DELETE: terbatas }],
  ["/api/cashbook/override/[id]", "/keuangan", "Penggantian nilai buku kas", { PATCH: kelola, DELETE: kelola }],
  ["/api/cashbook/reorder", "/keuangan", "Urutan buku kas", { POST: kelola }],
  ["/api/evaluate", "/keuangan", "Evaluasi simulasi rumus", { POST: kelola }],
  ["/api/keuangan/cash-book", "/keuangan", "Buku kas", { GET: bacaPengelola, POST: kelola }],
  ["/api/keuangan/cash-book/[id]", "/keuangan", "Rincian buku kas", { PUT: kelola, DELETE: kelola }],
  ["/api/keuangan/categories", "/keuangan", "Kategori keuangan", { GET: bacaPengelola }],
  ["/api/keuangan/config", "/keuangan", "Pengaturan keuangan", { GET: bacaPengelola }],
  ["/api/keuangan/config/manage", "/keuangan", "Ubah kategori dan aturan keuangan", { POST: kelola }],
  ["/api/keuangan/formula-schema", "/keuangan", "Skema rumus keuangan", { GET: bacaPengelola }],
  ["/api/keuangan/ringkasan-hutang-piutang", "/keuangan", "Ringkasan hutang dan piutang", { GET: bacaPengelola }],
  ["/api/keuangan/summary-v2", "/keuangan", "Ringkasan keuangan", { GET: bacaPengelola }],
  ["/api/laporan", "/laporan", "Laporan akuntansi dan daftar periode", { GET: bacaPengelola }],
  ["/api/aktivitas", "/aktivitas", "Log audit aktivitas aplikasi", { GET: bacaPengelola }],

  ["/api/senin", "/senin", "Papan Senin.com", { GET: baca, POST: tinjau }],
  ["/api/senin/drive", "/senin/penyimpanan", "Koneksi Google Drive", { GET: khususAdmin, POST: khususAdmin }],
  ["/api/senin/lampiran", "/senin", "Lampiran Senin.com", { GET: aplikasi, POST: aplikasi }],
  ["/api/senin/lampiran/sesi", "/senin", "Sesi unggah lampiran", { POST: aplikasi, PUT: aplikasi }],
  ["/api/sync", "/pengaturan", "Sinkronisasi", { GET: aplikasi, POST: aplikasi }],
  ["/api/sync/auto", "/pengaturan", "Sinkronisasi otomatis", { GET: aplikasi, POST: aplikasi }],
  ["/api/sync/manual", "/pengaturan", "Sinkronisasi manual", { GET: aplikasi, POST: aplikasi }],
  ["/api/sync/offline-queue", "/pengaturan", "Antrean luring", { POST: aplikasi }],
];

export const semuaJalurStatis: ReadonlySet<string> = new Set(
  aturan.map(([jalur]) => jalur).filter((jalur) => !jalur.includes("[")),
);

export function operasiUntuk(role: string): Operasi[] {
  if (!semua.includes(role)) return [];
  const daftar: Operasi[] = [];
  for (const [jalur, halaman, keterangan, izin] of aturan) {
    if (!canAccessPath(role, halaman)) continue;
    for (const [metode, [mode, peran]] of Object.entries(izin)) {
      if (peran.includes(role)) {
        daftar.push({
          jalur,
          metode: metode as Metode,
          halaman,
          mode,
          eksekusi: tingkatEksekusi(metode as Metode, jalur, mode),
          keterangan,
        });
      }
    }
  }
  return daftar;
}
