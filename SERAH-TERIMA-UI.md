# Serah terima pembaruan antarmuka gemiprint

Diperbarui 29 Desember 2026. Baca [AGENTS.md](AGENTS.md) dan berkas ini sebelum mulai. Pekerjaan ini mencakup halaman web Next.js. Pertahankan alur bisnis yang digunakan sehari-hari.

## Mulai di sini untuk Gemini

**Seluruh halaman dalam daftar (Kelompok A–D, termasuk Beranda, Masuk, Pengaturan Umum, Notifikasi, dan Manajemen Pengguna) sudah diperbarui** dan dikomit lokal di cabang `desain/pembaruan-web` (terbaru `d851b33`). Kelompok D menunggu tinjauan pemilik secara lokal; tidak ada pengiriman ke repositori jarak jauh, penggabungan ke `main`, atau penerbitan tanpa permintaan eksplisit baru.

1. Periksa `git status -sb` dan `git log -5 --oneline`. **Perhatian:** di working tree saat ini ada perubahan paralel belum terkomit terkait **isolasi dataset demo** (termasuk `src/app/keuangan/page.tsx`, `src/app/pos/page.tsx`, `src/app/laporan/page.tsx`, `src/app/*/actions.ts`, dll.). Lindungi perubahan itu — jangan reset dan jangan campur ke komit UI.
2. Ikuti [panduan pelaksanaan dan gambar hasil Chromium](docs/acuan-ui/README.md) serta [petunjuk tiap halaman kelompok D](docs/acuan-ui/HALAMAN.md).
3. [Prompt untuk memulai, melanjutkan dan meninjau ulang](docs/acuan-ui/PROMPT.md) dapat langsung disalin pemilik. Untuk menghemat konteks, cukup buka acuan yang relevan dengan tugas saat ini.
4. Nilai hasil dari pekerjaan yang bisa diselesaikan pengguna. Perubahan warna dan judul saja belum cukup. Periksa baris, rincian, aksi, editor dan dialog pada layar sempit serta lebar. Simpan hasil nyata dan batasan pengujian setelah setiap halaman.

## Keputusan pemilik yang berlaku lintas sesi

- **Kerjakan dan tampilkan perubahan secara lokal dahulu.** Periksa sendiri setiap halaman, perbarui berkas ini setelah setiap halaman selesai, lalu serahkan sekitar lima halaman sekaligus untuk ditinjau pemilik. Tidak perlu meminta persetujuan di antara halaman. Simpan komit lokal setelah verifikasi. Tunda `git push`, penerbitan Vercel, dan penggabungan ke `main` sampai pemilik secara eksplisit meminta penerbitan bersama. Ini menggantikan aturan penerbitan otomatis di AGENTS.md untuk proyek desain ini.
- **Satu server lokal dengan Supabase cloud.** Kode berjalan lokal, data terhubung ke produksi. Gunakan pemeriksaan baca saja. Uji simpan, hapus, stok, pembayaran, dan transaksi dengan data tiruan di pengujian terisolasi. Jangan mengubah data produksi untuk menguji tampilan.
- Selalu tulis **gemiprint** dengan huruf kecil. Gunakan Bahasa Indonesia untuk antarmuka, dokumentasi, dan komentar. Gunakan ikon SVG proyek.
- Warna merek harus dominan dalam **tema terang dan gelap**. Gambar contoh memberi arah tata letak. Warna, istilah, angka, dan fitur di gambar perlu dicocokkan dengan implementasi dan data sebenarnya.

## Mulai sesi berikutnya

1. Jalankan `git status -sb`, `git log -5 --oneline`, dan `git worktree list`. Cabang lokal awal untuk mengumpulkan hasil adalah `desain/pembaruan-web`. Lanjutkan dari komit lokal terbaru agar pekerjaan yang belum diterbitkan tetap terbawa. Ikuti alur worktree di AGENTS.md untuk perubahan terencana. Integrasikan hasil terverifikasi ke cabang lokal yang sedang dilayani server.
2. Cek [Data Barang lokal](http://127.0.0.1:3000/barang). Bila server sudah aktif, gunakan kembali. Jika belum, jalankan `npm run dev:web -- --hostname 127.0.0.1` dari direktori yang memuat perubahan. Gunakan Node.js 22 dan npm. Halaman masuk muncul jika belum ada sesi.
3. Pada pemeriksaan terakhir, `.env.local` di akar proyek menunjuk ke Supabase cloud dan permintaan HEAD ke tabel barang berhasil. Pastikan tidak ada konfigurasi lain yang menimpanya. Jangan mencetak atau menyimpan kunci di Git. Worktree baru mungkin tidak memiliki berkas lingkungan lokal.
4. Periksa perubahan lokal untuk tujuh halaman di bawah. Saat panduan ditulis, kode dan uji halaman itu belum masuk komit. Pastikan worktree memuat pekerjaan lokal yang terkait dan pertahankan fitur yang sudah ada. Urutan pelaksanaan mengikuti kelompok A–D kecuali pemilik mengubah prioritas. Buka gambar terkait di sample, periksa fitur nyata, dan ikuti pola Data Barang. Gunakan kembali [JudulDaftar](src/components/JudulDaftar.tsx) bila sesuai.
5. Setelah sekitar lima halaman, berikan tautan lokal sekaligus kepada pemilik. Catat komit lokal, pengujian, masukan, dan halaman berikutnya. Bedakan hasil yang siap ditinjau dari hasil yang telah disetujui.

## Acuan desain

- [Galeri 29 gambar](sample/README.md) mencakup 28 halaman dan tab Laporan PPN. Lihat [konfigurasi menu](src/components/menuConfig.tsx) untuk rute sebenarnya. Nama berkas gambar tidak selalu sama dengan rute.
- Acuan utama implementasi adalah [Data Barang](src/app/barang/page.tsx), [BarisBarang](src/app/barang/BarisBarang.tsx), dan [status stok](src/app/barang/status-stok.ts). Bandingkan dengan [rancangan awal](sample/data-barang.png). Pemilik kemudian memilih palet merek sebagai pengganti aksen hijau utama pada gambar.
- Gunakan [variabel warna yang tersedia](src/app/globals.css). Utamakan `--navy` (#0a1b3d), `--blue` (#2266ff), `--gemi` (#00afef), dan `--cyan` (#2fd3ff). Gunakan magenta dan kuning seperlunya. Contoh penerapan meliputi judul bergradasi biru tua, tombol sian bertulisan biru tua, filter aktif yang kontras, serta kepala tabel biru tua.
- Pertahankan variasi warna sesuai makna. Sertakan teks pada lencana status. Gunakan permukaan putih atau gelap yang mudah dibaca, garis pemisah halus, dan fokus papan ketik terlihat. Periksa juga saat penunjuk diarahkan ke baris.
- Tampilkan informasi utama lebih dahulu. Satukan metadata di bawah nama, beri label pada harga, sediakan filter dengan jumlah aktual, dan izinkan pengguna membuka rincian. Pada layar sempit, susun informasi secara vertikal agar aksi tetap terjangkau. Sesuaikan pola dengan pekerjaan tiap halaman, terutama POS dan laporan.

## Status dan urutan yang disarankan

| Tahap | Halaman | Status |
| --- | --- | --- |
| 1 | Data Barang | Sudah terbit sebelum keputusan menunda penerbitan. Menunggu masukan pemilik. |
| 2 | Data Pelanggan | Siap ditinjau bersama kelompok pertama |
| 2 | Data Vendor | Siap ditinjau bersama kelompok pertama |
| 2 | Karyawan | Siap ditinjau bersama kelompok pertama |
| 3 | Katalog Extra | Siap ditinjau bersama kelompok pertama |
| 3 | Penyesuaian Stok | Siap ditinjau bersama kelompok pertama |
| 3 | Opname Stok | Siap ditinjau bersama kelompok kedua |
| 3 | Riwayat Mutasi Stok | Siap ditinjau bersama kelompok kedua |
| 3 | Pembelian | Siap ditinjau bersama kelompok kedua |
| 3 | Retur Pembelian | Siap ditinjau · kelompok A |
| 3 | Pesanan Pembelian | Siap ditinjau · kelompok A |
| 4 | Penawaran | Siap ditinjau · kelompok A |
| 4 | Surat Jalan | Siap ditinjau · kelompok A |
| 4 | Retur Penjualan | Siap ditinjau · kelompok A |
| 4 | POS / Kasir | Tata letak baru siap ditinjau · `bbacdfc` |
| 4 | SPK | Siap ditinjau · kelompok B |
| 4 | Pengambilan | Siap ditinjau · kelompok B |
| 4 | Prompt AI | Siap ditinjau · kelompok B |
| 5 | Buku Keuangan | Siap ditinjau · kelompok B |
| 5 | Piutang, Hutang, Laporan, Log Audit dan tab Laporan PPN | Siap ditinjau · kelompok C |
| 6 | Beranda dan navigasi utama | Siap ditinjau · `6584cb6` |
| 7 | Pengaturan Umum, Notifikasi, Manajemen Pengguna | Siap ditinjau · kelompok D (`d851b33`) |

Urutan ini usulan. Ikuti pilihan terbaru pemilik bila berbeda.

## Kelompok pertama — belum disetujui dan belum diterbitkan

- [Data Pelanggan](http://127.0.0.1:3000/pelanggan) (`d6d3183`) — Kontak, perusahaan dan alamat, hitungan Member dan Reguler, pengurutan nama, pemuatan bertahap. Tujuh uji Jest dan ESLint lulus. Chromium memeriksa kedua tema pada lebar 320, 390, 1024 dan 1320 piksel, termasuk tambah, ubah, konfirmasi hapus dan Escape dengan data tiruan.

- [Data Vendor](http://127.0.0.1:3000/vendors) (`bbcf1bb`) — Kontak dan ketentuan bayar, pencarian, pengurutan, filter tipe serta status Aktif dan Nonaktif. Empat uji Jest dan ESLint lulus. Chromium memeriksa kedua tema pada 320, 390, 1024 dan 1320 piksel serta pengelolaan vendor tiruan.

- [Karyawan](http://127.0.0.1:3000/penggajian) (`cbd98fc`) — Pencarian, filter jabatan, kompensasi dan saldo kasbon. Urutan nama sementara terpisah dari urutan tersimpan. Empat uji Jest dan ESLint lulus. Chromium memeriksa daftar, filter, menu dan Escape dalam kedua tema pada lebar 320, 390, 1024 dan 1320 piksel. Dialog penggajian disimulasikan.

- [Katalog Extra](http://127.0.0.1:3000/katalog-maklon) (`cc2a841`) — Filter kategori, vendor, status dan tab Perlu Vendor & HPP sesuai antrean yang tersedia. Empat uji Jest dan ESLint lulus. Chromium memeriksa kedua tema pada lebar 320, 390, 1024 dan 1320 piksel, termasuk pengelolaan produk dan pelengkapan pekerjaan tiruan.

- [Penyesuaian Stok](http://127.0.0.1:3000/inventori/adjustments) (`7aeaa43`) — Saldo buku stok sebelum dan sesudah, filter tanggal dan arah, pencarian serta formulir terpisah. Rincian memuat ID petugas bila tersedia. Tiga uji Jest dan ESLint lulus. Chromium memeriksa kedua tema pada 320, 390, 1024 dan 1320 piksel, pengurangan rol 2 m × 3 m dan Escape dengan data tiruan.

## Kelompok kedua — tiga halaman sesuai permintaan pemilik, belum disetujui dan belum diterbitkan

- [Opname Stok](http://127.0.0.1:3000/inventori/opname) (`e569ca5`) — Isian dan catatan per barang atau lebar rol tetap tersimpan saat mencari. Kemajuan mengecualikan isian kosong. Empat uji antarmuka lulus. Chromium memeriksa penyimpanan draf tiruan dengan pencarian aktif.

- [Riwayat Mutasi Stok](http://127.0.0.1:3000/inventori/movements) (`c7f6a04`) — Kolom masuk dan keluar, saldo dan perubahan bersih per satuan, pengurutan tanggal, pencarian, filter serta ekspor CSV sesuai tampilan. Empat uji antarmuka lulus. Chromium memeriksa isi unduhan dengan data tiruan.

- [Pembelian](http://127.0.0.1:3000/pembelian) (`dc061b8`) — Daftar utama dengan periode, status, pencarian dan rincian. Formulir dibuka melalui Catat Pembelian atau Ubah. Pada layar sempit isian barang bertumpuk. Tiga uji antarmuka lulus. Chromium memeriksa rincian, pencarian, menu, formulir dan akses ke tagihan.

## Pemeriksaan tiga halaman

- Atas permintaan pemilik, tiga halaman beserta kelompok pertama sudah digabungkan pada komit `5a19e68` ke `main` lokal dan cabang pratinjau `desain/pembaruan-web`. Tidak ada penerbitan atau pengiriman ke repositori jarak jauh. Tujuh halaman lain di direktori pratinjau berada di luar komit ini.
- Di worktree `.worktrees/desain-tiga`, pemeriksaan tipe, kompilasi produksi dengan konfigurasi uji, ESLint serta 25 uji Jest dalam tujuh rangkaian lulus. Chromium memeriksa halaman terisolasi dalam kedua tema pada lebar 320, 390, 1024 dan 1320 piksel. Semua interaksi memakai data tiruan. Pengujian tidak memakai akun produksi.
- Pertahankan isi utama yang langsung terlihat, susun baris menjadi kartu berlabel pada layar sempit, dan uji juga formulir yang dibuka dari daftar. Untuk transaksi, periksa kembali satuan, status, angka ringkasan dan aksi yang diizinkan.

## Kelompok A & B — sudah dikomit lokal (`53ab787`, `02e8ae0`, `2774bbf`), belum disetujui dan belum diterbitkan

- [Retur Pembelian](http://127.0.0.1:3000/retur-pembelian) (`53ab787`) — Siap ditinjau · `JudulDaftar` merek gemiprint dengan `+ Buat Retur`, filter periode + pencarian (nomor retur, pembelian, vendor, alasan), ringkasan dengan label cakupan jelas (`hasil filter aktif` / `seluruh data termuat`), tabel biru tua responsif kartu `< lg` tanpa `min-w-[640px]`, kolom tanggal, vendor (`Tanpa Vendor` bila kosong), lencana dampak terpisah (`Hutang −...` vs `Refund ...`), rincian buka-tutup (`aria-expanded`), dan modal retur ber-padding rapi dalam `ModalFormShell` dengan validasi JS batas jumlah dan mempertahankan draf + galat di dalam modal bila gagal. **Bukti:** 2 uji Jest lulus, ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap tanpa geser mendatar. **Batasan:** rincian barang per baris pada riwayat belum tersedia dari `getPurchaseReturns`.

- [Pesanan Pembelian](http://127.0.0.1:3000/pesanan-pembelian) (`53ab787`) — Siap ditinjau · `JudulDaftar` merek gemiprint dengan `+ Buat Pesanan` (editor dipindah ke mode Buat/Ubah Draf), `PARTIAL_RECEIVED` dinormalisasi konsisten pada lencana/hitungan/filter/aksi, pencarian nomor/vendor/barang/catatan + periode, kemajuan penerimaan tanpa menjumlahkan satuan berbeda (`1 dari 2 barang selesai` untuk satuan campur, `diterima / dipesan satuan` bila seragam), rincian barang buka-tutup, serta modal Terima Barang dalam `ModalFormShell` berpola kartu berlabel dengan validasi sisa & tombol `Isi Semua Sisa`. **Bukti:** 4 uji Jest lulus, ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap tanpa geser mendatar.

- [Penawaran](http://127.0.0.1:3000/penawaran) (`53ab787`) — Siap ditinjau · `JudulDaftar` merek gemiprint dengan tombol `+ Buat Penawaran` (editor dipindah dari panel kiri permanen ke mode Buat/Ubah), filter periode + status berhitungan aktual mengikuti pencarian (termasuk `ACCEPTED`/Diterima & `EXPIRED`/Kedaluwarsa), pencarian nomor/pelanggan/barang/catatan, tabel biru tua responsif kartu `< lg`, nomor sebagai tombol rincian (`aria-expanded`) menampilkan item, dimensi, syarat, catatan, dan PPN, menu aksi sesuai status (`CONVERTED`/`CANCELLED`/`EXPIRED` tidak bisa diubah/dikonversi/diterima lagi), serta dialog Konversi dalam `ModalFormShell` (Escape, backdrop, focus trap). **Bukti:** 4 uji Jest lulus, ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap tanpa geser mendatar (perbaikan lebar penuh `PilihanCari` di 390 px diterapkan).

- [Surat Jalan](http://127.0.0.1:3000/surat-jalan) (`53ab787`, `2774bbf`) — Siap ditinjau · `JudulDaftar` merek gemiprint dengan `+ Buat Surat Jalan`, kartu vertikal berlabel `< lg` tanpa `min-w-[700px]`, filter periode + status berhitungan aktual mengikuti pencarian, nomor SJ sebagai tombol rincian (`aria-expanded`) menampilkan alamat lengkap, telepon, pengiriman, catatan, dan item, label menu `Ubah`/`Hapus` dibatasi hanya pada `DRAFT`, dan `Tandai Diterima` hanya pada `TERKIRIM`. **Perbaikan cetak (`2774bbf`):** `src/lib/surat-jalan-print.ts` & `src/app/surat-jalan/page.tsx` kini memakai `preparePrintHtml` + `openPrintDocument` agar font merek `Bauhaus 93` dan `TW Cen MT` ter-embed base64 pada cetak maupun pratinjau, dan tata letak logo disamakan dengan Penawaran (ikon `g` di atas wordmark `gemiprint` miring biru/navy, slogan di bawahnya, alamat dipisah garis vertikal). **Bukti:** 2 uji Jest lulus, ESLint bersih, `type-check` 0 galat, Chromium 1320/1024/390/320 tanpa geser mendatar. **Batasan:** hasil cetak popup asli di browser belum dikonfirmasi ulang pemilik setelah `2774bbf`.

- [Retur Penjualan](http://127.0.0.1:3000/retur-penjualan) (`53ab787`) — Siap ditinjau · Susunan seragam dengan Retur Pembelian tanpa istilah vendor/hutang: identitas pelanggan (`Pelanggan Umum` bila kosong), tautan faktur asal (`/pos?invoice=...`), filter periode + pencarian, ringkasan bercakupan jelas (`Pengurangan Piutang` & `Pengembalian Uang` kas keluar), tabel biru tua responsif kartu `< lg`, rincian dampak & stok kembali (`aria-expanded`), serta modal retur dalam `ModalFormShell` ber-padding rapi dengan validasi JS batas jumlah dan pemulihan draf + galat di dalam modal bila gagal. **Bukti:** 2 uji Jest lulus (termasuk cek tidak adanya istilah vendor/hutang), ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap tanpa geser mendatar. **Batasan:** rincian barang per baris pada riwayat belum tersedia dari `getSalesReturns`.

- [POS / Kasir](http://127.0.0.1:3000/pos) (`bbacdfc`) — Siap ditinjau lokal. Lihat [desktop](docs/acuan-ui/pos-kasir-lebar.png) dan [ponsel](docs/acuan-ui/pos-kasir-sempit.png). Katalog menampilkan harga aktif dan satuan. Keranjang beserta pelanggan dan total ada di samping katalog. Pada ponsel, pelanggan berada di atas pencarian dan bilah bayar tetap di bawah. Riwayat memiliki tab sendiri. Pengaturan produk memuat ukuran, jumlah, finishing, biaya, dan subtotal. Daftar produk POS tidak memuat saldo stok sehingga kartu tidak menampilkan angka stok.
  - Periksa pencarian yang bertahan setelah menambah barang, harga member saat memilih produk, sunting ukuran maklon, biaya, keranjang tersimpan dan pembayaran. Saat menyimpan atau memuat keranjang, nominal bayar, metode dan catatan kembali ke nilai awal. Faktur pelanggan umum meneruskan nama dan kota ke konfirmasi tanpa meminta isian dua kali.
  - Chromium dengan data tiruan pada 1320, 1024, 390 dan 320 piksel dalam dua tema tanpa luapan mendatar halaman. Uji interaksi sampai konfirmasi faktur, lalu batal. Belum mencoba transaksi produksi atau pencetak fisik.
  - Pemeriksaan tipe, build terisolasi dengan perubahan lokal dataset demo, ESLint dan 44 pengujian terkait POS lulus. Pada rangkaian lengkap, 627 lulus dan 18 gagal di enam berkas. Seluruh kegagalan juga terulang pada salinan sebelum perubahan POS, terkait tanggal dan tiruan akses dataset. Cabang desain masih memerlukan perubahan lokal penjaga akses untuk kompilasi modul pengambilan produksi. Jangan mencampurkan perubahan akses itu ke komit desain.

- [SPK](http://127.0.0.1:3000/produksi/spk) (`02e8ae0`, `2774bbf`) — Siap ditinjau · Menggabungkan 5 kartu statistik besar menjadi filter status berjumlah yang dihitung dari hasil pencarian (SPK, pelanggan, barang) & prioritas (`Kilat` berjumlah), antrean menjadi pusat halaman dengan tabel biru tua responsif kartu `< lg`, dan nomor SPK membuka `SpkDetailModal` tanpa memicu perubahan tahap. **Perbaikan masukan pemilik (`2774bbf`):** tombol `Siap Diambil` dipindah ke sebelah kiri `Rincian` agar posisi `Rincian` dan ikon cetak sejajar lurus dari atas ke bawah; ukuran teks tabel, filter, lencana, dan tombol diperbesar (`text-base` / `text-sm`). **Bukti:** ESLint 0 galat, `type-check` 0 galat, Chromium 1320/390/320 tanpa geser mendatar dan tangkapan layar sudah ditinjau.

- [Pengambilan](http://127.0.0.1:3000/produksi/pengambilan) (`02e8ae0`, `2774bbf`) — Siap ditinjau · Kartu judul merek gemiprint dengan tombol `Muat Ulang`, tab `Belum Diambil` / `Sudah Diambil` berjumlah aktual mengikuti pencarian, tabel biru tua responsif kartu `< lg`, status bayar kontras, sisa tagihan `tabular-nums`, tombol `Terima Piutang` & `Sudah Diambil` dengan pencegahan klik ganda (`savingId`), serta penanganan galat `Coba Lagi`. **Perbaikan akun demo (`2774bbf`):** fungsi baca di `src/app/produksi/pengambilan/actions.ts` diubah ke `requireOperationalOrDemo()` (fungsi mutasi tetap terkunci `requireOperationalRole()`). Sudah dikonfirmasi pemilik berhasil dimuat di akun demo. **Bukti:** 3 uji Jest (`api/produksi/pengambilan/__tests__/route.test.ts`) lulus, ESLint 0 galat, `type-check` 0 galat, Chromium 1320/390/320 tanpa geser mendatar.

- [Prompt AI](http://127.0.0.1:3000/produksi/ai-prompt) (`02e8ae0`) — Siap ditinjau · Kartu judul merek gemiprint dengan `Atur Ulang` dan `Salin Prompt`, menghapus bar kosong redundan, tombol `Salin Prompt` langsung di panel `Hasil Prompt`, peringatan jelas saat gagal salin tanpa menghilangkan masukan, mempertahankan pengecualian dwibahasa `Indonesia` / `English`, serta perbaikan `min-w-0` / `w-full` pada `select` Model AI sehingga overflow 390 px hilang (0 overflow).

- [Buku Keuangan](http://127.0.0.1:3000/keuangan) (`02e8ae0`, `2774bbf`; `keuangan/page.tsx` masih di working tree) — Siap ditinjau · Kartu judul merek gemiprint dengan `+ Tambah Transaksi`, 5 kartu ringkasan ber-border merek & `tabular-nums` (termasuk rincian `Total Biaya` Operasional/HPP), tombol filter kategori merek, dan kepala tabel biru tua responsif kartu `< lg`. **Perbaikan masukan pemilik (`2774bbf`):** kode kategori bertanda kutip di bawah kotak label pada `CashBookRow.tsx` dihapus sehingga hanya menampilkan kotak label kategori saja (kode tetap ada di atribut `title` saat di-hover). **Catatan:** `src/app/keuangan/page.tsx` sengaja tidak ikut di-stage ke `02e8ae0` karena mengandung 2 baris `role === "demo"` dari pekerjaan paralel isolasi dataset demo.

**Verifikasi kelompok A & B:** Kelompok A lulus `npm run type-check`, `npm run build` (60/60 halaman statis), 14/14 uji Jest, ESLint, `git diff --check`, dan `graphify update .`. Kelompok B + perbaikan `2774bbf` lulus ESLint, `npm run type-check`, Jest terkait (`ModalTambahItemLainnya`, `api/produksi/pengambilan`), `git diff --check`, dan pemeriksaan Chromium data tiruan; **`npm run build` ulang belum dijalankan setelah `2774bbf`.**

Berikutnya lanjutkan Pengaturan Umum, Notifikasi dan Manajemen Pengguna.

## Kelompok C — sudah dikomit lokal (`2ae3c84`), belum disetujui dan belum diterbitkan

- [Piutang](http://127.0.0.1:3000/piutang) (`2ae3c84`) — Siap ditinjau · Header merek gemiprint (`--navy` → `--blue`, `Muat Ulang`), 3 kartu ringkasan bercakupan jelas (`Hasil filter aktif` / `Seluruh piutang aktif`), pencarian (pelanggan, faktur, telepon) + filter status berhitungan aktual sebelum filter status (`Semua`, `Belum Dibayar`, `Sebagian`), daftar grup pelanggan dengan tombol rincian (`aria-expanded`) responsif kartu `< lg`, aksi `Bayar` (lump-sum FIFO) dan `Bayar Faktur` satuan, `Isi Nama` untuk walk-in tanpa nama, `Revert` hanya muncul bila `jumlah_terbayar > 0`, serta pembaruan `ModalBayarLumpSum` & `ModalIsiNamaPelanggan` (`ModalFormShell`, reset draf saat ganti grup, galat inline mempertahankan draf, judul modal rapi di 390 px). **Bukti:** 2 uji Jest lulus, ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap `overflow=0` + tangkapan modal 390 px ditinjau. **Batasan:** kolom `jatuh_tempo` tidak tersedia dari `getReceivables()`, sehingga tanggal transaksi ditampilkan tanpa badge terlambat buatan.

- [Hutang](http://127.0.0.1:3000/hutang) (`2ae3c84`) — Siap ditinjau · Header merek gemiprint dengan pembeda arah uang `Kas Keluar`, 3 kartu ringkasan bercakupan jelas, pencarian (vendor, PO, faktur) + dropdown vendor + filter status berhitungan (`Semua`, `Belum Dibayar`, `Sebagian`), tabel biru tua responsif kartu `< lg` (`Tanpa Vendor` bila kosong, `tabular-nums`), modal pembayaran baru `ModalBayarHutang` (`ModalFormShell`, pilihan metode `TRANSFER`/`CASH`/`QRIS`/`DEBIT`, tanggal, referensi, catatan, pintasan `Bayar Lunas`, validasi `<= sisa_hutang`, galat inline mempertahankan draf, ringkasan 3 angka rapi tanpa patah baris di 390 px), dan `Revert` hanya muncul bila `jumlah_dibayar > 0` melalui `DialogKonfirmasi`. **Bukti:** 2 uji Jest lulus, ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap `overflow=0` + tangkapan modal 390 px ditinjau. **Batasan:** kolom `jatuh_tempo` tidak tersedia dari `getDebts()`.

- [Laporan](http://127.0.0.1:3000/laporan) (`2ae3c84` untuk `ModalLaporanBulanan` & uji; `src/app/laporan/page.tsx` masih di working tree) — Siap ditinjau · Header merek gemiprint dengan aksi `Laporan Bulanan A4`, tab jenis laporan ringkas (`role="tablist"`), bar periode di atas ringkasan (Dari/Sampai, pintasan `Bulan Ini`/`Bulan Lalu`/`Tahun Ini`, `Muat Laporan`, penanda periode termuat vs diubah), tombol `Ekspor CSV` mengikuti tab dan periode aktif (UTF-8 BOM), kartu ringkasan `tabular-nums`, tabel terstruktur `Rincian Laba Rugi`, `FormalTable` biru tua responsif kartu `< md`, serta warna merek pada `ModalLaporanBulanan.tsx`. **Catatan:** `src/app/laporan/page.tsx` sengaja tidak ikut di-stage ke `2ae3c84` karena memuat perubahan paralel `user.role !== "demo"` dari isolasi dataset demo (dipertahankan utuh). **Bukti:** 1 uji Jest lulus (termasuk akses akun `demo` dan rincian `Laba Rugi`), ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap `overflow=0` (termasuk tangkapan `Laba Rugi` gelap).

- [Laporan PPN](http://127.0.0.1:3000/laporan-ppn) (`2ae3c84`) — Siap ditinjau · Rute asli `/laporan-ppn` tetap redirect ke `/aktivitas?tab=ppn`. `LaporanPpnPanel.tsx` kini mendukung mode `embedded` agar tidak menggandakan judul di dalam tab `/aktivitas`, perbaikan dark mode penuh pada input/kartu/tabel/tfoot/galat, penanda masa pajak termuat vs berubah, `Ekspor CSV` sesuai masa pajak aktif, 4 kartu ringkasan (`DPP Keluaran`, `PPN Keluaran`, `PPN Masukan Kreditable`, `PPN Kurang/Lebih Bayar` dengan keterangan rumus), serta pemisahan tabel biru tua **PPN Keluaran** dan **PPN Masukan** responsif kartu `< lg` dengan `tabular-nums` dan lencana `Kreditable` / `Non-kreditable`. **Bukti:** uji Jest di `aktivitas/__tests__/halaman.test.tsx` lulus, ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap `overflow=0`.

- [Log Audit](http://127.0.0.1:3000/aktivitas) (`2ae3c84`) — Siap ditinjau · Header merek gemiprint dengan tab navigasi (`Aktivitas Audit` / `Laporan PPN`), perbaikan sinkronisasi state tab (`tabFromUrl`) agar tidak berkedip kembali saat pindah tab, filter rentang tanggal (`Terapkan` + `Atur Ulang` + penanda rentang aktif), kotak pencarian (pelaku, referensi, judul, alasan), filter jenis berhitungan aktual sebelum filter jenis dipilih, stempel waktu menyertakan detik untuk membedakan entri di menit yang sama, lencana jenis berkontras penuh terang & gelap, tabel biru tua responsif kartu `< lg`, dan tombol `Rincian` (`aria-expanded`) menampilkan judul penuh, alasan panjang, ID entri, referensi, serta waktu ISO. **Bukti:** 2 uji Jest lulus (termasuk tab `Laporan PPN`), ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap `overflow=0`.

**Verifikasi kelompok C:** `npm run type-check` (0 galat), ESLint seluruh berkas tersentuh (0 galat/peringatan), 4 suite / 7 uji Jest lulus (`piutang`, `hutang`, `laporan`, `aktivitas`+`Laporan PPN`), `git diff --check` bersih, `graphify update .` selesai, dan Chromium terisolasi 1320/1024/390/320 tema terang & gelap (`overflow=0` pada 25/25 kombinasi). **`npm run build` produksi belum dijalankan setelah `2ae3c84` (maupun `2774bbf`).**

## Kelompok D — sudah dikomit lokal (`d851b33`), belum disetujui dan belum diterbitkan

- [Pengaturan Umum](http://127.0.0.1:3000/pengaturan) (`d851b33`) — Siap ditinjau · Header merek gemiprint (`--navy` → `--blue`) dengan penanda `Bagian aktif`, 5 tab responsif (`Sistem`, `Data Usaha`, `Master Data`, `PPN / Pajak`, `Tutup Periode`) dengan `role="tablist"` yang tidak meluap di layar sempit, mempertahankan draf saat berpindah tab (`lazy-mount` CSS hidden). **Perbaikan utama:** perbaikan token rusak `dark:bg-slate-8000` & pembersihan emoji pada `PengaturanSistemTab`, mode gelap penuh + penanda perubahan belum disimpan + tombol `Batalkan Perubahan` + ruang lingkup simpan jelas pada `PengaturanTokoTab`, penghapusan `min-w-[800px]` pada `PengaturanSetupTab`, penggantian `window.prompt()` dengan modal `ModalFormShell` untuk alasan pembatalan NSFP (`PpnTab`) dan pembukaan kembali periode (`PeriodCloseTab`), serta tabel NSFP biru tua responsif kartu `< lg`. **Bukti:** 3 uji Jest lulus (draf lintas tab, gagal simpan mempertahankan draf, validasi rentang NSFP, modal buka kembali periode tertutup), ESLint bersih, `type-check` 0 galat, `npm run build` 60/60 halaman lulus, Chromium 1320/1024/390/320 tema terang & gelap `overflow=0`. **Batasan:** tab `Data Usaha`, `PPN / Pajak`, dan `Tutup Periode` memakai server action sehingga tangkapan layar Chromium terisolasi tanpa Supabase hanya merender tab `Sistem` secara penuh, sedangkan interaksi tab lainnya diverifikasi lewat Jest.

- [Notifikasi](http://127.0.0.1:3000/pengaturan/notifikasi) (`d851b33`) — Siap ditinjau · Header merek gemiprint dengan tombol `Muat Ulang` & `Hapus Log Lokal` (melalui `DialogKonfirmasi`), penanda sumber data & peringatan fallback offline dengan `Coba Lagi`, filter tipe berhitungan aktual mengikuti pencarian (`Semua`, `Galat`, `Peringatan`, `Berhasil`, `Info`), pencarian pesan/halaman/path, serta pengelompokan harian (`Hari Ini`, `Kemarin`, tanggal Indonesia) dengan kepala biru tua, lencana kontras penuh terang & gelap, dan waktu lengkap hingga detik. **Bukti:** 3 uji Jest lulus (pengelompokan + hitungan filter mengikuti pencarian, batal hapus mempertahankan data, peringatan fallback saat API gagal), ESLint bersih, `type-check` 0 galat, `npm run build` lulus, Chromium 1320/1024/390/320 tema terang & gelap `overflow=0` dengan data tiruan. **Batasan:** tidak mengirim pesan notifikasi sungguhan ke server produksi.

- [Manajemen Pengguna](http://127.0.0.1:3000/pengguna) (`d851b33`) — Siap ditinjau · Header merek gemiprint dengan aksi utama mengikuti tab aktif (`+ Tambah Pengguna` / `+ Tambah Kredensial`), tab pemisah `Kelola Pengguna` & `Pengelola Kata Sandi` (`role="tablist"`), akses daftar `Kelola Pengguna` diselaraskan dengan `actions.ts` (`admin`, `manager`, dan `demo` hanya lihat), filter status berjumlah aktual (`Semua`, `Aktif`, `Nonaktif`), pencarian & pengurutan nama, tabel biru tua responsif kartu `< lg` mengikuti pola Pelanggan (avatar squircle inisial, lencana peran Bahasa Indonesia, status Aktif/Nonaktif, penanda `Akun Anda`), pemisahan aksi sensitif ke `MenuAksi` (akun sendiri tidak menampilkan `Nonaktifkan`/`Hapus`), serta pembaruan `FormPenggunaModal` & modal kredensial (`ModalFormShell`, `saving` anti klik ganda, galat inline mempertahankan draf, mode gelap penuh). **Bukti:** 3 uji Jest lulus (perlindungan akun sendiri, filter status + tab Pengelola Kata Sandi, pembatasan akun `demo`), ESLint bersih, `type-check` 0 galat, `npm run build` lulus, Chromium 1320/1024/390/320 tema terang & gelap `overflow=0` (termasuk tab `Pengelola Kata Sandi` & modal `Tambah Kredensial` di 390 px). **Batasan:** daftar pengguna pada Chromium terisolasi tanpa Supabase menampilkan keadaan kosong karena `getUsersAction` adalah server action; alur baris pengguna & aksi akun sendiri diverifikasi penuh lewat Jest.

**Verifikasi kelompok D:** `npm run type-check` (0 galat), ESLint 12 berkas tersentuh (0 galat/peringatan), 3 suite / 9 uji Jest lulus (`pengaturan`, `notifikasi`, `pengguna`), `git diff --check` bersih, `npm run build` produksi lulus (60/60 halaman statis) di worktree `.worktrees/kelompok-d`, dan Chromium terisolasi 1320/1024/390/320 tema terang & gelap (`overflow=0` pada 25/25 kombinasi).

## Verifikasi kelompok pertama

- Pemeriksaan tipe, kompilasi produksi, ESLint, pemeriksaan spasi Git dan 22 uji Jest dalam enam rangkaian lulus di worktree `.worktrees/desain-pelanggan`. Kompilasi memakai konfigurasi uji terisolasi. Peringatan Next.js tentang beberapa berkas package-lock.json muncul karena worktree berada di dalam proyek.
- Chromium menggunakan data tiruan dan komponen halaman tanpa kerangka navigasi. Pengujian tidak memakai akun produksi. Tidak ada perubahan skema, layanan atau data produksi. Belum ada masukan pemilik untuk kelompok ini.
- Catatan untuk tahap berikutnya mengacu pada cabang lokal `desain/pembaruan-web`. Jangan menerbitkan tanpa instruksi pemilik.

## Riwayat Data Barang dan panduan verifikasi

- Komit `f8755a7` berisi galeri, `2a0b8c0` memperbaiki ejaan merek, dan `f5963f1` menerapkan Data Barang. Ketiganya sudah masuk `main`. Vercel melaporkan produksi siap. Worktree `.worktrees/desain-barang` berasal dari tahap pertama.
- Data Barang menggunakan lima kolom, harga Umum dan Member, rincian rol dan produk, serta pengurutan HPP satuan terpisah dari nilai stok. Perhitungan dan basis data tidak diubah.
- Pemeriksaan tipe, kompilasi produksi, ESLint berkas terkait, dan 19 pengujian Jest lulus. Chromium memeriksa lebar 390 dan 1320 piksel dalam kedua tema menggunakan data tiruan. Pemeriksaan server lokal tanpa sesi mencapai halaman masuk. Alur dengan akun produksi belum diuji.
- Untuk setiap halaman, ikuti verifikasi di AGENTS.md, termasuk `npm run type-check`, `npm run build`, Jest terkait, ESLint, dan `graphify update .` setelah perubahan kode. Jalankan kompilasi di worktree terpisah agar pratinjau lokal tetap berjalan. Periksa kedua tema serta layar sempit dan lebar sebelum menyerahkan hasil.

## Beranda dan navigasi utama · siap ditinjau lokal

[Buka Beranda](http://127.0.0.1:3000/beranda) · [Desktop](docs/acuan-ui/beranda-lebar.png) · [Ponsel](docs/acuan-ui/beranda-sempit.png) · [Menu ponsel](docs/acuan-ui/navigasi-sempit.png)

- Di desktop, coba buka beberapa grup, ciutkan navigasi dan perluas kembali. Pada lebar di bawah 768 piksel, menu dapat dibuka dari kiri atas, lalu ditutup dengan Escape, tombol tutup, klik di luar atau memilih tujuan.
- Beranda memuat pintasan sesuai peran, ringkasan hari ini, tren 7/14/30 hari, komposisi dan daftar SPK aktif, lima faktur terbaru, saran stok dan peringkat produk. Kasir tidak melihat saldo. Operator langsung melihat produksi. Pembuatan draf pembelian hanya untuk admin dan manajer sesuai penjaga akses yang sudah ada.
- POS memasok paling banyak 100 penjualan terbaru. Saat batas tercapai, ringkasan memberi keterangan dan grafik mengecualikan tanggal yang mungkin terpotong. Persentase disembunyikan jika pembanding tidak lengkap. Batas ini juga memengaruhi piutang. Hitungan produksi berasal dari seluruh daftar SPK aktif yang diterima.
- Chromium dengan data tiruan pada 1320, 1024, 768, 390 dan 320 piksel dalam tema gelap dan terang. Uji menu, perubahan periode dan perluasan daftar SPK. Pemeriksaan tipe, build terisolasi bersama perubahan lokal, serta 22 tes terkait lulus. ESLint tanpa kesalahan dengan dua peringatan lama pada efek React MainShell. Penanda demo yang belum dikomit tetap terpisah. Tidak menguji mutasi produksi.

### Penyesuaian navigasi dan keterbacaan Beranda

Identitas akun berada dalam kartu berlatar lembut dengan garis tepi tipis di bawah logo sebelum Beranda, tanpa label peran. Tombol tema dan keluar tetap di bawah. Gunakan ikon panel untuk menciutkan dan memperluas menu desktop. [Garis grup aktif](docs/acuan-ui/navigasi-aktif.png) berakhir di tengah baris halaman terpilih. Grup lain yang dibuka tetap memakai garis netral hingga baris terakhir. Pertahankan teks Beranda yang diperbesar, termasuk label grafik dan rincian transaksi. Chromium memeriksa posisi ujung garis pada Penawaran, mode ciut serta dua tema pada lima lebar layar. Pemeriksaan tipe, build dan 24 tes terkait lulus.

## Penerbitan gabungan dan halaman masuk

Pemilik meminta seluruh perubahan lokal termasuk pekerjaan Gemini diterbitkan bersama ke main untuk uji ponsel. Izin ini khusus penerbitan ini. Pengalihan app.gemiprint.com ke Flutter dinonaktifkan lewat komentar di src/proxy.ts. Akses langsung ke m.gemiprint.com tetap tersedia.

[Masuk desktop](docs/acuan-ui/masuk-lebar.png) · [Ponsel](docs/acuan-ui/masuk-sempit.png). Formulir masuk dan daftar mempertahankan API, aktivasi administrator dan pengosongan cache saat pengguna berganti. Uji Chromium dengan data tiruan pada enam lebar layar dalam dua tema, termasuk sandi, Tab, Enter, galat, daftar dan navigasi ke Beranda. Migrasi skema demo 20261228000000 sudah tercatat di lokal dan cloud. Tidak ada pengisian ulang data.
