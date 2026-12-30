"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertIcon,
  ClipboardIcon,
  DocumentIcon,
  SearchIcon,
  UsersIcon,
} from "@/components/icons/ContentIcons";
import { DAFTAR_KODE_GALAT } from "@/lib/pesan-notifikasi";

type TabDokumentasi = "ringkasan" | "peran" | "senin" | "troubleshooting";

const TAB_DAFTAR: Array<{ id: TabDokumentasi; label: string }> = [
  { id: "ringkasan", label: "Ringkasan & Modul" },
  { id: "peran", label: "Peran & Hak Akses" },
  { id: "senin", label: "Senin.com & Drive" },
  { id: "troubleshooting", label: "Troubleshooting & Kode Error" },
];

const MODUL_UTAMA = [
  {
    nama: "POS / Kasir, Parkir Keranjang & Penjualan",
    ringkas:
      "Penjualan barang stok, jasa, dan katalog extra/maklon (otomatis membuat pesanan pembelian vendor). Mendukung Keranjang Tersimpan (parkir transaksi lalu ubah ke penawaran), perhitungan ukuran rol (Lebar × Panjang), cetak struk thermal, faktur A4, surat jalan, penawaran, retur, dan piutang.",
  },
  {
    nama: "Produksi (SPK, Pengambilan & Prompt AI)",
    ringkas:
      "Pelacakan status SPK, finishing, dan pemakaian bahan; halaman Pengambilan untuk daftar pesanan siap diambil sekaligus terima pelunasan piutang; serta pembuat prompt brief desain AI.",
  },
  {
    nama: "Inventori & Bahan Rol",
    ringkas:
      "Buku mutasi stok (inventory movements) sebagai sumber kebenaran stok dan harga pokok rata-rata (AVCO). Mendukung varian lebar rol, potong/konversi rol, penyesuaian stok, catat rusak, dan opname stok per rol.",
  },
  {
    nama: "Pembelian, Katalog Extra & Relasi",
    ringkas:
      "Pencatatan pembelian tunai maupun tempo (hutang/NET30/COD), pesanan pembelian (PO) dengan saran restock otomatis, rekonsiliasi katalog extra/maklon, retur pembelian, serta manajemen data pelanggan dan vendor.",
  },
  {
    nama: "Keuangan, Karyawan/Penggajian, PPN & Tutup Periode",
    ringkas:
      "Buku kas berbasis rumus (AST engine), bagi hasil pengurus, komponen gaji & kasbon karyawan lengkap dengan cetak slip gaji, PPN masukan/keluaran beserta pool NSFP, laporan bulanan PDF, dan fitur Tutup Periode (khusus Admin & Manajer).",
  },
  {
    nama: "Akun, Brankas Kata Sandi, Notifikasi & Alat Bantu",
    ringkas:
      "Manajemen pengguna dengan brankas kredensial terenkripsi (AES-256-GCM), Pusat Notifikasi dengan kode error (ERR-XXX), Kalkulator Mengambang di bilah atas, Mode Gelap/Terang, Mode Demo terisolasi (hanya baca), serta sinkronisasi Multi-Platform (Web, Desktop Tauri offline-first, dan Flutter Mobile).",
  },
];

const MATRIKS_PERAN = [
  {
    peran: "Admin",
    akses:
      "Akses penuh seluruh modul, kelola seluruh akun & peran pengguna, aktivasi pendaftar baru, hubungkan Google Drive Senin.com, log audit, keuangan, laporan, dan tutup periode.",
  },
  {
    peran: "Manajer",
    akses:
      "Akses operasional penuh, keuangan, karyawan/penggajian, laporan, log audit, dan tutup periode. Di tab Kelola Pengguna hanya melihat & mengubah akun sendiri.",
  },
  {
    peran: "Staf",
    akses:
      "Akses penjualan, produksi, pembelian, inventori, pelanggan/vendor, karyawan (lihat), Senin.com, dan pengaturan umum (tanpa Keuangan, Laporan, Log Audit, dan Tutup Periode).",
  },
  {
    peran: "Kasir",
    akses:
      "Fokus transaksi depan toko: POS/Kasir, surat jalan, penawaran, retur penjualan, piutang, pembelian, data barang, pelanggan, vendor, Senin.com, dan pengaturan akun sendiri.",
  },
  {
    peran: "Operator",
    akses:
      "Fokus produksi: POS, SPK, Pengambilan, Prompt AI, Pesanan Pembelian, Senin.com, dan pengaturan akun sendiri.",
  },
  {
    peran: "Pengguna (User)",
    akses:
      "Peran bawaan untuk pendaftar baru (nonaktif sampai disetujui Admin). Setelah aktif dapat membuka Beranda, Senin.com, Pengaturan Umum (tanpa Tutup Periode), Notifikasi, dan ubah profil sendiri.",
  },
];

const PANDUAN_SENIN = [
  {
    judul: "Ruang Umum & Ruang Privat",
    isi: "Ruang Umum terlihat oleh seluruh akun aktif gemiprint. Ruang Privat hanya dapat dilihat oleh pembuat dan anggota yang dipilih. Lampiran ruang privat tetap dilindungi server dan hanya bisa diunduh oleh anggota ruang tersebut.",
  },
  {
    judul: "Lampiran hingga 100 MB & Pratinjau Cepat",
    isi: "Seret berkas (drag & drop), tempel tangkapan layar (Ctrl+V), atau pilih berkas hingga 100 MB (maks. 10 berkas per kiriman/komentar). Berkas di atas 3,5 MB diunggah bertahap langsung ke Google Drive lengkap dengan progres persen. Gambar, PDF, Word (.docx), Excel/CSV, PowerPoint (.pptx), dan teks ≤ 15 MB langsung menampilkan pratinjau cepat; berkas > 15 MB tetap ringan dan langsung tersedia tombol Unduh.",
  },
  {
    judul: "Versioning Otomatis (v1, v2, v3)",
    isi: "Mengunggah ulang berkas bernama sama dengan isi berbeda di postingan atau komentar otomatis menaikkan versi (v2, v3, dst.) berbasis sidik SHA-256. Versi terbaru tampil utama dan seluruh riwayat versi lama tetap bisa dipratinjau atau diunduh lewat tombol Riwayat.",
  },
  {
    judul: "Sebutan @Nama, Pin, Warna Bebas & Hapus",
    isi: "Ketik @ di postingan atau komentar untuk menyebut anggota ruang dengan nama lengkap (otomatis menampilkan penanda @ Kamu disebut di kartu). Pembuat atau Admin dapat menyematkan (Pin) langsung dari pojok kartu, memilih warna kartu bebas dengan color picker, atau menghapus postingan.",
  },
  {
    judul: "Integrasi CLI (scripts/senin.mjs)",
    isi: "Pengelola dapat masuk sekali lewat `node scripts/senin.mjs masuk` (token sesi disimpan aman di keyring Linux selama 24 jam), melihat daftar ruang dengan `node scripts/senin.mjs ruang`, lalu menerbitkan catatan langsung lewat `node scripts/senin.mjs kirim`.",
  },
];

const LANGKAH_CEPAT_TROUBLESHOOT = [
  "Buka menu Pengaturan → Notifikasi untuk melihat riwayat pesan Gagal beserta halaman asal, waktu kejadian, dan kode error (ERR-XXX).",
  "Klik langsung badge kode ERR-XXX pada baris notifikasi untuk membuka penjelasan penyebab dan solusinya di halaman ini.",
  "Untuk kendala login/izin (ERR-401 / ERR-403), pastikan akun sudah diaktifkan Admin dan perannya sesuai kebutuhan pekerjaan.",
  "Untuk kendala unggah/unduh lampiran Senin.com (ERR-DRV), minta Admin cek `/senin/penyimpanan` dan pastikan folder `Gemiprint AIO - Senin.com` di Google Drive tetap bersifat privat.",
];

export default function HalamanDokumentasi() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-8 text-center text-sm text-slate-500">
          Memuat dokumentasi...
        </p>
      }
    >
      <KontenDokumentasi />
    </Suspense>
  );
}

function KontenDokumentasi() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const cariParam = searchParams.get("cari") ?? "";

  const initialTab: TabDokumentasi =
    tabParam === "peran" ||
    tabParam === "senin" ||
    tabParam === "troubleshooting"
      ? tabParam
      : "ringkasan";

  const [activeTab, setActiveTab] = useState<TabDokumentasi>(initialTab);
  const [cari, setCari] = useState(cariParam);

  const kata = cari.trim().toLowerCase();

  const kodeTerfilter = useMemo(() => {
    if (!kata) return DAFTAR_KODE_GALAT;
    return DAFTAR_KODE_GALAT.filter((item) =>
      [item.kode, item.judul, item.penyebab, item.solusi].some((v) =>
        v.toLowerCase().includes(kata),
      ),
    );
  }, [kata]);

  const modulTerfilter = useMemo(() => {
    if (!kata) return MODUL_UTAMA;
    return MODUL_UTAMA.filter((m) =>
      `${m.nama} ${m.ringkas}`.toLowerCase().includes(kata),
    );
  }, [kata]);

  const peranTerfilter = useMemo(() => {
    if (!kata) return MATRIKS_PERAN;
    return MATRIKS_PERAN.filter((p) =>
      `${p.peran} ${p.akses}`.toLowerCase().includes(kata),
    );
  }, [kata]);

  const seninTerfilter = useMemo(() => {
    if (!kata) return PANDUAN_SENIN;
    return PANDUAN_SENIN.filter((s) =>
      `${s.judul} ${s.isi}`.toLowerCase().includes(kata),
    );
  }, [kata]);

  // Saat mengetik pencarian, tampilkan hasil dari semua bagian agar tidak perlu menebak tab.
  const sedangMencari = kata.length > 0;

  return (
    <div className="space-y-6">
      {/* Header merek gemiprint */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
        <div className="min-w-0">
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <DocumentIcon
              size={30}
              className="shrink-0 text-[var(--cyan)] dark:text-[var(--cyan)]"
            />
            DOKUMENTASI
          </h1>
          <p className="mt-1 text-sm text-blue-50 dark:text-blue-50">
            Panduan penggunaan gemiprint AIO, hak akses peran, fitur Senin.com,
            dan pemecahan masalah kode error
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/pengaturan/notifikasi"
            className="rounded-xl bg-white/15 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/25"
          >
            Buka Notifikasi
          </Link>
          <Link
            href="/tentang"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-white/15 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/25"
          >
            Tentang
          </Link>
          <Link
            href="/kebijakan-privasi"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-white/15 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/25"
          >
            Kebijakan Privasi
          </Link>
        </div>
      </div>

      {/* Pencarian & Tab */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div
          role="tablist"
          aria-label="Bagian Dokumentasi"
          className="flex flex-wrap gap-2"
        >
          {TAB_DAFTAR.map((tab) => {
            const aktif = !sedangMencari && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={aktif}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (sedangMencari) setCari("");
                }}
                className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                  aktif
                    ? "border-[var(--blue)] bg-[var(--blue)] text-white shadow-sm dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                    : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <label className="relative w-full sm:w-80">
          <SearchIcon
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
          />
          <input
            type="search"
            aria-label="Cari dokumentasi atau kode error"
            placeholder="Cari panduan atau kode (mis. ERR-403)..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30"
          />
        </label>
      </div>

      {/* Ringkasan & Modul */}
      {(sedangMencari ? modulTerfilter.length > 0 : activeTab === "ringkasan") && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[var(--navy)] dark:text-slate-100">
              <ClipboardIcon
                size={22}
                className="text-[var(--blue)] dark:text-[var(--cyan)]"
              />
              Tentang gemiprint AIO & Modul Utama
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              gemiprint AIO adalah aplikasi manajemen bisnis percetakan terpadu
              untuk operasional kasir, produksi SPK, inventori bahan rol &
              lembaran, pembelian, buku kas, penggajian, perpajakan PPN, dan
              papan kolaborasi internal Senin.com.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {modulTerfilter.map((m) => (
              <article
                key={m.nama}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60"
              >
                <h3 className="text-base font-bold text-[var(--navy)] dark:text-slate-100">
                  {m.nama}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {m.ringkas}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Peran & Hak Akses */}
      {(sedangMencari ? peranTerfilter.length > 0 : activeTab === "peran") && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[var(--navy)] dark:text-slate-100">
              <UsersIcon
                size={22}
                className="text-[var(--blue)] dark:text-[var(--cyan)]"
              />
              Peran Pengguna & Pengelolaan Akun
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Pendaftar baru melalui halaman masuk otomatis berstatus nonaktif
              sampai disetujui Admin. Setelah aktif, setiap karyawan dapat
              mengganti nama lengkap, email, dan kata sandi sendiri melalui menu{" "}
              <strong>Pengaturan → Manajemen Pengguna → Kelola Pengguna</strong>.
            </p>
          </div>
          <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
            {peranTerfilter.map((item) => (
              <div
                key={item.peran}
                className="flex flex-col gap-1 bg-white p-4 dark:bg-slate-900 sm:flex-row sm:items-start sm:gap-4"
              >
                <span className="w-36 shrink-0 text-sm font-bold text-[var(--blue)] dark:text-[var(--cyan)]">
                  {item.peran}
                </span>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {item.akses}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Senin.com & Google Drive */}
      {(sedangMencari ? seninTerfilter.length > 0 : activeTab === "senin") && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[var(--navy)] dark:text-slate-100">
              <ClipboardIcon
                size={22}
                className="text-indigo-600 dark:text-indigo-400"
              />
              Panduan Senin.com & Penyimpanan Google Drive
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Papan kerja internal bergaya gabungan catatan cepat dan papan
              tugas untuk koordinasi tim percetakan.
            </p>
          </div>
          <div className="space-y-3">
            {seninTerfilter.map((item) => (
              <article
                key={item.judul}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60"
              >
                <h3 className="text-base font-bold text-[var(--navy)] dark:text-slate-100">
                  {item.judul}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {item.isi}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Troubleshooting & Kamus Kode Galat */}
      {(sedangMencari
        ? kodeTerfilter.length > 0
        : activeTab === "troubleshooting") && (
        <section
          id="troubleshooting"
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6"
        >
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[var(--navy)] dark:text-slate-100">
              <AlertIcon
                size={22}
                className="text-rose-600 dark:text-rose-400"
              />
              Troubleshooting & Kamus Kode Error
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Setiap notifikasi <strong>Gagal</strong> diberi kode singkat (
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                ERR-XXX
              </code>
              ) agar penyebab kendala bisa langsung ditelusuri dari halaman
              Notifikasi.
            </p>
          </div>

          {!sedangMencari && (
            <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60">
              <h3 className="text-sm font-bold text-[var(--navy)] dark:text-slate-100">
                Langkah cepat saat muncul kendala
              </h3>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {LANGKAH_CEPAT_TROUBLESHOOT.map((langkah, idx) => (
                  <li key={idx}>{langkah}</li>
                ))}
              </ol>
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {kodeTerfilter.map((item) => (
              <article
                key={item.kode}
                className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-rose-600 px-2 py-0.5 font-mono text-xs font-bold text-white dark:bg-rose-500 dark:text-white">
                    {item.kode}
                  </span>
                  <h3 className="text-sm font-bold text-[var(--navy)] dark:text-slate-100">
                    {item.judul}
                  </h3>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-slate-100">
                    Penyebab:
                  </strong>{" "}
                  {item.penyebab}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-slate-100">
                    Solusi:
                  </strong>{" "}
                  {item.solusi}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {sedangMencari &&
        modulTerfilter.length === 0 &&
        peranTerfilter.length === 0 &&
        seninTerfilter.length === 0 &&
        kodeTerfilter.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            Tidak ada panduan atau kode error yang cocok dengan &ldquo;{cari}
            &rdquo;.
          </div>
        )}
    </div>
  );
}
