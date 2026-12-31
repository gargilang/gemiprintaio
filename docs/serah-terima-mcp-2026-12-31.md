# Serah terima MCP jarak jauh gemiprint | 31 Desember 2026 (Selesai)

Implementasi server MCP jarak jauh **gemiprint** (`https://app.gemiprint.com/api/mcp`) telah diselesaikan, diuji penuh, dan disiapkan untuk migrasi basis data serta penerapan di Vercel.

## Ringkasan Penyelesaian

1. **Penegakan izin server-side & perbaikan uji gagal:**
   - Menambahkan `requireAdminOrManager()` pada `PATCH /api/finishing-options/manage` dan `requireAdminManagerOrDemo()` pada `GET /api/finishing-options/manage` (uji `finishing.test.ts` lulus).
   - Menambahkan `requireAdminManagerOrDemo()` pada seluruh endpoint baca sensitif Keuangan, Penggajian, dan Karyawan (`GET /api/keuangan/{cash-book,summary-v2,categories,config,formula-schema,ringkasan-hutang-piutang}`, `GET /api/cashbook-{formula,partner}`, `GET /api/{actor-roles,business-actors}`, `GET /api/penggajian/{komponen,pinjaman,proses,ringkasan-kasbon}`) sehingga Staf/Kasir/Operator/User ditolak 403 termasuk lewat jalur API langsung.
   - Memperbaiki `POST /api/inventori/adjustments` agar `dibuat_oleh` diambil dari sesi terverifikasi.
   - Menambahkan endpoint baru `POST /api/inventori/konversi-rol` (terjaga `requireBarangManagementRole()`, validasi Zod, penjaga periode akuntansi tertutup, dan `dibuat_oleh` dari sesi) serta menyertakan `id` varian rol pada `periksa_stok`.
2. **Perlindungan pemakaian ulang terkunci (`public.mcp_pemakaian_sekali`):**
   - Menggantikan ketergantungan pada `sync_mutation_registry` (yang memiliki kebijakan `anon_full_access`) dengan tabel khusus `public.mcp_pemakaian_sekali` ber-RLS aktif tanpa akses `anon`/`authenticated` (hanya `service_role`), sinkron pada migrasi Supabase `20261231040000_mcp_pemakaian_sekali.sql`, `database/sqlite-schema.sql`, dan `src/lib/db-sqlite-migrations.ts`.
3. **Perluasan cakupan MCP & panduan mesin (`src/lib/mcp/panduan.ts`):**
   - Dari 144 operasi API usaha (143 lama + 1 `POST /api/inventori/konversi-rol`), **118 operasi aktif di MCP** untuk Admin/Manajer (**46 baca + 72 tinjau**), 54 untuk Staff, 48 untuk Kasir, 27 untuk Operator, 12 untuk User, dan 0 untuk Demo/nonaktif. Hanya 26 operasi kredensial/autentikasi/unggah biner/sinkronisasi/hapus massal/rumus AST yang tetap khusus situs web.
   - Menambahkan alat `panduan_operasi` dengan dokumentasi bidang JSON, aturan bisnis, dan alur kerja Bahasa Indonesia tersaring per peran.
4. **Kompatibilitas OAuth & pencegahan transaksi ganda:**
   - Menjaga kompatibilitas klien MCP jarak jauh (Codex, Google Antigravity, ChatGPT) saat parameter `resource` dikirim persis maupun dihilangkan, dengan `aud` tetap terikat ketat ke `https://app.gemiprint.com/api/mcp`, serta header CORS pada metadata `.well-known`.
   - Mencegah tabrakan parameter rute dinamis terhadap rute statis di `src/lib/mcp/operasi.ts`.
   - Meningkatkan halaman persetujuan `/api/senin/persetujuan-mcp` dengan ringkasan Bahasa Indonesia (format Rupiah), identitas penyetuju, serta peringatan & konfirmasi ganda bila permintaan identik sudah dijalankan dalam 10 menit terakhir.
5. **Dokumentasi lengkap:**
   - Memperbarui [docs/mcp.md](mcp.md) dengan panduan koneksi Codex, Google Antigravity, status aktual dukungan peramban ChatGPT Plus & Google AI Pro, serta matriks peran terverifikasi.
