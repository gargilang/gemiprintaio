# Implementasi Dataset Demo Terpisah

Implementasikan dataset demo untuk gemiprint berdasarkan kesepakatan berikut. Selesaikan pemeriksaan, perencanaan, implementasi, dan verifikasi secara menyeluruh.

## Tujuan

Gunakan URL aplikasi dan halaman masuk yang sama untuk semua akun:

- Akun biasa tetap menggunakan data bisnis asli.
- Akun dengan peran `demo` hanya melihat data fiktif yang realistis.
- Akses bisnis akun demo hanya baca.

Dataset ini digunakan sebagai portofolio kemampuan aplikasi dan referensi pelatihan karyawan tentang pengisian informasi yang benar. Latihan memasukkan transaksi oleh karyawan berada di luar lingkup awal ini.

## Penyimpanan data

Periksa skema database saat ini terlebih dahulu. Tabel bisnis asli diperkirakan berada di skema `public`; pertahankan tabel dan data tersebut di tempatnya. Nama `public` bukan berarti datanya boleh diakses masyarakat umum.

Buat skema `demo` dengan struktur tabel bisnis yang sesuai dan isi sepenuhnya dengan data fiktif. Jangan memindahkan, mengganti nama, menimpa, atau mencampur data produksi dengan data contoh.

Sebelum implementasi, periksa kesesuaian pendekatan ini dengan lapisan database, konfigurasi Supabase, fungsi SQL/RPC, laporan, dan penyimpanan berkas. Jika ditemukan hambatan material, jelaskan sebelum mengganti arsitektur yang disepakati.

## Pemilihan dataset

Pilih skema secara terpusat di server berdasarkan sesi yang telah diverifikasi:

- Peran `demo` menggunakan skema `demo`.
- Peran lain yang berwenang tetap menggunakan skema produksi.

Jangan mempercayai peran, nama skema, header, atau parameter dari klien sebagai dasar pemilihan dataset. Pertahankan validasi akun dan sesi terhadap sumber identitas yang ada; tabel pengguna fiktif untuk tampilan tidak boleh menjadi sumber autentikasi.

Pemilihan dataset harus terisolasi per permintaan. Jangan mengubah klien global bersama sehingga permintaan pengguna yang berjalan bersamaan dapat tertukar datasetnya.

Audit seluruh jalur akses: lapisan database terpadu, kueri Supabase langsung, Server Actions, API, dasbor, pencarian, laporan, ekspor, fungsi SQL/RPC, pengaturan, log aktivitas, dan berkas lampiran. Jalur demo yang belum didukung harus menolak akses secara aman, bukan mengambil data produksi sebagai cadangan.

## Akses hanya baca dan privasi

Periksa pembatasan Demo yang ada; jangan menganggap semua jalur sudah terlindungi. Tolak mutasi bisnis di server, termasuk permintaan langsung tanpa melalui antarmuka. Operasi sesi yang diperlukan untuk masuk dan keluar tetap dapat berfungsi.

Akun demo tidak boleh memperoleh informasi produksi, termasuk data karyawan, konfigurasi sensitif, kredensial, log, atau berkas asli. Jangan menyalin data produksi lalu hanya menyamarkan namanya.

Periksa izin database dan konfigurasi akses skema secara eksplisit. Pemisahan nama skema saja bukan jaminan keamanan.

## Isolasi tembolok

Periksa SWR, localStorage, tembolok server, dan penyimpanan terkait. Pisahkan entri berdasarkan dataset dan bersihkan atau ganti keadaan akun ketika pengguna berganti akun. Akun demo tidak boleh sempat menampilkan data asli yang tersimpan dari sesi sebelumnya.

## Isi dataset

Inventarisasi halaman dan kemampuan aplikasi sebelum menentukan cakupan data. Buat skenario bisnis yang saling terhubung, bukan baris acak yang tidak konsisten.

Sertakan contoh representatif untuk fitur yang tersedia:

- Pelanggan, Vendor, barang, jasa, dan varian roll.
- Pembelian, penerimaan barang, pergerakan stok, dan penyesuaian inventori.
- Penjualan dengan status pembayaran berbeda.
- SPK dalam beberapa tahap dan Surat Jalan terkait.
- Piutang, hutang, pembayaran, dan buku kas.
- Retur, pembatalan, barang rusak, dan pengecualian lain yang didukung.
- Laporan beberapa bulan dengan jumlah dan tren yang masuk akal.

Patuhi hubungan antarcatatan, aturan stok dan roll, AVCO, saldo pembayaran, periode akuntansi, dan konvensi buku besar aplikasi. Sediakan cukup data untuk menunjukkan pencarian, penyaringan, paginasi, halaman detail, dan laporan tanpa membebani aplikasi.

Gunakan identitas, kontak, pengaturan perusahaan, dan lampiran fiktif. Pastikan demo tidak memicu pesan, pembayaran, atau integrasi eksternal sungguhan.

Pembuatan data harus dapat diulang secara konsisten. Operasi pengisian ulang atau pengosongan wajib terbatas pada dataset demo dengan pengaman agar tidak dapat menargetkan produksi.

## Antarmuka

Tampilkan penanda jelas dalam Bahasa Indonesia, misalnya “Mode Demo — Data Simulasi”. Jelaskan akses hanya baca. Pertahankan pola navigasi, gaya, ikon SVG, dan dukungan mode gelap aplikasi.

## Migrasi dan pemeliharaan

Gunakan migrasi tambahan yang aman dan pertahankan kompatibilitas database produksi. Terapkan serta verifikasi migrasi lokal dan cloud sesuai alur proyek. Pertahankan perilaku SQLite/Tauri; evaluasi kebutuhan sebenarnya sebelum menambahkan perubahan desktop untuk fitur demo web ini.

Sediakan cara memelihara kesesuaian struktur demo ketika skema aplikasi berkembang. Dokumentasikan pembuatan ulang data dan penyediaan akun Demo secara aman. Jangan mengubah domain, DNS, penagihan, atau mencatat rahasia di repositori maupun keluaran tugas.

## Verifikasi dan hasil

Tambahkan pengujian bermakna untuk pemilihan dataset berdasarkan peran, isolasi permintaan bersamaan, penolakan mutasi demo, akses melalui jalur alternatif, pergantian akun beserta temboloknya, dan konsistensi data contoh.

Jalankan pemeriksaan tipe, proses build, serta pengujian yang relevan. Tinjau perubahan sebelum menyatakan selesai.

Laporan akhir harus menjelaskan perubahan, cara akun Demo memperoleh dataset fiktif, bukti verifikasi isolasi dan akses hanya baca, cara membuat ulang data, serta keterbatasan atau penyiapan manual yang tersisa.

Mulai dengan memeriksa implementasi saat ini dan menulis rencana konkret. Lanjutkan pekerjaan yang telah diizinkan tanpa meminta konfirmasi yang tidak diperlukan.
