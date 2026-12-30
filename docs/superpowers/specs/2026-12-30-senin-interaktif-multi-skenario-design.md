# Desain Pembaruan Senin.com — Antarmuka Interaktif & Multi-Skenario

**Tanggal:** 2026-12-30  
**Cabang:** `fitur/senin-interaktif` (worktree `.worktrees/senin-interaktif`)  
**Status:** Disetujui pemilik

## Ringkasan Tujuan

Memperbarui halaman **Senin.com** (`/senin`) agar lebih intuitif, cepat dipakai di 4 PC toko maupun 2 HP, mendukung berbagai saluran masuk kerjaan (**WhatsApp, Email, Datang Langsung, Telepon, Internal**), menampilkan alur kerja dalam **Papan Status (Kanban)**, serta memungkinkan staf berinteraksi langsung dari depan kartu tanpa harus membuka jendela rincian terlebih dahulu.

## Ruang Lingkup & Keputusan Eksplisit (YAGNI)

- **Masuk ruang lingkup:**
  1. **Kartu langsung interaktif dari depan** — centang daftar, pilih voting, ubah status, 1-klik "Ambil & Kerjakan", oper/ubah penanggung jawab (`+ Oper`), salin kontak pelanggan, dan sematkan langsung di kartu.
  2. **Multi-skenario & template cepat** — saluran masuk (`whatsapp`, `email`, `datang_langsung`, `telepon`, `internal`), tingkat prioritas (`normal`, `segera`, `mendesak`), info pelanggan/kontak opsional, serta pemilih skenario cepat di formulir buat postingan yang otomatis mengisi warna & checklist awal.
  3. **Mode Tampilan Papan Status (Kanban)** 4 kolom (`Belum Dimulai`, `Dikerjakan`, `Menunggu`, `Selesai`) di samping mode `Kartu` dan `Daftar`, responsif menjadi tab status di layar sempit/HP.
  4. **Filter saluran & status operasional** — dropdown saluran masuk serta chip filter `Belum Diambil` dan `Mendesak` berdampingan dengan filter yang sudah ada.
  5. **Jejak aktivitas otomatis** — disusun dari `senin_aktivitas` yang sudah ada (tanpa migrasi DB) untuk melihat siapa mengambil, mengoper, atau mengubah status tugas beserta waktunya.
- **Sengaja TIDAK dimasukkan (sesuai keputusan pemilik):**
  - Tidak ada bilah atas "Siapa Pegang Apa" (workload summary bar) — halaman SPK sudah menangani pemantauan terpisah.
  - Tidak ada integrasi/penulisan otomatis ke POS, Pembelian, atau SPK.

## Model Data & Backward Compatibility

Arsitektur event-sourcing pada `senin_aktivitas` (`muatan_json`) dipertahankan tanpa migrasi skema database baru:

- `Saluran = "" | "whatsapp" | "email" | "datang_langsung" | "telepon" | "internal"` (bawaan postingan lama: `""`).
- `Prioritas = "normal" | "segera" | "mendesak"` (bawaan postingan lama: `"normal"`).
- `kontakNama: string`, `kontakInfo: string` (opsional, max 120 karakter, bawaan `""`).
- `jejak: { id: string; uid: string; waktu: string; ringkasan: string }[]` (dihitung saat `susun()` dari aktivitas `buat`, `ubah`, dan `atur`).
- Aksi `atur` diperluas agar menerima `tugas?: string[]`, `prioritas?: Prioritas`, dan `saluran?: Saluran`.
  - **Izin akses:** semua anggota ruang yang aktif dapat mengubah `status`, `tugas` (hanya ke anggota aktif dalam ruang tersebut), `prioritas`, dan `saluran` agar kolaborasi ambil/oper tugas lancar; sedangkan `bersama`, `arsip`, dan `semat` tetap eksklusif untuk pembuat atau admin.

## Arsitektur Komponen

1. `src/lib/senin.ts` — definisi tipe `Saluran`, `Prioritas`, `Jejak`, perpanjangan `Isi`, `Kiriman`, dan `Aksi`.
2. `src/lib/senin-skenario.ts` — konstanta saluran, prioritas, label Bahasa Indonesia, dan preset skenario cepat (murni, tanpa efek samping).
3. `src/lib/schemas/senin.ts` — validasi Zod untuk field baru dan aksi `atur` yang diperluas.
4. `src/lib/services/senin-service.ts` — validasi keanggotaan `tugas` pada `atur`, pengisian nilai bawaan untuk data lama, serta penyusunan `jejak` aktivitas.
5. `src/components/icons/ContentIcons.tsx` — ikon SVG reusable untuk saluran, tampilan papan/kartu/daftar, dan tombol salin (tanpa emoji).
6. `src/app/senin/bersama.tsx` — helper gaya badge saluran & prioritas (terang + gelap) serta pemetaan ikon.
7. `src/app/senin/Formulir.tsx` — pemilih skenario cepat, pemilih prioritas, kolom opsional nama & kontak pelanggan, tetap mempertahankan aturan bahwa judul & kontak bersifat opsional.
8. `src/app/senin/Postingan.tsx` — refaktor `Kartu` agar tidak dibungkus satu tombol besar; tambah interaksi langsung (checklist, voting, status, Ambil & Kerjakan, `+ Oper`, salin kontak) dan panel Jejak Aktivitas di `Rincian`.
9. `src/app/senin/page.tsx` — mode tampilan `Papan` (Kanban responsif) / `Kartu` / `Daftar`, filter saluran, chip `Belum Diambil` & `Mendesak`, pencarian mencakup kontak & saluran, serta `aria-hidden` pada latar saat modal terbuka.

## Strategi Pengujian & Verifikasi

- Uji unit & API (`src/app/api/senin/__tests__/route.test.ts`): backward-compatibility baris lama, penyimpanan field saluran/prioritas/kontak, klaim/oper `tugas` via `atur` oleh non-pembuat, penolakan anggota nonaktif/luar ruang privat pada `atur`, serta penyusunan `jejak`.
- Uji komponen (`src/app/senin/__tests__/papan.test.tsx`): seluruh 8 uji lama tetap lulus + uji interaksi langsung dari depan kartu, pemilih skenario formulir, papan Kanban, filter saluran/`Belum Diambil`/`Mendesak`, dan jejak aktivitas.
- Verifikasi akhir: `npm run type-check`, `npm run build`, `npx jest src/app/senin src/app/api/senin src/lib/__tests__/sebutan-senin.test.ts`, dan tinjauan kode menyeluruh.
