# Serah terima pembaruan antarmuka gemiprint

Diperbarui 28 Desember 2026. Baca [AGENTS.md](AGENTS.md) dan berkas ini sebelum mulai. Pekerjaan ini mencakup halaman web Next.js. Pertahankan alur bisnis yang digunakan sehari-hari.

## Mulai di sini untuk Gemini

**Prioritas berikutnya adalah memperbaiki lima halaman dokumen yang sudah ada di pratinjau.** Pemilik lebih menyukai hasil pada delapan halaman di kelompok pertama dan kedua. Gunakan halaman tersebut sebagai acuan mutu. Masukan ini tidak memberi izin penerbitan.

1. Baca [panduan pelaksanaan dan 20 gambar hasil Chromium](docs/acuan-ui/README.md). Buka pasangan gambar Pembelian sebelum mengerjakan Penawaran.
2. Ikuti [petunjuk tiap halaman](docs/acuan-ui/HALAMAN.md). Kelompok A berisi Penawaran, Pesanan Pembelian, Surat Jalan, Retur Pembelian dan Retur Penjualan. Kelompok B dimulai dengan POS dan SPK. Urutan ini usulan untuk sesi berikutnya, total empat kelompok lanjutan A–D.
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
| 4 | POS / Kasir | Siap ditinjau · kelompok B |
| 4 | SPK | Siap ditinjau · kelompok B |
| 4 | Pengambilan | Siap ditinjau · kelompok B |
| 4 | Prompt AI | Siap ditinjau · kelompok B |
| 5 | Buku Keuangan | Siap ditinjau · kelompok B |
| 5 | Piutang, Hutang, Laporan, Log Audit dan tab Laporan PPN | Belum dikerjakan |
| 6 | Beranda, Pengaturan Umum, Notifikasi, Manajemen Pengguna, Masuk | Belum dikerjakan |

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

## Tujuh halaman lokal yang perlu ditinjau ulang

Catatan di bawah mendeskripsikan versi awal sebelum revisi A dan B. Hasil uji lama hanya berlaku untuk versi tersebut. Ganti catatan tiap halaman setelah revisi dan verifikasi baru.

- [Retur Pembelian](http://127.0.0.1:3000/retur-pembelian) — Siap ditinjau · `JudulDaftar` merek gemiprint dengan `+ Buat Retur`, filter periode + pencarian (nomor retur, pembelian, vendor, alasan), ringkasan dengan label cakupan jelas (`hasil filter aktif` / `seluruh data termuat`), tabel biru tua responsif kartu `< lg` tanpa `min-w-[640px]`, kolom tanggal, vendor (`Tanpa Vendor` bila kosong), lencana dampak terpisah (`Hutang −...` vs `Refund ...`), rincian buka-tutup (`aria-expanded`), dan modal retur ber-padding rapi dalam `ModalFormShell` dengan validasi JS batas jumlah dan mempertahankan draf + galat di dalam modal bila gagal. **Bukti:** 2 uji Jest lulus, ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap tanpa geser mendatar; tangkapan layar daftar dan modal diperiksa. **Batasan:** rincian barang per baris pada riwayat belum tersedia dari `getPurchaseReturns`; pratinjau langsung belum dicoba dengan sesi produksi. **Berikutnya:** Retur Penjualan.

- [Pesanan Pembelian](http://127.0.0.1:3000/pesanan-pembelian) — Siap ditinjau · `JudulDaftar` merek gemiprint dengan `+ Buat Pesanan` (editor dipindah ke mode Buat/Ubah Draf), `PARTIAL_RECEIVED` dinormalisasi konsisten pada lencana/hitungan/filter/aksi, pencarian nomor/vendor/barang/catatan + periode, kemajuan penerimaan tanpa menjumlahkan satuan berbeda (`1 dari 2 barang selesai` untuk satuan campur, `diterima / dipesan satuan` bila seragam), rincian barang buka-tutup, serta modal Terima Barang dalam `ModalFormShell` berpola kartu berlabel dengan validasi sisa & tombol `Isi Semua Sisa`. **Bukti:** 4 uji Jest lulus, ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap tanpa geser mendatar; tangkapan layar daftar, modal terima, dan editor diperiksa. **Batasan:** pratinjau langsung di server lokal belum dicoba dengan sesi produksi; verifikasi build produksi penuh & `graphify update .` di akhir kelompok A. **Berikutnya:** Surat Jalan.

- [Penawaran](http://127.0.0.1:3000/penawaran) — Siap ditinjau · `JudulDaftar` merek gemiprint dengan tombol `+ Buat Penawaran` (editor dipindah dari panel kiri permanen ke mode Buat/Ubah), filter periode + status berhitungan aktual mengikuti pencarian (termasuk `ACCEPTED`/Diterima & `EXPIRED`/Kedaluwarsa), pencarian nomor/pelanggan/barang/catatan, tabel biru tua responsif kartu `< lg`, nomor sebagai tombol rincian (`aria-expanded`) menampilkan item, dimensi, syarat, catatan, dan PPN, menu aksi sesuai status (`CONVERTED`/`CANCELLED`/`EXPIRED` tidak bisa diubah/dikonversi/diterima lagi), serta dialog Konversi dalam `ModalFormShell` (Escape, backdrop, focus trap). **Bukti:** 4 uji Jest lulus, ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap tanpa geser mendatar; tangkapan layar daftar, rincian, editor, dan dialog konversi diperiksa (perbaikan lebar penuh `PilihanCari` di 390 px telah diterapkan). **Batasan:** pratinjau langsung di server lokal belum dicoba dengan sesi produksi; verifikasi build produksi penuh & `graphify update .` dijadwalkan di akhir kelompok A. **Berikutnya:** Pesanan Pembelian.

- [Surat Jalan](http://127.0.0.1:3000/surat-jalan) — Siap ditinjau · `JudulDaftar` merek gemiprint dengan `+ Buat Surat Jalan`, menghapus `min-w-[700px]` dan mengubah tabel menjadi kartu vertikal berlabel `< lg`, filter periode + status berhitungan aktual mengikuti pencarian (nomor SJ, penerima, alamat, ref faktur, pengirim, kendaraan, catatan, barang), nomor SJ sebagai tombol rincian (`aria-expanded`) menampilkan alamat lengkap, telepon, pengiriman, catatan, dan daftar item (tetap bisa dibuka walau item kosong), label menu `Ubah`/`Hapus` dibatasi hanya pada `DRAFT`, dan `Tandai Diterima` hanya pada `TERKIRIM`. **Bukti:** 2 uji Jest lulus, ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap tanpa geser mendatar; tangkapan layar daftar, rincian, dan modal diperiksa. **Batasan:** pratinjau langsung di server lokal belum dicoba dengan sesi produksi; verifikasi build produksi penuh & `graphify update .` di akhir kelompok A. **Berikutnya:** Retur Pembelian.

- [Retur Penjualan](http://127.0.0.1:3000/retur-penjualan) — Siap ditinjau · Susunan seragam dengan Retur Pembelian tanpa istilah vendor/hutang: identitas pelanggan (`Pelanggan Umum` bila kosong), tautan faktur asal (`/pos?invoice=...`), filter periode + pencarian, ringkasan bercakupan jelas (`Pengurangan Piutang` & `Pengembalian Uang` kas keluar), tabel biru tua responsif kartu `< lg`, rincian dampak & stok kembali (`aria-expanded`), serta modal retur dalam `ModalFormShell` ber-padding rapi dengan validasi JS batas jumlah dan pemulihan draf + galat di dalam modal bila gagal. **Bukti:** 2 uji Jest lulus (termasuk cek tidak adanya istilah vendor/hutang), ESLint bersih, Chromium 1320/1024/390/320 tema terang & gelap tanpa geser mendatar; tangkapan layar daftar dan modal diperiksa. **Batasan:** rincian barang per baris pada riwayat belum tersedia dari `getSalesReturns`; pratinjau langsung belum dicoba dengan sesi produksi. **Berikutnya:** Kelompok B (POS / Kasir dan SPK).

- [POS / Kasir](http://127.0.0.1:3000/pos) — Siap ditinjau · Kartu judul merek gemiprint ringkas dengan status kasir aktif, `BarRingkasKeranjang` selaras palet merek & `flex-wrap` responsif ponsel, `TabelRiwayatPenjualan` responsif kartu `< lg` tanpa `min-w-[740px]`, nomor faktur sebagai tombol rincian (`aria-expanded`), perbaikan `stopPropagation` pada sel aksi, warna gelap rincian item, serta perbaikan wrapping nama barang di 390 px. **Bukti:** 1 uji Jest (`ModalTambahItemLainnya`) lulus, Chromium 1320/1024/390/320 tema terang & gelap tanpa geser mendatar pada komponen bar keranjang & riwayat. **Batasan:** alur penuh POS dengan sesi produksi belum diuji; rumus/stok/diskon tidak diubah. **Berikutnya:** SPK.

- [SPK](http://127.0.0.1:3000/produksi/spk) — Siap ditinjau · Menggabungkan 5 kartu statistik besar menjadi filter status berjumlah yang dihitung dari hasil pencarian (SPK, pelanggan, barang) & prioritas (`Kilat` berjumlah), antrean menjadi pusat halaman dengan tabel biru tua responsif kartu `< lg`, nomor SPK sebagai tombol membuka `SpkDetailModal` tanpa memicu perubahan tahap, dan tombol `Siap Diambil` / cetak terjangkau di ponsel. **Batasan:** belum diperiksa dengan sesi produksi. **Berikutnya:** Pengambilan.

- [Pengambilan](http://127.0.0.1:3000/produksi/pengambilan) — Siap ditinjau · Kartu judul merek gemiprint dengan tombol `Muat Ulang`, tab `Belum Diambil` / `Sudah Diambil` berjumlah aktual mengikuti pencarian, tabel biru tua responsif kartu `< lg`, status bayar kontras, sisa tagihan `tabular-nums`, tombol `Terima Piutang` & `Sudah Diambil` dengan pencegahan klik ganda (`savingId`), serta penanganan galat `Coba Lagi`. **Batasan:** alur pelunasan piutang dengan data produksi belum diuji. **Berikutnya:** Prompt AI.

- [Prompt AI](http://127.0.0.1:3000/produksi/ai-prompt) — Siap ditinjau · Kartu judul merek gemiprint dengan `Atur Ulang` dan `Salin Prompt`, menghapus bar kosong redundan, tombol `Salin Prompt` diletakkan langsung di panel `Hasil Prompt`, pesan peringatan jelas saat gagal salin tanpa menghilangkan masukan, dan mempertahankan pengecualian dwibahasa `Indonesia` / `English` untuk keluaran model luar. **Batasan:** penyalinan clipboard asli bergantung izin browser. **Berikutnya:** Buku Keuangan.

- [Buku Keuangan](http://127.0.0.1:3000/keuangan) — Siap ditinjau · Kartu judul merek gemiprint dengan `+ Tambah Transaksi`, 5 kartu ringkasan ber-border merek & `tabular-nums` (termasuk rincian `Total Biaya` Operasional/HPP), tombol filter kategori merek, kepala tabel biru tua responsif kartu `< lg`, dan `CashBookRow` menampilkan `display_name` sebagai utama serta kode kategori kecil monospace amber bertanda kutip sesuai Iron Rule 13. Baris `role === "demo"` dari pekerjaan isolasi dataset demo tetap dipertahankan utuh. **Batasan:** perhitungan saldo & periode tertutup tidak diubah; belum diuji dengan sesi produksi. **Berikutnya:** Kelompok C (Piutang, Hutang, Laporan, Laporan PPN, Log Audit).

## Verifikasi kelompok pertama

- Pemeriksaan tipe, kompilasi produksi, ESLint, pemeriksaan spasi Git dan 22 uji Jest dalam enam rangkaian lulus di worktree `.worktrees/desain-pelanggan`. Kompilasi memakai konfigurasi uji terisolasi. Peringatan Next.js tentang beberapa berkas package-lock.json muncul karena worktree berada di dalam proyek.
- Chromium menggunakan data tiruan dan komponen halaman tanpa kerangka navigasi. Pengujian tidak memakai akun produksi. Tidak ada perubahan skema, layanan atau data produksi. Belum ada masukan pemilik untuk kelompok ini.
- Catatan untuk tahap berikutnya mengacu pada cabang lokal `desain/pembaruan-web`. Jangan menerbitkan tanpa instruksi pemilik.

## Riwayat Data Barang dan panduan verifikasi

- Komit `f8755a7` berisi galeri, `2a0b8c0` memperbaiki ejaan merek, dan `f5963f1` menerapkan Data Barang. Ketiganya sudah masuk `main`. Vercel melaporkan produksi siap. Worktree `.worktrees/desain-barang` berasal dari tahap pertama.
- Data Barang menggunakan lima kolom, harga Umum dan Member, rincian rol dan produk, serta pengurutan HPP satuan terpisah dari nilai stok. Perhitungan dan basis data tidak diubah.
- Pemeriksaan tipe, kompilasi produksi, ESLint berkas terkait, dan 19 pengujian Jest lulus. Chromium memeriksa lebar 390 dan 1320 piksel dalam kedua tema menggunakan data tiruan. Pemeriksaan server lokal tanpa sesi mencapai halaman masuk. Alur dengan akun produksi belum diuji.
- Untuk setiap halaman, ikuti verifikasi di AGENTS.md, termasuk `npm run type-check`, `npm run build`, Jest terkait, ESLint, dan `graphify update .` setelah perubahan kode. Jalankan kompilasi di worktree terpisah agar pratinjau lokal tetap berjalan. Periksa kedua tema serta layar sempit dan lebar sebelum menyerahkan hasil.
