# Penyimpanan Senin.com

Papan dan komentar teks dapat digunakan sebelum Drive terhubung. Admin menghubungkan satu akun Google. Pengguna lain cukup masuk ke gemiprint. Pemilik akun Google dapat membuka seluruh lampiran langsung di Drive, termasuk berkas dari ruang privat. Gunakan akun yang dipercayai perusahaan dan aktifkan verifikasi dua langkah.

## Pemilihan akun

Anggota Google One dapat menyimpan berkas di Drive miliknya dengan kuota keluarga. Masuk ke [halaman penyimpanan Google One](https://one.google.com/storage) sebagai pemilik toko dan periksa bagian penyimpanan keluarga. Kuota pribadi dipakai terlebih dahulu. Hanya kuota yang dibagi, bukan akses otomatis ke berkas. Hindari akun layanan pelanggan yang dipakai bergantian. Baca [panduan berbagi Google One](https://support.google.com/googleone/answer/9004015?hl=id).

## Persiapan satu kali

1. Buka [Google Cloud Console](https://console.cloud.google.com/), pilih proyek perusahaan, dan aktifkan [Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com). Langkah ini juga dapat dilakukan lewat Google Cloud CLI.
2. Buka [Google Auth Platform](https://console.cloud.google.com/auth/overview), pilih **Get started**, isi nama aplikasi gemiprint AIO, alamat dukungan, dan kontak pengembang. Untuk akun Google pribadi, pilih audiens eksternal. Batasi izin ke `https://www.googleapis.com/auth/drive.file`. Selama uji coba, tambahkan akun pemilik sebagai pengguna uji. Untuk penggunaan rutin, selesaikan penerbitan OAuth sesuai persyaratan Google. Token aplikasi eksternal dalam mode pengujian dengan izin Drive dapat kedaluwarsa setelah tujuh hari.
3. Di [Clients](https://console.cloud.google.com/auth/clients), pilih **Create client**, lalu **Web application**. Beri nama gemiprint AIO Web. Di **Authorized redirect URIs**, pilih **Add URI**. Daftarkan URI pengalihan persis `https://app.gemiprint.com/api/senin/drive`. Untuk pengujian lokal dengan proyek dan akun uji terpisah, gunakan `http://localhost:3000/api/senin/drive`.
   Pilih **Create** dan unduh JSON kredensial ke komputer pribadi. Simpan dengan aman. Jangan kirim berkas atau isinya melalui percakapan.
4. Di proyek gemiprintaio pada Vercel, pilih **Settings → Environment Variables → Production**. Isi variabel server `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` di Vercel atau di `.env.local` untuk pengujian. Pertahankan `PASSWORD_ENC_SECRET` yang sudah digunakan aplikasi untuk mengenkripsi token. Jangan masukkan rahasia ke repositori. Terbitkan ulang aplikasi setelah mengubah variabel.
5. Masuk sebagai admin, buka [Penyimpanan Senin.com](https://app.gemiprint.com/senin/penyimpanan), pilih **Hubungkan Google Drive**, dan berikan izin. Pastikan halaman menampilkan alamat akun yang benar. Buat satu postingan uji dan tempel tangkapan layar kecil dengan Ctrl+V. Terbitkan lalu muat ulang dan buka gambar. Periksa berkas di Drive. Batas unggahan adalah 10 berkas per postingan atau komentar, masing-masing maksimal 4 MB setelah kompresi gambar.

## Pemeliharaan

Folder **gemiprint AIO - Senin.com** dibuat pada unggahan pertama. Folder lama tetap dikenali melalui penanda aplikasi meskipun kapitalisasi namanya berbeda. Jangan bagikan folder atau berkas langsung melalui Drive. Hak akses ruang hanya berlaku di gemiprint. Jika folder dibagikan, unggahan berikutnya akan ditolak. Hapus akses tambahan dari Google Drive sebelum mencoba kembali.

Untuk mencabut akses, hapus izin aplikasi di [koneksi akun Google](https://myaccount.google.com/connections). Tindakan ini menghentikan akses aplikasi ke lampiran setelah token aktif tidak berlaku. Berkas tetap berada di Drive. Hubungkan kembali **akun yang sama** melalui halaman admin untuk memulihkan akses. Penggantian akun memerlukan pemindahan berkas dan pemutakhiran referensi secara terpisah.

Rujukan Google mencakup [otorisasi aplikasi web](https://developers.google.com/identity/protocols/oauth2/web-server), [masa berlaku token](https://developers.google.com/identity/protocols/oauth2#expiration), dan [pengunggahan berkas](https://developers.google.com/workspace/drive/api/guides/manage-uploads).
