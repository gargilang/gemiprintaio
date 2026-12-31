# MCP Jarak Jauh gemiprint

Server MCP jarak jauh **gemiprint** berjalan langsung di Vercel pada alamat:

```text
https://app.gemiprint.com/api/mcp
```

Pegawai dapat menghubungkan klien AI yang mendukung **Streamable HTTP + OAuth 2.0 (PKCE S256)** tanpa menyalakan PC toko dan tanpa memasang server lokal. Setiap pegawai masuk memakai akun **gemiprint** masing-masing; hak akses ditegakkan di server mengikuti peran dan akses halaman aplikasi.

## Cara Menghubungkan Klien AI

### 1. OpenAI Codex (CLI / Desktop)

Tambahkan server MCP jarak jauh lalu lakukan login OAuth per pegawai:

```bash
codex mcp add gemiprint --url https://app.gemiprint.com/api/mcp
codex mcp login gemiprint
codex mcp list
```

Jika menggunakan `~/.codex/config.toml` secara manual:

```toml
[mcp_servers.gemiprint]
url = "https://app.gemiprint.com/api/mcp"
oauth_resource = "https://app.gemiprint.com/api/mcp"
```

### 2. Google Antigravity (CLI / App)

Tambahkan server HTTP jarak jauh:

```bash
agy mcp add --type http gemiprint https://app.gemiprint.com/api/mcp
```

Atau di `~/.gemini/config/mcp_config.json` (Windows: `%USERPROFILE%\.gemini\config\mcp_config.json`):

```json
{
  "mcpServers": {
    "gemiprint": {
      "serverUrl": "https://app.gemiprint.com/api/mcp"
    }
  }
}
```

Saat pertama kali digunakan, Antigravity otomatis menemukan metadata OAuth dari `/.well-known/oauth-protected-resource/api/mcp` dan membuka peramban untuk login akun gemiprint.

### 3. ChatGPT Plus (Peramban Web)

- ChatGPT mendukung konektor MCP jarak jauh berbasis HTTPS (Streamable HTTP + OAuth) melalui menu **Apps / Connectors / Developer Mode** pada akun yang sudah mendapatkan fitur konektor kustom.
- Ketersediaan penuh aksi tulis konektor kustom di web ChatGPT bergantung pada paket dan peluncuran wilayah akun (pada paket Plus individual terkadang terbatas dibandingkan paket Business/Enterprise; sementara Codex CLI/Desktop mendukung penuh).
- Bila fitur konektor kustom tersedia di akun ChatGPT Anda, masukkan URL `https://app.gemiprint.com/api/mcp` dan pilih autentikasi **OAuth**.

### 4. Google AI Pro (`gemini.google.com`)

- Peramban web konsumen **gemini.google.com** (termasuk paket Google AI Pro) **belum menyediakan** kolom URL untuk menambahkan server MCP jarak jauh kustom secara langsung. Dukungan konektor MCP jarak jauh di web Gemini saat ini khusus untuk paket **Gemini Enterprise / Business / Team**.
- Pengguna **Google AI Pro** tetap dapat terhubung ke `https://app.gemiprint.com/api/mcp` menggunakan **Google Antigravity** (App/CLI) atau **`gemini-cli`** yang mendukung penuh Streamable HTTP + OAuth.

## Keamanan, OAuth, dan Persetujuan

1. **Identitas per pegawai (OAuth 2.0 + PKCE S256):**
   - Penemuan otomatis melalui `/.well-known/oauth-protected-resource/api/mcp` dan `/.well-known/oauth-authorization-server`.
   - Pendaftaran klien publik dinamis melalui `POST /api/mcp/daftar`.
   - Kode otorisasi berlaku **90 detik** dan hanya dapat dipakai **sekali** (dijaga tabel sisi server `public.mcp_pemakaian_sekali` yang dikunci khusus `service_role`, tanpa akses `anon`/`authenticated`).
   - Token akses MCP bertahan jangka panjang (365 hari) disertai **refresh token berputar** (`grant_type=refresh_token`) agar pegawai cukup masuk sekali di perangkatnya. Token terpisah dari cookie sesi situs web, dan **setiap panggilan tetap memeriksa status aktif serta peran akun terbaru** dari database — menonaktifkan akun langsung memutus akses MCP seketika.
2. **Penegakan izin di sisi server:**
   - Staf, Kasir, Operator, dan User tidak dapat melihat maupun mencatat transaksi manual Keuangan, Penggajian, Kasbon, atau Pengelolaan Finishing — baik lewat MCP maupun panggilan API langsung (ditolak dengan HTTP 403).
   - Akun `demo`, akun nonaktif, dan peran tidak dikenal ditolak sepenuhnya.
3. **Persetujuan bertingkat (3 tier):**
   - **Otomatis langsung tersimpan (tanpa tautan):** tugas harian berisiko rendah seperti `buat_tugas_senin`, `POST /api/senin` (selain `hapus`), update status SPK/pengambilan, surat jalan (`POST/PUT/PATCH`), tambah/ubah pelanggan & vendor, notifikasi, keranjang tersimpan, serta draf PO/penawaran/opname stok. Tetap dilengkapi pencegahan duplikat 10 menit.
   - **Wajib tautan persetujuan 10 menit (JWE A256GCM):** seluruh transaksi uang, stok, penjualan/maklon POS, pembayaran hutang/piutang, penerimaan PO, konversi penawaran, konversi rol, kasbon, buku kas, penggajian, retur, dan posting opname stok.
   - **Selalu wajib tautan persetujuan:** seluruh operasi `DELETE` dan `POST /api/senin` dengan `aksi: "hapus"`.
   - Halaman persetujuan menampilkan ringkasan dalam bahasa Indonesia (format Rupiah, tabel bidang utama, dan JSON mentah yang dapat dibuka) serta peringatan otomatis jika permintaan yang identik baru saja dijalankan dalam 10 menit terakhir.
   - `dibuat_oleh` selalu diturunkan dari sesi akun pengguna, tidak pernah dari masukan AI.

## Alat MCP yang Tersedia

| Alat | Fungsi |
|---|---|
| `daftar_operasi` | Daftar seluruh operasi API gemiprint yang diizinkan untuk peran akun aktif (`baca`, `tinjau`, atau `aplikasi`). |
| `panduan_operasi` | Dokumentasi terstruktur (skema bidang wajib/opsional, enum, contoh JSON, dan alur kerja bisnis Bahasa Indonesia) tersaring sesuai peran. |
| `baca_api` | Membaca data dari operasi berjenis `baca` (maks. 20 baris per halaman, otomatis menyaring bidang sensitif). |
| `siapkan_perubahan` | Membuat tautan persetujuan 10 menit untuk operasi berjenis `tinjau` (termasuk penjualan, maklon, pembelian, inventori, konversi rol, kasbon, karyawan, buku kas, produksi, dan Senin.com). |
| `cari_data` | Pencarian cepat hingga 10 ID & nama (pelanggan, vendor, barang, katalog maklon, atau karyawan khusus Admin/Manajer). |
| `periksa_stok` | Cek stok barang terlacak beserta daftar varian rol aktif (`id`, `lebar_m`, `panjang_tersedia_m`) tanpa biaya modal. |
| `status_produksi` | Cari hingga 20 SPK produksi aktif berdasarkan nama pelanggan atau nomor SPK. |
| `daftar_ruang_senin` / `daftar_tugas_senin` / `buat_tugas_senin` | Membaca ruang & tugas Senin.com serta menyiapkan tautan persetujuan tugas baru. |
| `draf_penjualan_maklon` / `draf_penerimaan_rol` / `draf_kasbon` | Kalkulator draf cepat sesuai hak akses peran (tidak menulis ke database). |

## Matriks Cakupan Operasi per Peran (177 Operasi API Usaha)

| Peran | Baca via MCP | Tinjau & Jalankan via MCP | Total Aktif di MCP | Khusus Situs Web | Catatan Cakupan |
|---|---:|---:|---:|---:|---|
| **Admin** | 58 | 93 | **151** | 26 | Seluruh operasional: POS, maklon, penawaran, surat jalan, pesanan pembelian (PO), pembelian, retur, barang, konversi rol, opname stok, keuangan, kasbon, karyawan, penggajian, laporan, log audit, master data, dan Senin.com. |
| **Manager** | 58 | 93 | **151** | 22 | Sama seperti Admin, kecuali pembuatan/penghapusan akun pengguna dan koneksi Google Drive (khusus Admin). |
| **Staff** | 41 | 27 | **68** | 20 | Penjualan POS, piutang, surat jalan, barang, konversi rol, produksi, pengambilan, pelanggan, vendor, maklon, baca PO/penawaran/pembelian/retur/opname, dan Senin.com. **Tanpa akses Keuangan, Laporan, Log Audit, & Penggajian/Kasbon.** |
| **Kasir** | 34 | 25 | **59** | 20 | POS, piutang, surat jalan, barang, konversi rol, pelanggan, vendor, baca PO/penawaran/pembelian/retur penjualan, pengambilan, dan Senin.com. |
| **Operator** | 19 | 10 | **29** | 20 | SPK produksi, siap-diambil, pengambilan, POS, baca PO, dan Senin.com. |
| **User** | 10 | 2 | **12** | 20 | Profil sendiri, profil toko, notifikasi, master (baca), dan Senin.com. |
| **Demo / Nonaktif** | 0 | 0 | **0** | — | Diblokir sepenuhnya dari MCP. |

### Mengapa 26 Operasi Tetap Khusus Situs Web?

Operasi berikut sengaja **tidak** diekspos ke eksekusi MCP demi keamanan dan integritas data:
- **Autentikasi & akun dengan kata sandi (6):** `POST /api/auth/{login,logout,register}`, `POST /api/pengguna`, `PUT/DELETE /api/pengguna/[id]`.
- **Brankas kata sandi (5):** `GET/POST /api/passwords`, `GET/PUT/DELETE /api/passwords/[id]`.
- **Penghapusan massal & rumus AST buku kas (2):** `DELETE /api/cashbook/delete-all`, `POST /api/cashbook-formula`.
- **OAuth Google Drive & unggah berkas biner 100 MB (6):** `GET/POST /api/senin/drive`, `GET/POST /api/senin/lampiran`, `POST/PUT /api/senin/lampiran/sesi`.
- **Sinkronisasi internal SQLite desktop (7):** `GET/POST /api/sync`, `/api/sync/auto`, `/api/sync/manual`, `POST /api/sync/offline-queue`.

## Contoh Perintah Bahasa Indonesia

- *"Cek stok Flexi 360 gsm lalu potong rol lebar 3,2 m sepanjang 50 m menjadi dua rol 1,6 m."*
- *"Catat penjualan Neon Rp3.000.000 untuk pelanggan Budi, maklon ke vendor Budijaya Ads Rp2.800.000 (NET30), pelanggan bayar transfer lunas."*
- *"Hitung lalu siapkan penerimaan 3 rol Flexi 360 gsm dari vendor Cello panjang 70 m lebar 1,5 m, 1 m, dan 0,5 m (total 210 m²)."*
- *(Admin/Manajer)* *"Catat kasbon Dwie Rp500.000 hari ini."*
- *(Admin/Manajer)* *"Catat pengeluaran buku kas Rp150.000 untuk beli lakban."*
- *"Buat tugas di ruang Umum Senin.com: Follow up file desain spanduk Pak Rusman."*

## Catatan Mode Lokal Lama

Skrip stdio lokal di `scripts/mcp/server.mjs` tetap tersedia untuk pengembangan lokal dan pengujian regresi (`node --test scripts/mcp/*.test.mjs scripts/senin.test.mjs`), namun solusi resmi untuk pegawai adalah server MCP jarak jauh di `https://app.gemiprint.com/api/mcp`.
