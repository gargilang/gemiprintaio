# MCP gemiprint untuk komputer toko

Staf berbicara dengan Codex atau Google Antigravity. Klien AI menerjemahkan bahasa sehari-hari, foto, atau hasil dikte menjadi parameter alat sesuai kemampuan klien. Server lokal Node.js menerima parameter melalui stdio. Tidak ada halaman /input atau biaya API model dari server ini. Batas penggunaan masing-masing akun tetap berlaku.

## Mulai

Di Linux, siapkan Node.js 22, npm, Zenity, secret-tool (libsecret-tools), penyimpanan rahasia desktop yang terbuka dan akun gemiprint aktif. Gunakan profil Linux terpisah per pengguna. Jalankan dari direktori utama proyek yang tepercaya. Gunakan npm ci untuk pemasangan awal.

```bash
node scripts/senin.mjs masuk
```

Masukkan kredensial hanya di jendela lokal. Masa sesi 24 jam. Ulangi saat sesi berakhir. Server membaca sesi yang sama dengan CLI Senin.com. Jangan menaruh token di obrolan atau konfigurasi klien. Variabel GEMIPRINT_TOKEN mengesampingkan sesi lokal jika sudah disetel.

### Daftarkan sekali untuk setiap klien yang dipakai

Jalankan di Bash dalam sesi desktop pengguna. Variabel berikut menghubungkan dialog dan penyimpanan rahasia desktop. Daftarkan ulang jika lokasi proyek, Node.js, atau alamat sesi desktop berubah.

```bash
lingkungan=()
for nama in DISPLAY WAYLAND_DISPLAY XDG_RUNTIME_DIR DBUS_SESSION_BUS_ADDRESS; do
  if [[ -n ${!nama:-} ]]; then lingkungan+=(--env "$nama=${!nama}"); fi
done
codex mcp add "${lingkungan[@]}" gemiprint -- "$(command -v node)" "$PWD/scripts/mcp/server.mjs"
agy mcp add "${lingkungan[@]}" gemiprint "$(command -v node)" "$PWD/scripts/mcp/server.mjs"
codex mcp get gemiprint
agy mcp list
```

Buka sesi baru. Coba “Gunakan gemiprint untuk menampilkan ruang Senin.com saya.” Lalu “Hitung draf Flexi 360 gsm dari Cello, panjang 70 m, lebar 1,5 m, 1 m, dan 0,5 m.” Hasilnya 210 m².

Untuk memakai peramban di komputer yang sama, jalankan `agy --hub` dan buka tautan lokal yang diberikan. Jangan bagikan tautan masuk atau membuka porta ke jaringan. Hentikan dengan Ctrl+C. [Panduan Hub](https://antigravity.google/docs/cli/hub/) dan [konfigurasi MCP Antigravity](https://antigravity.google/docs/mcp/).

## Alat dan batas akses

| Alat | Masukan dan hasil |
|---|---|
| cari_data | jenis dan nama minimal dua karakter. Maksimal sepuluh ID dan nama pelanggan, vendor, barang, katalog maklon atau karyawan. Karyawan hanya untuk Admin dan Manajer, tanpa pemilik atau data gaji. |
| daftar_ruang_senin | Ruang yang dapat diakses akun aktif dan penanda privat. |
| daftar_tugas_senin | ID ruang. Maksimal 20 ringkasan kiriman di luar arsip. |
| buat_tugas_senin | ID ruang, judul dan isi satu baris. Pengguna memeriksa tujuan, visibilitas dan isi di Zenity sebelum menerbitkan. Periksa papan bila hasil tidak pasti. Jangan kirim ulang otomatis. |
| draf_penjualan_maklon | Pelanggan, produk, vendor, harga jual dan biaya. Hitung selisih kotor. |
| draf_kasbon | Karyawan dan rupiah utuh. Tampilkan perubahan kas serta piutang. Nama perlu dicocokkan. |
| draf_penerimaan_rol | Vendor, barang, panjang dan daftar lebar dalam meter. Hitung luas per rol dan total. |

Draf hanya ada dalam hasil percakapan AI. Klien dapat menyimpan riwayat sesuai pengaturannya. Gunakan hanya akun yang boleh menerima data usaha. Hindari informasi pribadi di ruang umum. Sesi gemiprint menentukan akses, terpisah dari langganan AI. Konfigurasi berlaku untuk seluruh klien pada profil tersebut. Aktifkan hanya pada komputer tepercaya.

Data transaksi tetap di basis data gemiprint. Google Drive menyimpan lampiran melalui mekanisme [Senin.com](penyimpanan-senin.md) yang ada. MCP ini tidak mengunggah berkas, menyimpan rekaman, atau membuat basis data di Drive.

## Verifikasi dan pemutusan

```bash
node --test scripts/mcp/*.test.mjs scripts/senin.test.mjs
```

Pengujian memakai data tiruan dan klien stdio tanpa transaksi produksi. Untuk melepas integrasi, jalankan `codex mcp remove gemiprint` dan `agy mcp remove gemiprint`, lalu tutup sesi. Perintah `node scripts/senin.mjs keluar` juga menghapus sesi lokal bersama CLI Senin.com.

## Persyaratan tahap berikutnya

1. Untuk transaksi nyata, pastikan kecocokan ID, peran, tanggal dan periode, status pembayaran serta ringkasan final. Ikat persetujuan pada rincian draf yang tidak bisa diubah. Gunakan ID operasi tetap, cek hasil sebelum mencoba ulang dan simpan audit pengguna. Uji pembatalan, kegagalan sebagian, permintaan ganda dan sesi kedaluwarsa.
2. Gunakan layanan POS yang membuat pembelian maklon terkait, layanan kasbon yang mencatat piutang serta kas, dan layanan inventori yang membedakan penerimaan dengan konversi rol. Pertahankan pembatasan peran yang ada. Uji pada data simulasi dahulu.
3. Untuk situs AI yang mendukung MCP jarak jauh, sediakan HTTPS Streamable HTTP, OAuth per pengguna dengan PKCE, cakupan terbatas, pencabutan akses dan persetujuan yang dapat dipakai tanpa desktop. Jangan mengekspos proses lokal atau membagikan akun Admin. Verifikasi ketersediaan paket, wilayah dan bahasa dahulu. Lihat [ChatGPT](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) dan [Gemini](https://support.google.com/gemini/answer/17209137).
