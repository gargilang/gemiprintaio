# Panduan Dataset Demo Terpisah

Dokumen ini menjelaskan arsitektur, isolasi keamanan, penyediaan akun, pemeliharaan skema, dan pembuatan ulang dataset fiktif (`demo`) pada **gemiprint**.

## Arsitektur

- Semua pengguna memakai URL aplikasi dan halaman masuk yang sama (`/auth/login`).
- Autentikasi (`/api/auth/login` dan `/api/auth/me?refresh=1`) **selalu** memvalidasi identitas terhadap tabel asli `public.profil` menggunakan `runWithDataset("public", ...)`.
- `demo.profil` hanya berisi pengguna fiktif untuk tampilan halaman Pengguna (dengan `password_hash = '!DEMO_DISPLAY_ONLY!'`) dan tidak pernah dipakai untuk login.
- Pemilihan dataset terjadi terpusat di server melalui `src/lib/dataset-context.ts` (`AsyncLocalStorage`) berdasarkan JWT sesi yang sudah diverifikasi:
  - `role === "demo"` → skema `demo` (hanya baca).
  - Peran lain yang berwenang → skema `public`.
- Header peran dari klien (`x-session-role`), parameter URL, atau isi body tidak pernah dijadikan dasar pemilihan dataset.
- Klien Supabase server disimpan terpisah per skema (`public` dan `demo`), immutable, dan tidak pernah dimutasi lintas permintaan. Klien `demo` dibungkus `createReadOnlyDemoClient()` yang menolak `.insert()`, `.update()`, `.upsert()`, `.delete()`, `.rpc()`, `.storage`, serta perpindahan ke skema selain `demo`.
- Pada mode `demo`, aplikasi tidak pernah jatuh kembali (*fallback*) ke SQLite lokal maupun skema `public`.

## Cakupan Isolasi

- **Lapisan DB terpadu & PostgREST langsung**: `db-unified.ts`, `db-supabase.ts`, `server-data-supabase.ts`, dan seluruh layanan server memakai `getDatasetSupabaseClient()`.
- **Mutasi & hanya baca**:
  - Guard `requireNotDemo` / `requireAdminOrManager` diterapkan di API routes dan Server Actions.
  - `db.insert`, `db.update`, `db.delete`, `db.queryRaw`, `db.executeRaw` menolak mode `demo` (403).
  - Endpoint baca `GET /api/keuangan/summary-v2` dan `GET /api/keuangan/cash-book` melewati operasi auto-seed/auto-recalc/buat-periode saat mode `demo`.
  - `GET /api/passwords` tidak pernah mengizinkan dekripsi password (`dapat_melihat_password: false`); `GET /api/passwords/[id]` menolak akun `demo` dengan 403.
  - `GET /api/sync*` mengembalikan status simulasi statis tanpa memeriksa koneksi atau antrean produksi.
  - `getShopSettings()` memiliki fallback fiktif (`DEMO_SHOP_SETTINGS`) agar nomor rekening atau identitas perusahaan asli tidak pernah bocor.
  - `logAudit()` melewati penulisan log ke `public.audit_log` saat mode `demo`.
- **Tembolok (cache)**:
  - `serverSupabaseColumnsCache` dipisah per `${dataset}:${table}`.
  - Cache SWR persisten di browser memakai kunci terpisah `gp_swr_cache_v2:${dataset}:${userId}`, membersihkan kunci lama `gp_swr_cache_v1`, dan menghapus cache akun sebelumnya saat logout atau login berganti akun.
- **SQLite / Tauri**: Perilaku aplikasi desktop tidak diubah karena fitur demo ini ditujukan untuk deployment web.

## Penerapan Migrasi (Lokal dan Cloud)

> Jangan menerapkan migrasi ke produksi tanpa meninjau lingkungan tujuan terlebih dahulu.

### 1. Supabase Lokal

```bash
# Pastikan Docker aktif, lalu jalankan Supabase lokal (sebelum menambah "demo" ke config.toml)
npx supabase start
npx supabase migration up --local
```

> **Penting:** Pastikan migrasi `20261228000000_create_demo_schema.sql` sudah diterapkan **sebelum** menambahkan `"demo"` ke `[api].schemas` pada `supabase/config.toml`; jika `"demo"` didaftarkan sebelum skema ada, PostgREST akan gagal memuat schema cache (`3F000`).

Setelah migrasi berhasil, pastikan `supabase/config.toml` memiliki:

```toml
[api]
schemas = ["public", "graphql_public", "demo"]
```

Lalu muat ulang konfigurasi PostgREST:

```sql
ALTER ROLE authenticator SET pgrst.db_schemas = 'public, graphql_public, demo';
NOTIFY pgrst, 'reload config';
NOTIFY pgrst, 'reload schema';
```

### 2. Supabase Cloud

1. Tinjau dry-run terlebih dahulu:
   ```bash
   npx supabase db push --dry-run
   ```
2. Setelah yakin hanya migrasi tambahan `20261228000000_create_demo_schema.sql` yang akan diterapkan:
   ```bash
   npx supabase db push
   ```
3. Buka **Supabase Dashboard → Project Settings → Data API → Exposed schemas**, lalu tambahkan `demo` agar PostgREST melayani klien skema `demo`.
4. Verifikasi migrasi:
   ```bash
   npx supabase migration list
   ```

## Membuat Ulang Dataset Demo

Skrip `scripts/seed-demo-dataset.mjs` terkunci keras hanya pada skema `demo` dan mewajibkan flag `--confirm-demo-only` untuk menerapkan ke database:

```bash
# 1. Buat ulang file SQL deterministik (58 tabel, 1.291 baris fiktif)
node scripts/seed-demo-dataset.mjs --write-sql

# 2. Terapkan ke skema `demo` menggunakan koneksi postgres/owner
DEMO_DATABASE_URL="postgres://..." node scripts/seed-demo-dataset.mjs --apply --confirm-demo-only
```

Atau jalankan langsung file SQL yang dihasilkan:

```bash
psql "$DEMO_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/seed-demo.sql
```

Isi dataset simulasi **Cipta Grafika Simulasi**:
- Pengaturan toko, NPWP, dan rekening fiktif (`Bank Demo Nusantara 0001234567`).
- Pengguna tampilan, peran, pegawai, komponen kompensasi, kasbon, dan slip gaji simulasi.
- 4 periode akuntansi berurutan (3 `CLOSED` + 1 `OPEN` bulan berjalan).
- Pelanggan, vendor, barang reguler, barang roll berdimensi (`barang_roll_variants`), paket rakitan (`barang_komponen`), jasa, dan katalog maklon.
- Pesanan pembelian, pembelian (`CASH`, `NET30`, dan 1 `VOIDED`), hutang, dan pelunasan hutang.
- Penawaran, penjualan lintas 4 bulan (`CASH`, `TRANSFER`, `QRIS`, `DEBIT`, `DOWN_PAYMENT`, `NET30`, dan 1 `VOIDED`), biaya tambahan, piutang, dan pelunasan piutang.
- SPK di berbagai tahap (`MENUNGGU`, `PROSES`, `FINISHING`, `SIAP_DIAMBIL`, `SELESAI`, `SUDAH_DIAMBIL`) dan Surat Jalan terkait.
- Retur penjualan, retur pembelian, stock opname, adjustment, dan barang rusak (`WASTE`).
- Buku kas (`keuangan`) dengan token `[REF:<id>]` dan saldo/metrik berjalan yang konsisten dengan `inventory_movements`, `piutang_penjualan`, dan `hutang_pembelian`.
- NSFP pool fiktif, laporan bulanan periode tertutup, notifikasi, dan log aktivitas fiktif.

## Memelihara Struktur Skema Demo

Setelah ada migrasi baru yang menambah tabel atau kolom di `public`, jalankan fungsi pemeliharaan berikut sebagai pemilik database (`postgres`):

```sql
SELECT demo.sync_demo_schema_structure();
```

Fungsi ini menambahkan tabel/kolom baru ke `demo` tanpa menyalin data produksi dan otomatis menerapkan ulang RLS serta izin hanya-baca (`GRANT SELECT` saja untuk `service_role`).

## Penyediaan Akun Demo

1. Masuk sebagai `admin` ke halaman **Pengguna** (`/pengguna`).
2. Tambahkan akun baru dengan peran **Demo (Hanya Lihat)** (`role = 'demo'`) dan kata sandi kuat yang tidak disimpan di repositori.
3. Simpan kredensial secara aman di pengelola kata sandi tim. Jangan mencatat kata sandi akun demo di repositori maupun log.

## Keterbatasan Saat Ini

- Karena `.env.local` pada lingkungan pengembangan ini mengarah ke database cloud produksi dan daemon Docker lokal tidak aktif saat implementasi, migrasi `20261228000000_create_demo_schema.sql` dan `supabase/seed-demo.sql` belum dijalankan ke database live.
- Seluruh pengujian otomatis memverifikasi logika isolasi dataset, penolakan mutasi, pencegahan kebocoran data/cache, serta konsistensi dataset fiktif secara terisolasi.
- Penambahan `demo` ke daftar Exposed Schemas pada Supabase Dashboard cloud tetap memerlukan langkah manual satu kali oleh pemilik proyek.
