# Kirim postingan Senin.com dari komputer toko

Gunakan Node.js 22 dari direktori proyek. Perintah ini mengakses aplikasi produksi di `https://app.gemiprint.com`. Postingan tercatat atas nama akun yang masuk, dengan hak akses yang sama seperti di aplikasi.

## Masuk dan pilih ruang

Di desktop Linux dengan Zenity dan `secret-tool` (paket `libsecret-tools`), jalankan

```sh
node scripts/senin.mjs masuk
node scripts/senin.mjs ruang
```

Isi nama pengguna dan kata sandi hanya di jendela lokal. Skrip mengirimkannya ke `POST /api/auth/login` dan hanya menyimpan token sesi di penyimpanan rahasia Linux. Token berlaku 24 jam. Jalankan `masuk` kembali bila sesi kedaluwarsa.

Perintah `ruang` membaca `GET /api/senin` dan menampilkan ID serta nama ruang yang dapat diakses. Ruang `umum` terlihat oleh seluruh akun aktif. Untuk ruang privat, gunakan ID persis dari hasil tersebut.

## Kirim hanya atas permintaan

Contoh berikut **langsung menerbitkan** postingan. Pastikan isi dan ruang sesuai permintaan pemilik.

```sh
node scripts/senin.mjs kirim <<'JSON'
{
  "aksi": "buat",
  "ruang": "umum",
  "judul": "Persiapan besok",
  "isi": "Tolong periksa sebelum toko dibuka.",
  "daftar": ["Cek tinta", "Cek bahan"]
}
JSON
```

Skrip meneruskan satu objek JSON dari masukan standar ke `POST /api/senin`. Untuk catatan sederhana, cukup kirim `{"aksi":"buat","ruang":"umum","isi":"Pesan"}`. Kolom opsional mencakup `pilihan` (minimal dua opsi), `bersama` (penyuntingan bersama, bawaan `false`), `tugas` (daftar ID pengguna) dan `tenggat` (`YYYY-MM-DD`). Respons sukses berisi `ok` dan ID kiriman. Jika koneksi putus, periksa papan sebelum mengulang agar tidak terjadi duplikasi.

## Sesi dan keamanan

`node scripts/senin.mjs keluar` menghapus token dari penyimpanan lokal. Token yang disalin sebelumnya tetap berlaku sampai kedaluwarsa. Hindari penggunaan pada akun Linux bersama.

Untuk proses yang sudah memiliki token sesi, skrip mengutamakan variabel lingkungan `GEMIPRINT_TOKEN` dan mengirim header `Authorization: Bearer <token>`. Variabel ini tetap tersedia setelah `keluar` sampai dihapus dari lingkungan proses. Jangan mencantumkan token atau kata sandi di percakapan, berkas proyek, atau argumen perintah.

Uji tanpa menghubungi server dengan `node --test scripts/senin.test.mjs`.
