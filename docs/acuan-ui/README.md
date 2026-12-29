# Panduan pelaksanaan pembaruan antarmuka gemiprint

**Tujuan pemilik** — Pengguna bisa menemukan data, memahami status, lalu mengambil tindakan yang benar dengan sedikit langkah. Gunakan keputusan desain dari Data Barang dan delapan halaman yang sudah ditinjau pemilik sebagai tolok ukur. Halaman baru boleh punya susunan berbeda jika pekerjaannya berbeda.

[Status, keputusan dan urutan kerja](../../SERAH-TERIMA-UI.md) · [Aturan proyek](../../AGENTS.md) · [Contoh awal per halaman](../../sample/README.md) · [Petunjuk per halaman](HALAMAN.md) · [Prompt siap salin](PROMPT.md)

## Mulai dengan satu pasangan gambar

Buka gambar secara visual. Baca hanya baris yang cocok dengan tugas. Gambar berikut berasal dari Chromium dengan data tiruan, tanpa bilah navigasi aplikasi kecuali contoh Beranda dan navigasi. Lebar 1320 piksel memakai tema gelap, lebar 390 memakai tema terang. Gunakan juga pengujian tema sebaliknya. Beberapa gambar menunjukkan posisi setelah menggulir atau saat penunjuk berada di atas baris.

| Kebutuhan | Lebar | Sempit | Kode yang perlu dibaca |
| --- | --- | --- | --- |
| Ringkasan dan navigasi | [Beranda](beranda-lebar.png) | [Beranda](beranda-sempit.png) · [Menu](navigasi-sempit.png) | [Halaman](../../src/app/beranda/page.tsx), [aktivitas](../../src/app/beranda/AktivitasBeranda.tsx), [navigasi](../../src/components/MainShell.tsx) |
| Kasir dengan katalog dan keranjang | [POS](pos-kasir-lebar.png) | [Kasir](pos-kasir-sempit.png) | [Katalog](../../src/app/pos/KatalogKasir.tsx), [keranjang](../../src/app/pos/PanelKeranjang.tsx), [pembayaran](../../src/components/pos/OverlayKeranjang.tsx) |
| Dokumen transaksi dengan banyak aksi | [Pembelian](pembelian-lebar.png) | [Daftar](pembelian-sempit.png) · [Formulir](formulir-pembelian-sempit.png) | [Halaman](../../src/app/pembelian/page.tsx), [tabel dan rincian](../../src/components/TabelPembelian.tsx), [baris isian](../../src/components/pembelian/BarisItemPembelian.tsx) |
| Riwayat dengan satu aksi pencatatan | [Penyesuaian Stok](penyesuaian-stok-lebar.png) | [Daftar](penyesuaian-stok-sempit.png) · [Formulir](formulir-penyesuaian-sempit.png) | [Daftar](../../src/app/inventori/adjustments/page.tsx), [modal](../../src/app/inventori/adjustments/ModalPenyesuaian.tsx) |
| Pencatatan banyak baris sekaligus | [Opname Stok](opname-stok-lebar.png) | [Isian](opname-stok-sempit.png) | [Sesi](../../src/app/inventori/opname/page.tsx), [baris](../../src/app/inventori/opname/BarisOpname.tsx) |
| Pelacakan perubahan dan ekspor | [Riwayat Mutasi](mutasi-stok-lebar.png) | [Mutasi](mutasi-stok-sempit.png) | [Filter, satuan dan ekspor](../../src/app/inventori/movements/page.tsx) |
| Rincian bertingkat | [Data Barang](barang-lebar.png) | [Barang](barang-sempit.png) | [Baris barang](../../src/app/barang/BarisBarang.tsx) |
| Daftar orang dan kontak | [Pelanggan](pelanggan-lebar.png) | [Pelanggan](pelanggan-sempit.png) | [Pencarian](../../src/app/pelanggan/page.tsx), [identitas](../../src/app/pelanggan/BarisPelanggan.tsx) |
| Metadata dan ketentuan bayar | [Vendor](vendor-lebar.png) | [Vendor](vendor-sempit.png) | [Baris vendor](../../src/app/vendors/BarisVendor.tsx) |
| Ringkasan dan aksi bersyarat | [Karyawan](karyawan-lebar.png) | [Karyawan](karyawan-sempit.png) | [Urutan dan izin aksi](../../src/app/penggajian/page.tsx), [baris](../../src/app/penggajian/BarisKaryawan.tsx) |
| Dua daftar dengan tujuan berbeda | [Katalog Extra](katalog-extra-lebar.png) | [Katalog](katalog-extra-sempit.png) | [Katalog dan antrean](../../src/app/katalog-maklon/page.tsx) |

Bila gambar awal dan aplikasi berbeda, pertahankan sumber data, hak akses, aturan transaksi, serta istilah yang benar. Ambil susunan visual dari halaman acuan yang sejenis. Contohnya, Pelanggan memakai Member dan Reguler. Katalog Extra menampilkan antrean yang benar-benar tersedia. Jangan membuat status, angka contoh, kolom basis data, atau tombol yang belum punya fungsi.

## Sebelum mengubah kode

1. Jalankan `git status -sb`, `git log -5 --oneline`, `git worktree list` dan periksa selisih berkas sasaran. Worktree baru hanya mewarisi komit. Bawa perubahan lokal yang relevan, termasuk komponen dan uji yang belum terlacak, ke worktree terisolasi sebelum mengeditnya. Jangan mereset direktori utama atau menggabungkan berkas lain secara massal. Saat mengembalikan hasil, periksa kembali perubahan yang terjadi selama bekerja.
2. Buka rute, komponen yang merender isi, formulir, menu aksi dan uji yang sudah ada. Cari pemanggil jika komponen digunakan bersama. Periksa nilai status dari layanan. Jangan menyimpulkan dari terjemahan lencana.
3. Tuliskan empat baris singkat dalam catatan kerja. Siapa pemakainya dan apa tugas utamanya? Informasi apa yang harus terlihat sebelum mengeklik? Apa yang boleh disimpan di rincian? Aksi apa yang tersedia atau dilarang pada setiap status? Lanjutkan tanpa menunggu persetujuan desain.
4. Buat data tiruan yang mewakili baris biasa, nama panjang, kolom kosong, nilai nol, beberapa barang, serta setiap status yang relevan. Ambil tampilan awal bila memungkinkan. Tulis uji perilaku untuk fungsi yang diubah sebelum menerapkan revisi.

## Pilih susunan dari pekerjaan pengguna

**Daftar dokumen.** Saat dibuka, tampilkan judul dan aksi utama, kontrol pencarian dan filter, lalu baris pertama. Pada layar laptop, pengguna perlu melihat beberapa dokumen tanpa melewati formulir kosong. Formulir pendek menggunakan [ModalFormShell](../../src/components/ModalFormShell.tsx). Untuk dokumen dengan banyak barang, buka editor lebar saat pengguna memilih Buat atau Ubah. Saat batal atau berhasil, kembalikan pengguna ke daftar dengan filter yang sama. Pertahankan data ketika simpan gagal.

**Contoh konkret untuk Penawaran.** Ganti susunan formulir permanen 420 piksel di kiri dan tabel sempit di kanan. Gambarkan keadaan awal seperti berikut. Teks dalam kurung siku berasal dari data.

```text
Penawaran                                            + Buat Penawaran
Kelola harga yang diajukan kepada pelanggan

[Semua n] [Draf n] [status lain n]          [Cari nomor atau pelanggan]

Nomor / tanggal     Pelanggan      Isi penawaran     Total     Status    Aksi
[nomor]             [nama]         [barang pertama]  [Rp]      [teks]    […]
[tanggal]                          [+n lainnya]
```

Nomor adalah tombol rincian dengan fokus papan ketik. Baris ringkas cukup untuk mengenali dokumen. Buka rincian untuk melihat barang dan syarat yang tersedia. Menu berisi aksi lama sesuai status, termasuk cetak dan konversi. Jika data daftar tidak memuat isi barang, gunakan informasi yang tersedia tanpa kueri tambahan per baris.

```text
[nomor]                                  […]
[tanggal]                     [lencana status]
[nama pelanggan]
[barang pertama] · [+n lainnya]
Total                              [Rp]
```

**Pencatatan berulang.** Di Opname, kolom fisik tetap langsung bisa diisi. Pencarian tidak menghapus entri yang tersembunyi. Di POS, pertahankan pencarian barang, keranjang, total dan pembayaran dalam jangkauan. Jangan menerapkan pola formulir tersembunyi pada pekerjaan yang memang membutuhkan isian terus-menerus.

**Laporan dan pengaturan.** Periode, lingkup dan angka utama mendahului rincian. Perlihatkan satuan dan dasar hitung. Kelompokkan pengaturan menurut tugas dan pertahankan batas simpan tiap bagian. Halaman Masuk tidak memerlukan tabel atau deretan filter.

## Rincian visual dan interaksi

| Bagian | Cara menerapkan | Tanda harus diperbaiki |
| --- | --- | --- |
| Struktur | Akar `space-y-6`, satu judul, satu kalimat pendek, satu aksi utama. Gunakan [JudulDaftar](../../src/components/JudulDaftar.tsx) untuk aksi tambah. Ikuti Mutasi untuk ekspor. | Judul ganda, tombol tambah yang hanya menggulir ke formulir yang sudah tampak, atau ikon tambah untuk ekspor. |
| Warna | Gunakan [variabel merek](../../src/app/globals.css). Judul navy ke biru, tombol sian dengan teks navy, kepala tabel navy. Permukaan putih atau slate gelap, garis tipis dan sudut membulat. | Warna lama mendominasi isi. Kartu statistik besar berulang dengan angka yang sama seperti tombol filter. |
| Hierarki | Identitas utama tebal, konteks satu tingkat lebih kecil, angka rata kanan dengan `tabular-nums`. Jumlah, rupiah, lebar × panjang dan satuan diberi label. | Semua teks sama tebal, ID internal menjadi judul, angka tanpa satuan, atau pengguna harus membuka rincian untuk menemukan total. |
| Filter | Hitung dari data sesuai pencarian, periode dan filter lain sebelum memilih satu status. Gunakan `aria-pressed`, teks dan jumlah. Untuk filter server, bedakan isian sementara dari hasil yang sudah diterapkan. | Semua angka tetap sama setelah mencari, opsi lain berubah menjadi nol hanya karena satu status dipilih, atau ekspor berbeda dari hasil aktif. |
| Baris | Bedakan status dengan teks dan warna. Gabungkan metadata terkait. Untuk banyak aksi gunakan [MenuAksi](../../src/components/MenuAksi.tsx). Sediakan tombol semantik untuk rincian dan `aria-expanded`. | Klik menu ikut membuka baris, status hanya berupa warna, tombol penting tersembunyi sampai penunjuk diarahkan. |
| Layar sempit | Susun sel menjadi blok atau kisi berlabel. Pindahkan aksi ke kanan atas atau bawah. Periksa lebar isi setelah ruang navigasi dan bantalan dikurangi. Gunakan lebar wadah untuk formulir jika perlu. | Tabel utama masih memakai lebar minimum 700 piksel di ponsel. Tombol simpan atau metode bayar keluar layar. |
| Umpan balik | Bedakan memuat, kosong, tidak ada hasil dan gagal. Pertahankan nilai nol yang sah. Tampilkan Coba Lagi, cegah simpan ganda, pulihkan fokus. | Pesan sukses muncul saat permintaan gagal, kolom dikosongkan dianggap nol, atau pengguna harus memuat ulang setelah menambah data. |

Gunakan angka dan fungsi pemformat yang sudah berlaku. Jangan menjumlahkan satuan yang berbeda. Pada dokumen batal, ikuti aturan total yang berlaku. Hindari perubahan pada autentikasi, stok, perhitungan uang, sinkronisasi, skema atau rute hanya demi tampilan. Pertahankan SWR, pembaruan cache, cetak, ekspor dan konfirmasi. Gunakan ikon SVG proyek, Bahasa Indonesia baku dan ejaan gemiprint.

## Pemeriksaan wajib sebelum menyebut halaman siap

- [ ] Bandingkan dua gambar hasil sendiri dengan dua gambar acuan. Tutupi bagian judul secara mental. Apakah isi, urutan baca, dan cara bertindak juga membaik? Bila perubahan hanya tampak pada judul, lanjutkan pekerjaan.
- [ ] Periksa lebar 320, 390, 1024 dan 1320 piksel, tema terang dan gelap, dengan data tiruan. Lihat gambar hasil rendering. Uji saat penunjuk berada pada baris dan saat fokus papan ketik berpindah. Periksa pula lebar isi di dalam navigasi bila tersedia.
- [ ] Buka rincian, menu pada baris terakhir, editor, pemilih barang dan dialog bersarang yang ada. Uji data panjang, hasil kosong, gagal simpan, pembatalan, Escape, Tab dan kembali ke daftar. Pastikan teks, kolom, dan tombol dapat dibaca tanpa geser mendatar pada tugas utama. Periksa juga area gulir di dalam kartu.
- [ ] Uji satu alur utama dan satu kasus tepi dari [petunjuk per halaman](HALAMAN.md). Contoh uji nyata tersedia untuk [Pembelian](../../src/app/pembelian/__tests__/TabelPembelian.test.tsx), [Opname](../../src/app/inventori/opname/__tests__/halaman.test.tsx) dan [Mutasi](../../src/app/inventori/movements/__tests__/halaman.test.tsx).
- [ ] Uji tulis hanya di lingkungan terisolasi dengan layanan, sesi, permintaan jaringan dan notifikasi tiruan. Jangan menguji aksi tulis di server lokal yang terhubung ke produksi. Jangan menyimpan data asli dalam gambar atau catatan.
- [ ] Jalankan pemeriksaan AGENTS.md dengan Node.js 22. Periksa tipe, kompilasi produksi di worktree terpisah, Jest terkait, ESLint berkas tersentuh, `git diff --check` dan `graphify update .` setelah perubahan kode. Periksa selisih sebelum komit. Jangan laporkan uji yang tidak dijalankan sebagai lulus.
- [ ] Simpan komit lokal terverifikasi. Perbarui [serah terima](../../SERAH-TERIMA-UI.md) setelah tiap halaman, lalu lanjutkan. Jika pemeriksaan visual terhalang, catat bagian yang belum diuji dan lanjutkan bagian independen. Jangan tandai halaman sebagai disetujui pemilik.

### Format catatan satu halaman

```text
[Nama dan tautan lokal] · [komit lokal] · [siap ditinjau / belum terverifikasi]
Acuan dan perubahan alur — [apa yang langsung terlihat dan apa yang dibuka saat dibutuhkan]
Yang dipertahankan — [aksi, status, perhitungan, pengecualian]
Bukti — [uji dan hasil, lebar, tema, interaksi, lokasi gambar tiruan bila ada]
Batasan — [yang belum diuji atau belum selesai]
Berikutnya — [halaman berikutnya]
```
