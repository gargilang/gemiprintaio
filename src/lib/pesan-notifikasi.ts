/**
 * Menormalkan pesan notifikasi/galat ke Bahasa Indonesia standar sekaligus
 * menetapkan kode galat singkat (ERR-XXX) agar mudah ditelusuri di halaman Notifikasi.
 */

export interface InfoKodeGalat {
  kode: string;
  judul: string;
  penyebab: string;
  solusi: string;
}

/** Katalog resmi kode galat untuk halaman Dokumentasi dan penelusuran Notifikasi. */
export const DAFTAR_KODE_GALAT: InfoKodeGalat[] = [
  {
    kode: "ERR-401",
    judul: "Sesi berakhir atau belum masuk",
    penyebab:
      "Token login sudah kedaluwarsa (masa aktif 24 jam) atau kamu belum masuk ke akun.",
    solusi:
      "Muat ulang halaman lalu masuk kembali di halaman login. Untuk CLI Senin.com, jalankan ulang `node scripts/senin.mjs masuk`.",
  },
  {
    kode: "ERR-403",
    judul: "Tidak memiliki izin akses",
    penyebab:
      "Peran akun saat ini tidak diizinkan menjalankan aksi tersebut (mis. akun Staf mencoba menambah karyawan, akun Demo mencoba mengubah data, atau akun belum diaktifkan Admin).",
    solusi:
      "Pastikan kamu masuk memakai akun dengan peran yang sesuai (Admin/Manajer) atau minta Admin mengaktifkan akun di Pengaturan → Manajemen Pengguna.",
  },
  {
    kode: "ERR-404",
    judul: "Data atau lampiran tidak ditemukan",
    penyebab:
      "Data sudah dihapus, tautan tidak valid, atau kamu tidak terdaftar sebagai anggota ruang privat yang memiliki lampiran tersebut.",
    solusi:
      "Klik Muat Ulang untuk menyegarkan data terbaru. Jika lampiran berasal dari ruang privat Senin.com, minta pembuat ruang menambahkan akun kamu.",
  },
  {
    kode: "ERR-409",
    judul: "Data duplikat atau bentrok",
    penyebab:
      "Nama pengguna, email, kode barang, atau nomor dokumen sudah terpakai oleh data lain.",
    solusi:
      "Gunakan nama/kode lain yang belum dipakai atau periksa apakah data tersebut sudah tercatat sebelumnya.",
  },
  {
    kode: "ERR-413",
    judul: "Ukuran berkas melebihi batas",
    penyebab:
      "Berkas yang diunggah melampaui batas maksimal aplikasi (100 MB per berkas di Senin.com).",
    solusi:
      "Kompres berkas terlebih dahulu atau unggah file desain raksasa (seperti PSD 1–2 GB) lewat Google Drive Desktop lalu bagikan catatan/referensinya di Senin.com.",
  },
  {
    kode: "ERR-422",
    judul: "Isian formulir belum valid",
    penyebab:
      "Ada kolom wajib yang masih kosong, format tanggal/angka salah, atau rentang nomor (seperti NSFP) terbalik.",
    solusi:
      "Periksa pesan peringatan di dekat kolom formulir, lengkapi data yang diminta, lalu coba simpan kembali.",
  },
  {
    kode: "ERR-429",
    judul: "Terlalu banyak percobaan",
    penyebab:
      "Terlalu banyak percobaan login atau pendaftaran dalam waktu singkat sehingga pembatas keamanan aktif sementara.",
    solusi:
      "Tunggu beberapa menit sebelum mencoba lagi, dan pastikan nama pengguna serta kata sandi sudah benar.",
  },
  {
    kode: "ERR-NET",
    judul: "Koneksi jaringan terputus atau lambat",
    penyebab:
      "Internet lokal/kapal terputus, koneksi dibatasi, atau waktu tunggu permintaan habis sebelum server merespons.",
    solusi:
      "Periksa sambungan internet, coba lagi beberapa saat, dan untuk data besar di Senin.com tunggu hingga progres unggah mencapai 100%.",
  },
  {
    kode: "ERR-DRV",
    judul: "Kendala koneksi atau privasi Google Drive",
    penyebab:
      "Koneksi OAuth Google Drive belum terhubung, izin dicabut, kuota penuh, atau folder `gemiprint AIO - Senin.com` sempat dibagikan ke luar.",
    solusi:
      "Minta Admin membuka `/senin/penyimpanan` untuk memeriksa status akun Google Drive, memastikan folder tetap privat, atau klik Hubungkan Ulang dengan akun semula.",
  },
  {
    kode: "ERR-PRD",
    judul: "Periode akuntansi sudah ditutup",
    penyebab:
      "Transaksi bertanggal pada bulan yang sudah dikunci melalui fitur Tutup Periode tidak boleh diubah agar laporan keuangan tetap konsisten.",
    solusi:
      "Gunakan tanggal pada periode berjalan, atau minta Admin/Manajer membuka kembali periode terkait di Pengaturan → Umum → Tutup Periode.",
  },
  {
    kode: "ERR-SRV",
    judul: "Gangguan server atau konfigurasi",
    penyebab:
      "Server produksi sedang memuat ulang, konfigurasi variabel lingkungan belum lengkap, atau terjadi galat internal sementara.",
    solusi:
      "Tunggu 1 menit lalu muat ulang halaman. Jika berlanjut, catat waktu dan halaman asal dari menu Notifikasi lalu laporkan ke pengelola.",
  },
  {
    kode: "ERR-000",
    judul: "Galat umum lainnya",
    penyebab:
      "Kesalahan spesifik yang tidak masuk kategori standar di atas (rincian tertulis langsung di isi pesan).",
    solusi:
      "Baca detail pesan pada kartu Notifikasi, muat ulang halaman, dan catat halaman asal bila perlu bantuan troubleshooting.",
  },
];

const PETA_PERSIS: Record<string, string> = {
  forbidden: "Kamu tidak memiliki izin untuk melakukan tindakan ini.",
  unauthorized: "Sesi berakhir atau belum masuk. Silakan masuk kembali.",
  "session invalid": "Sesi tidak valid. Silakan masuk kembali.",
  "too many attempts": "Terlalu banyak percobaan. Coba lagi beberapa saat.",
  "server misconfigured": "Konfigurasi server belum lengkap.",
  "internal server error": "Terjadi gangguan pada server. Silakan coba lagi.",
  "bad request": "Permintaan tidak valid. Periksa kembali isian kamu.",
  "not found": "Data tidak ditemukan.",
  "failed to fetch":
    "Koneksi ke server terputus. Periksa internet lalu coba lagi.",
  "load failed": "Koneksi ke server terputus. Periksa internet lalu coba lagi.",
  "network error":
    "Koneksi jaringan bermasalah. Periksa internet lalu coba lagi.",
};

const POLA_KODE_AWALAN = /^\[(ERR-[A-Z0-9]+)\]\s*/;

/** Menentukan kode galat deterministik berdasarkan isi pesan galat. */
export function kodeGalatNotifikasi(pesan: string): string {
  const cocokEksplisit = POLA_KODE_AWALAN.exec(pesan.trim());
  if (cocokEksplisit) return cocokEksplisit[1];

  const teks = pesan.toLowerCase();
  if (
    teks.includes("unauthorized") ||
    teks.includes("sesi berakhir") ||
    teks.includes("sesi tidak valid") ||
    teks.includes("belum masuk") ||
    teks.includes("masuk terlebih dahulu") ||
    /\b401\b/.test(teks)
  ) {
    return "ERR-401";
  }
  if (
    teks.includes("forbidden") ||
    teks.includes("tidak memiliki izin") ||
    teks.includes("akses ditolak") ||
    teks.includes("akun demo") ||
    teks.includes("tidak aktif") ||
    teks.includes("khusus admin") ||
    /\b403\b/.test(teks)
  ) {
    return "ERR-403";
  }
  if (
    teks.includes("not found") ||
    teks.includes("tidak ditemukan") ||
    /\b404\b/.test(teks)
  ) {
    return "ERR-404";
  }
  if (
    teks.includes("sudah digunakan") ||
    teks.includes("sudah ada") ||
    teks.includes("duplikat") ||
    /\b409\b/.test(teks)
  ) {
    return "ERR-409";
  }
  if (
    teks.includes("ukuran maksimal") ||
    teks.includes("terlalu besar") ||
    /\b413\b/.test(teks)
  ) {
    return "ERR-413";
  }
  if (
    teks.includes("too many attempts") ||
    teks.includes("terlalu banyak percobaan") ||
    /\b429\b/.test(teks)
  ) {
    return "ERR-429";
  }
  if (
    teks.includes("periode") &&
    (teks.includes("tutup") || teks.includes("closed") || teks.includes("kunci"))
  ) {
    return "ERR-PRD";
  }
  if (teks.includes("google drive") || teks.includes("lampiran")) {
    return "ERR-DRV";
  }
  if (
    teks.includes("failed to fetch") ||
    teks.includes("load failed") ||
    teks.includes("networkerror") ||
    teks.includes("network error") ||
    teks.includes("koneksi") ||
    teks.includes("terputus") ||
    teks.includes("timeout")
  ) {
    return "ERR-NET";
  }
  if (
    teks.includes("wajib") ||
    teks.includes("tidak valid") ||
    teks.includes("invalid") ||
    teks.includes("minimal") ||
    teks.includes("maksimal") ||
    teks.includes("rentang") ||
    /\b422\b/.test(teks)
  ) {
    return "ERR-422";
  }
  if (
    teks.includes("server components render") ||
    teks.includes("internal server error") ||
    teks.includes("server misconfigured") ||
    teks.includes("konfigurasi server") ||
    /\b50[023]\b/.test(teks)
  ) {
    return "ERR-SRV";
  }
  return "ERR-000";
}

/** Menerjemahkan pesan galat berbahasa Inggris/teknis ke Bahasa Indonesia standar. */
export function normalisasiPesanNotifikasi(pesan: string): string {
  const tanpaKode = pesan.trim().replace(POLA_KODE_AWALAN, "").trim();
  if (!tanpaKode) return "Terjadi kesalahan. Silakan coba lagi.";

  const cocokPersis = PETA_PERSIS[tanpaKode.toLowerCase()];
  if (cocokPersis) return cocokPersis;

  if (
    /^networkerror\b/i.test(tanpaKode) ||
    /^typeerror:\s*failed to fetch/i.test(tanpaKode)
  ) {
    return "Koneksi ke server terputus. Periksa internet lalu coba lagi.";
  }

  if (
    /an error occurred in the server components render/i.test(tanpaKode) ||
    /omitted in production builds to avoid leaking sensitive details/i.test(
      tanpaKode,
    )
  ) {
    return "Permintaan tidak dapat diproses. Periksa hak akses atau coba lagi.";
  }

  if (/^failed to /i.test(tanpaKode)) {
    return "Gagal memproses permintaan. Silakan coba lagi.";
  }

  if (/^invalid /i.test(tanpaKode)) {
    return "Data yang dikirim tidak valid. Periksa kembali isian kamu.";
  }

  if (/not found$/i.test(tanpaKode)) {
    return "Data tidak ditemukan.";
  }

  return tanpaKode;
}

/** Mengembalikan pesan Bahasa Indonesia bersih beserta kode galat khusus untuk tipe `error`. */
export function formatNotifikasiUntukTampil(
  tipe: string,
  pesan: string,
): { pesan: string; kode?: string } {
  const pesanBersih = normalisasiPesanNotifikasi(pesan);
  if (tipe !== "error") return { pesan: pesanBersih };
  return {
    pesan: pesanBersih,
    kode: kodeGalatNotifikasi(pesan),
  };
}
