/**
 * Menormalkan pesan notifikasi/galat ke Bahasa Indonesia standar sekaligus
 * menetapkan kode galat singkat (ERR-XXX) agar mudah ditelusuri di halaman Notifikasi.
 */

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
