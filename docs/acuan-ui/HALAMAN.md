# Petunjuk per halaman

Gunakan bersama [panduan pelaksanaan](README.md). Urutan ini saran kerja. Cek [status terbaru](../../SERAH-TERIMA-UI.md) dan lewati halaman yang sudah selesai. Buka gambar awal melalui nama halaman, lalu buka kode melalui rute. Petunjuk berikut mengatur penyajian fitur yang tersedia. Jika data atau tindakan belum ada, catat batasannya dan jangan mengarang fungsi.

## Kelompok A · Rapikan lima dokumen yang sudah ada di pratinjau

Mulai dari Penawaran sebagai contoh. Setelah daftar, editor, rincian dan aksi lulus pemeriksaan visual, lanjutkan empat halaman berikut tanpa menunggu pemilik. Pakai kembali pola yang cocok. Jangan menyatukan aturan transaksi antarhalaman.

### 1. [Penawaran](../../sample/penawaran.png) · [`/penawaran`](../../src/app/penawaran/page.tsx)

- Ikuti [Pembelian](pembelian-lebar.png) dan [contoh susunan](README.md). Pindahkan editor permanen ke keadaan Buat atau Ubah. Beri dokumen ruang penuh saat pengguna meninjau daftar.
- Tampilkan nomor, tanggal, pelanggan, ringkasan isi, nilai dan status. Rincian menunjukkan barang, harga, dimensi dan syarat yang tersedia. Konversi tetap memakai dialog dan aturan yang ada.
- Uji pencarian plus status, buka dan batalkan perubahan draf, serta cek cetak. Pastikan status diterima dan kedaluwarsa dikenali bila ada. Dokumen yang sudah dikonversi tidak boleh dikonversi lagi. Periksa kolom angka dan tombol dialog pada 390 piksel.

### 2. [Pesanan Pembelian](../../sample/pesanan-pembelian.png) · [`/pesanan-pembelian`](../../src/app/pesanan-pembelian/page.tsx)

- Ikuti [Pembelian](pembelian-lebar.png) untuk daftar dan [Opname](opname-stok-sempit.png) untuk isian per baris. Pisahkan membuat pesanan dari menerima barang. Saat memilih Terima, perlihatkan sisa yang bisa diterima sesuai data asli.
- Nomor dan tanggal, vendor, barang, nilai, kemajuan penerimaan, status dan aksi harus mudah ditemukan. Jangan menjumlahkan rol, botol dan meter sebagai satu angka.
- Uji satu pesanan yang baru diterima sebagian. [Layanan](../../src/lib/services/purchase-order-service.ts) memakai `PARTIAL_RECEIVED`. Saat panduan ditulis, filter lokal hanya memeriksa `PARTIAL` dan `PARTIALLY_RECEIVED`. Cocokkan lencana, jumlah, hasil filter dan ketersediaan aksi dengan nilai sebenarnya. Jangan mengganti kode status di basis data.

### 3. [Surat Jalan](../../sample/surat-jalan.png) · [`/surat-jalan`](../../src/app/surat-jalan/page.tsx)

- Periksa juga [tabel](../../src/components/SuratJalanTable.tsx) dan [formulir](../../src/components/SuratJalanModal.tsx). Jadikan nomor surat dan penerima sebagai pengenal. Ringkas tujuan dan barang, tampilkan status pengiriman, buka alamat panjang dan catatan di rincian.
- Di ponsel, aksi tetap terjangkau tanpa menggeser tabel 700 piksel. Pertahankan pratinjau dan cetak dokumen.
- Uji Draf, Terkirim, Diterima dan Batal. Periksa Ubah atau Hapus hanya ketika diizinkan, serta perubahan dari Terkirim ke Diterima. Menutup menu tidak boleh mengubah status.

### 4. [Retur Pembelian](../../sample/retur-pembelian.png) · [`/retur-pembelian`](../../src/app/retur-pembelian/page.tsx)

- Ikuti [Penyesuaian Stok](penyesuaian-stok-lebar.png). Pertahankan modal yang sudah ada bila nyaman. Tampilkan tanggal dan nomor retur, tautan pembelian asal, vendor, barang yang kembali, jumlah dan dampak keuangan yang tersedia.
- Bedakan pengurangan hutang dan pengembalian uang dengan label. Tampilkan rincian tiap barang dan alasan saat diminta. Ringkasan harus jelas apakah mengikuti pencarian atau berlaku untuk keseluruhan periode.
- Uji retur sebagian, batas jumlah, pembelian tanpa vendor dan pembatalan dialog. Pastikan tautan menuju dokumen yang benar.

### 5. [Retur Penjualan](../../sample/retur-penjualan.png) · [`/retur-penjualan`](../../src/app/retur-penjualan/page.tsx)

- Gunakan susunan retur yang sama dengan identitas pelanggan dan faktur asal. Bedakan pengurangan piutang, pengembalian uang dan dampak ke stok sesuai kontrak.
- Uji pelanggan umum, faktur yang pernah diretur, dan jumlah yang melebihi sisa. Periksa tidak ada istilah vendor atau hutang terbawa dari Retur Pembelian. Tampilkan kembali nilai draf jika penyimpanan gagal.

## Kelompok B · Pekerjaan harian

### 6. [POS / Kasir](../../sample/pos-kasir.png) · [`/pos`](../../src/app/pos/page.tsx)

- Urutkan menurut gerakan kasir. Cari barang, pilih satuan dan ukuran, tinjau keranjang, lihat total, bayar. Di layar lebar, dekatkan keranjang dan total dengan daftar barang. Di ponsel, ringkas keranjang menjadi jumlah barang, total dan tombol membuka keranjang. Pastikan bilah tetap tidak menutupi baris terakhir atau papan ketik.
- Utamakan ruang kerja dan fokus pencarian. Batasi tinggi judul. Tinjau [riwayat penjualan](../../src/components/TabelRiwayatPenjualan.tsx), rincian, pembayaran, cetak dan pengembalian fokus setelah dialog ditutup. Pertahankan pintasan yang sudah ada.
- Uji pelanggan umum dan member, satuan biasa dan beberapa rol, pergantian pelanggan, kuantitas, diskon, pajak, pembayaran dan pembatalan sesuai dukungan aplikasi. Bandingkan hasil awal dan akhir dengan masukan tiruan identik. Jangan mengubah rumus, pembulatan, stok atau hak akses.

### 7. [SPK](../../sample/spk.png) · [`/produksi/spk`](../../src/app/produksi/spk/page.tsx)

- Jadikan antrean sebagai pusat halaman. Satukan statistik besar dan filter yang menampilkan angka sama menjadi tombol status berjumlah. Tampilkan identitas pekerjaan, pelanggan, barang, prioritas, tenggat bila tersedia dan langkah berikutnya. Pertahankan [rincian SPK](../../src/app/produksi/spk/components/SpkDetailModal.tsx).
- Uji kombinasi status dan prioritas, pindah tahap, buka rincian pada baris terakhir, lalu kembali. Pastikan perubahan tahap tidak dipicu hanya dengan membuka rincian. Verifikasi tindakan sesuai peran.

### 8. [Pengambilan](../../sample/pengambilan.png) · [`/produksi/pengambilan`](../../src/app/produksi/pengambilan/page.tsx)

Bedakan Belum dan Sudah Diambil. Dahulukan nomor, pelanggan, pesanan, status pembayaran dan aksi penyerahan. Uji alur piutang yang sudah ada, konfirmasi, batal dan pencegahan klik ganda. Jangan menetapkan aturan pelunasan baru.

### 9. [Prompt AI](../../sample/prompt-ai.png) · [`/produksi/ai-prompt`](../../src/app/produksi/ai-prompt/page.tsx)

Dekatkan isian penting, hasil dan tombol salin. Kelompokkan opsi lanjutan. Pertahankan pilihan model, bahasa keluaran dan pengecualian dwibahasa. Uji teks panjang, karakter khusus, perubahan pilihan dan kegagalan salin tanpa kehilangan masukan.

### 10. [Buku Keuangan](../../sample/buku-keuangan.png) · [`/keuangan`](../../src/app/keuangan/page.tsx)

Ikuti [Mutasi](mutasi-stok-lebar.png). Utamakan periode, keterangan, kategori, masuk, keluar dan saldo. Nama kategori tampil utama, kode kecil mengikuti AGENTS.md. Uji saldo awal, nilai nol, pembalikan, transaksi dalam periode tertutup dan urutan waktu. Pertahankan referensi sumber.

## Kelompok C · Tagihan, laporan dan penelusuran

| Halaman | Keputusan tampilan | Uji khusus |
| --- | --- | --- |
| [Piutang](../../sample/piutang.png) · [`/piutang`](../../src/app/piutang/page.tsx) | Pelanggan, faktur, jatuh tempo, sisa dan aksi penerimaan pembayaran. Riwayat cicilan di rincian. | Pembayaran sebagian, lunas, jatuh tempo hari ini, batal dan pemulihan nilai setelah gagal. |
| [Hutang](../../sample/hutang.png) · [`/hutang`](../../src/app/hutang/page.tsx) | Vendor, pembelian, jatuh tempo, sisa dan aksi pembayaran. Bedakan arah uang dari Piutang. | Pembayaran bertahap, batas sisa, bukti dan pembalikan sesuai izin. |
| [Laporan](../../sample/laporan.png) · [`/laporan`](../../src/app/laporan/page.tsx) | Lingkup dan periode mendahului ringkasan. Rincian dan ekspor mengikuti pilihan aktif. | Periode kosong, batas akhir bulan, total sebelum dan sesudah perubahan tampilan dan dokumen yang diunduh. |
| [Laporan PPN](../../sample/laporan-ppn.png) · [`/laporan-ppn`](../../src/app/laporan-ppn/page.tsx) | Pertahankan jalur akses asli. Pisahkan pajak masukan dan keluaran serta label dasar pengenaan yang berlaku. | Masa pajak, kredit pajak, pembulatan, peran dan hasil ekspor. Jangan membuat rute baru berdasarkan gambar tab. |
| [Log Audit](../../sample/log-audit.png) · [`/aktivitas`](../../src/app/aktivitas/page.tsx) | Waktu, pelaku, tindakan dan objek. Rincian perubahan panjang dibuka per entri. | Waktu sama, teks panjang, pencarian dan pembatasan data sensitif. |

## Kelompok D · Beranda dan pengaturan

| Halaman | Keputusan tampilan | Uji khusus |
| --- | --- | --- |
| [Beranda](../../sample/beranda.png) · [`/beranda`](../../src/app/beranda/page.tsx) | Tampilkan pekerjaan yang perlu ditangani, ringkasan periode dan tautan menuju tindakan yang tersedia. | Peran berbeda, angka nol, data lambat dan tujuan setiap tautan. |
| [Pengaturan Umum](../../sample/pengaturan-umum.png) · [`/pengaturan`](../../src/app/pengaturan/page.tsx) | Kelompokkan bagian, tampilkan posisi pengguna dan ruang lingkup tombol simpan. | Pindah tab dengan perubahan, validasi, kegagalan simpan dan periode tertutup. |
| [Notifikasi](../../sample/notifikasi.png) · [`/pengaturan/notifikasi`](../../src/app/pengaturan/notifikasi/page.tsx) | Jelaskan tujuan setiap pilihan, status aktif dan waktu penerapan. | Perubahan dibatalkan atau gagal. Jangan mengirim pesan sungguhan. |
| [Manajemen Pengguna](../../sample/manajemen-pengguna.png) · [`/pengguna`](../../src/app/pengguna/page.tsx) | Ikuti Pelanggan untuk identitas, lencana peran dan status. Pisahkan aksi sensitif. | Hak akses, akun sendiri, pengaturan ulang kredensial dengan data tiruan. Jangan merekam rahasia. |
| [Masuk](../../sample/masuk.png) · [`/auth/login`](../../src/app/auth/login/page.tsx) | Formulir ringkas, identitas gemiprint, label jelas, galat terbaca dan satu aksi utama. | Enter, Tab, tampilkan sandi bila tersedia, papan ketik ponsel, pengiriman ganda dan galat tanpa kredensial nyata. |

Untuk setiap kelompok, perbarui status satu per satu dan berikan tautan lokal bersama setelah selesai. Jumlah halaman mengikuti instruksi terakhir pemilik.
