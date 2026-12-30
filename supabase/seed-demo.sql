-- Dataset demo deterministik untuk skema `demo` gemiprint.
-- Dihasilkan oleh scripts/seed-demo-dataset.mjs — JANGAN edit manual.
-- Hanya menargetkan skema `demo`; tidak pernah menyentuh `public`.

BEGIN;
SET LOCAL search_path = demo;

-- Bersihkan hanya tabel di skema `demo` (urutan balik untuk FK).
DELETE FROM "demo"."senin_aktivitas";
DELETE FROM "demo"."senin_ruang";
DELETE FROM "demo"."audit_log";
DELETE FROM "demo"."notifikasi_pengguna";
DELETE FROM "demo"."notifikasi";
DELETE FROM "demo"."laporan_bulanan";
DELETE FROM "demo"."transaksi_terhitung";
DELETE FROM "demo"."keuangan";
DELETE FROM "demo"."slip_gaji";
DELETE FROM "demo"."proses_gaji";
DELETE FROM "demo"."pinjaman_karyawan";
DELETE FROM "demo"."inventory_movements";
DELETE FROM "demo"."stock_opname_items";
DELETE FROM "demo"."stock_opnames";
DELETE FROM "demo"."item_retur_pembelian";
DELETE FROM "demo"."retur_pembelian";
DELETE FROM "demo"."item_retur_penjualan";
DELETE FROM "demo"."retur_penjualan";
DELETE FROM "demo"."item_surat_jalan";
DELETE FROM "demo"."surat_jalan";
DELETE FROM "demo"."production_material_consumptions";
DELETE FROM "demo"."item_finishing";
DELETE FROM "demo"."item_produksi";
DELETE FROM "demo"."order_produksi";
DELETE FROM "demo"."pelunasan_piutang";
DELETE FROM "demo"."piutang_penjualan";
DELETE FROM "demo"."biaya_tambahan_penjualan";
DELETE FROM "demo"."item_penjualan";
DELETE FROM "demo"."penjualan";
DELETE FROM "demo"."keranjang_tersimpan";
DELETE FROM "demo"."item_penawaran";
DELETE FROM "demo"."penawaran";
DELETE FROM "demo"."pelunasan_hutang";
DELETE FROM "demo"."hutang_pembelian";
DELETE FROM "demo"."item_pembelian";
DELETE FROM "demo"."pembelian";
DELETE FROM "demo"."purchase_order_items";
DELETE FROM "demo"."purchase_orders";
DELETE FROM "demo"."nsfp_pool";
DELETE FROM "demo"."barang_roll_variants";
DELETE FROM "demo"."katalog_maklon";
DELETE FROM "demo"."barang_komponen";
DELETE FROM "demo"."harga_barang_satuan";
DELETE FROM "demo"."barang";
DELETE FROM "demo"."vendor";
DELETE FROM "demo"."pelanggan";
DELETE FROM "demo"."opsi_finishing";
DELETE FROM "demo"."spesifikasi_cepat_barang";
DELETE FROM "demo"."satuan_barang";
DELETE FROM "demo"."subkategori_barang";
DELETE FROM "demo"."kategori_barang";
DELETE FROM "demo"."accounting_periods";
DELETE FROM "demo"."rumus_buku_kas";
DELETE FROM "demo"."finance_category_definitions";
DELETE FROM "demo"."komponen_kompensasi";
DELETE FROM "demo"."pegawai";
DELETE FROM "demo"."peran_pegawai";
DELETE FROM "demo"."kredensial";
DELETE FROM "demo"."profil";
DELETE FROM "demo"."pengaturan_toko";

-- pengaturan_toko (1 baris)
INSERT INTO "demo"."pengaturan_toko" ("id", "nama_toko", "slogan", "alamat", "telepon", "email", "website", "bank_nama", "bank_nomor", "bank_atas_nama", "catatan_faktur", "catatan_struk", "npwp", "alamat_npwp", "status_pkp", "ppn_persen_default", "ppn_metode_default", "ppn_default_aktif", "nsfp_kode_transaksi_default", "nsfp_tahun_aktif", "nsfp_seri_terakhir", "inv_prefix", "inv_format", "inv_date_format", "inv_reset", "inv_padding", "inv_start_seq", "spk_prefix", "spk_format", "spk_reset", "spk_padding", "spk_start_seq", "dibuat_pada", "diperbarui_pada") VALUES
  ('default', 'Cipta Grafika Simulasi', 'Digital Printing & Advertising (Mode Demo)', 'Jl. Contoh Merdeka No. 45, Bandung', '022-0001-2345', 'halo@ciptagrafika.example', 'https://ciptagrafika.example', 'Bank Demo Nusantara', '0001234567', 'PT Cipta Grafika Simulasi', 'Dokumen simulasi untuk demonstrasi dan pelatihan karyawan.', 'Struk simulasi — bukan bukti transaksi asli.', '00.000.000.0-000.000', 'Jl. Contoh Merdeka No. 45, Bandung', 1, 11, 'EKSKLUSIF', 1, '01', '2026', '00000015', 'DEMO-INV', 'PREFIX-DATE-SEQ', 'YYYYMMDD', 'daily', 3, 1, 'DEMO-SPK', 'PREFIX-SEQ', 'never', 4, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- profil (5 baris)
INSERT INTO "demo"."profil" ("id", "nama_pengguna", "email", "nama_lengkap", "password_hash", "role", "aktif_status", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-usr-admin', 'admin.simulasi', 'admin@ciptagrafika.example', 'Raka Pratama (Simulasi)', '!DEMO_DISPLAY_ONLY!', 'admin', 1, '2026-08-01T08:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-usr-manager', 'manajer.simulasi', 'manajer@ciptagrafika.example', 'Sinta Maharani (Simulasi)', '!DEMO_DISPLAY_ONLY!', 'manager', 1, '2026-08-01T08:05:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-usr-kasir', 'kasir.simulasi', 'kasir@ciptagrafika.example', 'Dina Kartika (Simulasi)', '!DEMO_DISPLAY_ONLY!', 'kasir', 1, '2026-08-02T08:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-usr-operator', 'operator.simulasi', 'operator@ciptagrafika.example', 'Budi Santoso (Simulasi)', '!DEMO_DISPLAY_ONLY!', 'operator', 1, '2026-08-03T08:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-usr-viewer', 'demo.pengunjung', 'demo@ciptagrafika.example', 'Pengunjung Mode Demo', '!DEMO_DISPLAY_ONLY!', 'demo', 1, '2026-09-01T08:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- kredensial (2 baris)
INSERT INTO "demo"."kredensial" ("id", "pemilik_id", "nama_layanan", "nama_pengguna_akun", "password_terenkripsi", "catatan", "privat_status", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-cred-1', 'demo-usr-admin', 'Portal Supplier Contoh', 'contoh.procurement@ciptagrafika.example', 'DEMO_NON_SECRET_PLACEHOLDER', 'Contoh entri kredensial publik untuk demonstrasi UI.', 0, '2026-09-10T08:00:00.000Z', '2026-09-10T08:00:00.000Z'),
  ('demo-cred-2', 'demo-usr-manager', 'Aplikasi Desain Simulasi', 'desain.demo@ciptagrafika.example', 'DEMO_NON_SECRET_PLACEHOLDER', 'Contoh entri kredensial — tidak berisi rahasia nyata.', 0, '2026-09-15T08:00:00.000Z', '2026-09-15T08:00:00.000Z');

-- peran_pegawai (4 baris)
INSERT INTO "demo"."peran_pegawai" ("id", "role_code", "role_label", "role_group", "description", "display_order", "created_at", "updated_at") VALUES
  ('demo-role-pemilik', 'PEMILIK', 'Pemilik', 'owner', 'Mitra pemilik usaha (simulasi)', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-role-manajer', 'MANAJER', 'Manajer Operasional', 'management', 'Pengelolaan operasional harian', 2, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-role-kasir', 'KASIR', 'Kasir & CS', 'sales', 'Layanan pesanan dan pembayaran', 3, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-role-op', 'OPERATOR', 'Operator Cetak', 'staff', 'Produksi large format dan finishing', 4, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- pegawai (5 baris)
INSERT INTO "demo"."pegawai" ("id", "display_name", "role_code", "is_active", "display_order", "notes", "profit_share_percent", "bonus_percent", "created_at", "updated_at") VALUES
  ('demo-act-raka', 'Raka Pratama', 'PEMILIK', 1, 1, 'Pengurus utama simulasi', 60, 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-act-sinta', 'Sinta Maharani', 'MANAJER', 1, 2, 'Mitra operasional simulasi', 40, 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-act-dina', 'Dina Kartika', 'KASIR', 1, 3, 'Kasir dan penawaran', NULL, 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-act-budi', 'Budi Santoso', 'OPERATOR', 1, 4, 'Operator indoor/outdoor', NULL, 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-act-agung', 'Agung Wijaksono', 'OPERATOR', 1, 5, 'Operator finishing & potong', NULL, 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- komponen_kompensasi (6 baris)
INSERT INTO "demo"."komponen_kompensasi" ("id", "actor_id", "tipe", "nama", "metode", "nominal", "persen", "aktif_status", "urutan_tampilan", "catatan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-komp-1', 'demo-act-dina', 'GAJI_POKOK', 'Gaji Pokok', 'TETAP', 3500000, 0, 1, 1, 'Gaji bulanan simulasi', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-komp-2', 'demo-act-dina', 'TUNJANGAN', 'Tunjangan Kehadiran', 'TETAP', 400000, 0, 1, 2, 'Simulasi', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-komp-3', 'demo-act-budi', 'GAJI_POKOK', 'Gaji Pokok', 'TETAP', 3800000, 0, 1, 1, 'Gaji bulanan simulasi', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-komp-4', 'demo-act-budi', 'BONUS', 'Bonus Target Produksi', 'TETAP', 350000, 0, 1, 2, 'Simulasi', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-komp-5', 'demo-act-agung', 'GAJI_POKOK', 'Gaji Pokok', 'TETAP', 3400000, 0, 1, 1, 'Gaji bulanan simulasi', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-komp-6', 'demo-act-agung', 'TUNJANGAN', 'Uang Makan & Transport', 'TETAP', 350000, 0, 1, 2, 'Simulasi', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- finance_category_definitions (9 baris)
INSERT INTO "demo"."finance_category_definitions" ("id", "category_code", "display_name", "color_bg", "color_text", "color_border", "direction", "is_active", "display_order", "created_at", "updated_at") VALUES
  ('demo-fcat-omzet', 'OMZET', 'Omzet Penjualan', '#dcfce7', '#166534', '#86efac', 'debit', 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fcat-piutang', 'PIUTANG', 'Pelunasan Piutang', '#dbeafe', '#1e40af', '#93c5fd', 'debit', 1, 2, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fcat-hpp', 'HPP', 'Pembelian Bahan & Maklon', '#fee2e2', '#991b1b', '#fca5a5', 'kredit', 1, 3, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fcat-biaya', 'BIAYA', 'Biaya Operasional', '#fef3c7', '#92400e', '#fcd34d', 'kredit', 1, 4, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fcat-gaji', 'GAJI', 'Gaji Karyawan', '#ede9fe', '#5b21b6', '#c4b5fd', 'kredit', 1, 5, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fcat-kasbon', 'KASBON', 'Kasbon / Utang Karyawan', '#ffedd5', '#9a3412', '#fdba74', 'both', 1, 6, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fcat-retur-pj', 'RETUR_PENJUALAN', 'Retur Penjualan', '#ffe4e6', '#9f1239', '#fda4af', 'kredit', 1, 7, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fcat-retur-hpp', 'RETUR_HPP', 'Retur Pembelian Bahan', '#ccfbf1', '#115e59', '#5eead4', 'debit', 1, 8, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fcat-modal', 'MODAL', 'Setoran Modal', '#e0e7ff', '#3730a3', '#a5b4fc', 'debit', 1, 9, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- rumus_buku_kas (5 baris)
INSERT INTO "demo"."rumus_buku_kas" ("id", "name", "column_key", "db_column", "formula_key", "formula_group", "is_system", "enabled", "is_visible_in_summary", "display_order", "description", "ast", "created_at", "updated_at") VALUES
  ('demo-rm-omzet', 'Omzet', 'G', 'omzet', 'omzet', 'summary', TRUE, TRUE, TRUE, 1, 'Akumulasi OMZET dan PIUTANG dikurangi retur penjualan.', '{"type":"if","cond":{"type":"or","left":{"type":"binaryOp","op":"=","left":{"type":"columnRef","column":"C"},"right":{"type":"literal","value":"OMZET"}},"right":{"type":"binaryOp","op":"=","left":{"type":"columnRef","column":"C"},"right":{"type":"literal","value":"PIUTANG"}}},"then":{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"row"},"right":{"type":"literal","value":2}},"then":{"type":"columnRef","column":"D"},"else":{"type":"binaryOp","op":"+","left":{"type":"prevOutput","column":"G"},"right":{"type":"columnRef","column":"D"}}},"else":{"type":"if","cond":{"type":"or","left":{"type":"binaryOp","op":"=","left":{"type":"columnRef","column":"C"},"right":{"type":"literal","value":"RETUR_PENJUALAN"}},"right":{"type":"binaryOp","op":"=","left":{"type":"columnRef","column":"C"},"right":{"type":"literal","value":"RETUR_PENJUALAN_NONCASH"}}},"then":{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"row"},"right":{"type":"literal","value":2}},"then":{"type":"binaryOp","op":"-","left":{"type":"literal","value":0},"right":{"type":"columnRef","column":"E"}},"else":{"type":"binaryOp","op":"-","left":{"type":"prevOutput","column":"G"},"right":{"type":"columnRef","column":"E"}}},"else":{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"row"},"right":{"type":"literal","value":2}},"then":{"type":"literal","value":0},"else":{"type":"prevOutput","column":"G"}}}}'::jsonb, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rm-biaya-ops', 'Biaya Operasional', 'H', 'biaya_operasional', 'biaya_operasional', 'summary', TRUE, TRUE, TRUE, 2, 'Akumulasi biaya operasional, gaji, dan tabungan.', '{"type":"if","cond":{"type":"or","left":{"type":"or","left":{"type":"binaryOp","op":"=","left":{"type":"columnRef","column":"C"},"right":{"type":"literal","value":"BIAYA"}},"right":{"type":"binaryOp","op":"=","left":{"type":"columnRef","column":"C"},"right":{"type":"literal","value":"GAJI"}}},"right":{"type":"binaryOp","op":"=","left":{"type":"columnRef","column":"C"},"right":{"type":"literal","value":"TABUNGAN"}}},"then":{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"row"},"right":{"type":"literal","value":2}},"then":{"type":"columnRef","column":"E"},"else":{"type":"binaryOp","op":"+","left":{"type":"prevOutput","column":"H"},"right":{"type":"columnRef","column":"E"}}},"else":{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"row"},"right":{"type":"literal","value":2}},"then":{"type":"literal","value":0},"else":{"type":"prevOutput","column":"H"}}}'::jsonb, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rm-biaya-bahan', 'Biaya Bahan', 'I', 'biaya_bahan', 'biaya_bahan', 'summary', TRUE, TRUE, TRUE, 3, 'Akumulasi pembelian bahan/maklon dikurangi retur pembelian.', '{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"columnRef","column":"C"},"right":{"type":"literal","value":"HPP"}},"then":{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"row"},"right":{"type":"literal","value":2}},"then":{"type":"columnRef","column":"E"},"else":{"type":"binaryOp","op":"+","left":{"type":"prevOutput","column":"I"},"right":{"type":"columnRef","column":"E"}}},"else":{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"columnRef","column":"C"},"right":{"type":"literal","value":"RETUR_HPP"}},"then":{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"row"},"right":{"type":"literal","value":2}},"then":{"type":"binaryOp","op":"-","left":{"type":"literal","value":0},"right":{"type":"columnRef","column":"D"}},"else":{"type":"binaryOp","op":"-","left":{"type":"prevOutput","column":"I"},"right":{"type":"columnRef","column":"D"}}},"else":{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"row"},"right":{"type":"literal","value":2}},"then":{"type":"literal","value":0},"else":{"type":"prevOutput","column":"I"}}}}'::jsonb, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rm-saldo', 'Saldo Kas', 'J', 'saldo', 'saldo', 'summary', TRUE, TRUE, TRUE, 4, 'Saldo kas berjalan kumulatif (debit - kredit).', '{"type":"if","cond":{"type":"binaryOp","op":"=","left":{"type":"row"},"right":{"type":"literal","value":2}},"then":{"type":"binaryOp","op":"-","left":{"type":"columnRef","column":"D"},"right":{"type":"columnRef","column":"E"}},"else":{"type":"binaryOp","op":"-","left":{"type":"binaryOp","op":"+","left":{"type":"prevOutput","column":"J"},"right":{"type":"columnRef","column":"D"}},"right":{"type":"columnRef","column":"E"}}}'::jsonb, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rm-laba', 'Laba Bersih', 'K', 'laba_bersih', 'laba_bersih', 'summary', TRUE, TRUE, TRUE, 5, 'Omzet dikurangi biaya operasional dan biaya bahan.', '{"type":"binaryOp","op":"-","left":{"type":"outputRef","column":"G"},"right":{"type":"binaryOp","op":"+","left":{"type":"outputRef","column":"H"},"right":{"type":"outputRef","column":"I"}}}'::jsonb, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- accounting_periods (4 baris)
INSERT INTO "demo"."accounting_periods" ("id", "period_key", "start_date", "end_date", "status", "closed_at", "closed_by", "catatan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-per-202609', '2026-09', '2026-09-01', '2026-09-30', 'CLOSED', '2026-10-02T17:00:00.000Z', 'demo-usr-admin', 'Penutupan periode September 2026 (simulasi)', '2026-09-01T00:00:00.000Z', '2026-10-02T17:00:00.000Z'),
  ('demo-per-202610', '2026-10', '2026-10-01', '2026-10-31', 'CLOSED', '2026-11-02T17:00:00.000Z', 'demo-usr-admin', 'Penutupan periode Oktober 2026 (simulasi)', '2026-10-01T00:00:00.000Z', '2026-11-02T17:00:00.000Z'),
  ('demo-per-202611', '2026-11', '2026-11-01', '2026-11-30', 'CLOSED', '2026-12-02T17:00:00.000Z', 'demo-usr-admin', 'Penutupan periode November 2026 (simulasi)', '2026-11-01T00:00:00.000Z', '2026-12-02T17:00:00.000Z'),
  ('demo-per-202612', '2026-12', '2026-12-01', '2026-12-31', 'OPEN', NULL, NULL, 'Periode berjalan Desember 2026 (simulasi)', '2026-12-01T00:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- kategori_barang (6 baris)
INSERT INTO "demo"."kategori_barang" ("id", "nama", "butuh_spesifikasi_status", "urutan_tampilan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-cat-outdoor', 'Banner & Outdoor', 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cat-stiker', 'Stiker & Vinyl', 1, 2, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cat-kertas', 'Kertas & Offset', 1, 3, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cat-display', 'Display & Rangka', 0, 4, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cat-jasa', 'Jasa & Finishing', 0, 5, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cat-maklon', 'Maklon / Subkontrak', 0, 6, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- subkategori_barang (6 baris)
INSERT INTO "demo"."subkategori_barang" ("id", "kategori_id", "nama", "urutan_tampilan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-sub-flexi', 'demo-cat-outdoor', 'Flexi China & Korea', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-sub-albatros', 'demo-cat-outdoor', 'Albatros & Luster', 2, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-sub-vinyl', 'demo-cat-stiker', 'Vinyl Glossy/Matte', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-sub-artpaper', 'demo-cat-kertas', 'Art Paper & Art Carton', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-sub-rollup', 'demo-cat-display', 'Stand & Roll-Up', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-sub-fin', 'demo-cat-jasa', 'Laminasi & Potong', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- satuan_barang (6 baris)
INSERT INTO "demo"."satuan_barang" ("id", "nama", "urutan_tampilan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-sat-m2', 'm²', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-sat-pcs', 'pcs', 2, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-sat-lbr', 'lembar', 3, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-sat-set', 'set', 4, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-sat-jam', 'jam', 5, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-sat-box', 'box', 6, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- spesifikasi_cepat_barang (4 baris)
INSERT INTO "demo"."spesifikasi_cepat_barang" ("id", "kategori_id", "tipe_spesifikasi", "nilai_spesifikasi", "urutan_tampilan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-spec-1', 'demo-cat-outdoor', 'gramasi', '280 gsm', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-spec-2', 'demo-cat-outdoor', 'gramasi', '340 gsm', 2, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-spec-3', 'demo-cat-kertas', 'gramasi', '150 gsm', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-spec-4', 'demo-cat-kertas', 'gramasi', '260 gsm', 2, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- opsi_finishing (6 baris)
INSERT INTO "demo"."opsi_finishing" ("id", "nama", "urutan_tampilan", "aktif_status", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-fin-1', 'Mata Ayam (4 Sudut)', 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fin-2', 'Lipat Keliling + Lem', 2, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fin-3', 'Laminasi Doff', 3, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fin-4', 'Laminasi Glossy', 4, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fin-5', 'Kiss Cut / Die Cut', 5, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-fin-6', 'Pasang Selongsong', 6, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- pelanggan (13 baris)
INSERT INTO "demo"."pelanggan" ("id", "tipe_pelanggan", "nama", "nama_perusahaan", "email", "telepon", "alamat", "member_status", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-cust-umum', 'UMUM', 'Pelanggan Umum', NULL, NULL, NULL, NULL, 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-3', 'PERUSAHAAN', 'Kopi Senja Bersama', 'PT Kopi Senja Bersama', 'brand@kopisenja.example', '0812-0001-1003', 'Jl. Contoh Riau No. 21, Bandung', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-4', 'PERORANGAN', 'Andi Wijaya', NULL, 'andi.wijaya@example.com', '0813-0001-1004', 'Jl. Contoh Buahbatu No. 7, Bandung', 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-6', 'PERUSAHAAN', 'EO Gemilang Acara', 'CV Gemilang Acara', 'produksi@gemilangacara.example', '0812-0001-1006', 'Jl. Contoh Pasteur No. 19, Bandung', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-7', 'PERORANGAN', 'Rina Lestari', NULL, 'rina.lestari@example.com', '0813-0001-1007', 'Jl. Contoh Antapani No. 3, Bandung', 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-9', 'PERUSAHAAN', 'Toko Roti Harmoni', 'CV Harmoni Bakery', 'promo@harmonibakery.example', '0812-0001-1009', 'Jl. Contoh Braga No. 33, Bandung', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-11', 'PERORANGAN', 'Bima Saputra', NULL, 'bima.saputra@example.com', '0813-0001-1011', 'Jl. Contoh Cimahi No. 25, Cimahi', 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-12', 'PERUSAHAAN', 'Studio Arsitek Ruang', 'PT Ruang Desain Simulasi', 'admin@ruangdesain.example', '0812-0001-1012', 'Jl. Contoh Ciumbuleuit No. 40, Bandung', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');
INSERT INTO "demo"."pelanggan" ("id", "tipe_pelanggan", "nama", "nama_perusahaan", "npwp", "alamat_npwp", "nama_di_npwp", "email", "telepon", "alamat", "member_status", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-cust-1', 'PERUSAHAAN', 'CV Nusantara Kreatif', 'CV Nusantara Kreatif', '01.111.222.3-444.000', 'Jl. Contoh Asia Afrika No. 12, Bandung', 'CV Nusantara Kreatif', 'order@nusantarakreatif.example', '0812-0001-1001', 'Jl. Contoh Asia Afrika No. 12, Bandung', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-2', 'PERUSAHAAN', 'PT Sentosa Properti', 'PT Sentosa Properti', '02.222.333.4-555.000', 'Jl. Contoh Dago No. 88, Bandung', 'PT Sentosa Properti', 'marketing@sentosaproperti.example', '0812-0001-1002', 'Jl. Contoh Dago No. 88, Bandung', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-5', 'PERUSAHAAN', 'Klinik Sehat Prima', 'Klinik Sehat Prima', '03.333.444.5-666.000', 'Jl. Contoh Setiabudi No. 50, Bandung', 'Klinik Sehat Prima', 'humas@sehatprima.example', '0812-0001-1005', 'Jl. Contoh Setiabudi No. 50, Bandung', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-8', 'PERUSAHAAN', 'Universitas Harapan Demo', 'Yayasan Harapan Demo', '04.444.555.6-777.000', 'Jl. Contoh Sukajadi No. 100, Bandung', 'Yayasan Harapan Demo', 'pengadaan@harapandemo.example', '022-0002-1008', 'Jl. Contoh Sukajadi No. 100, Bandung', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-cust-10', 'PERUSAHAAN', 'Hotel Puncak Indah', 'PT Puncak Indah Hospitality', '07.777.888.9-111.000', 'Jl. Contoh Lembang No. 18, Bandung', 'PT Puncak Indah Hospitality', 'purchasing@puncakindah.example', '022-0002-1010', 'Jl. Contoh Lembang No. 18, Bandung', 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- vendor (5 baris)
INSERT INTO "demo"."vendor" ("id", "nama_perusahaan", "email", "telepon", "alamat", "kontak_person", "ketentuan_bayar", "aktif_status", "npwp", "alamat_npwp", "nama_di_npwp", "tipe_vendor", "catatan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-ven-1', 'PT Sinar Media Bahan', 'sales@sinarmedia.example', '022-0003-2001', 'Jl. Contoh Industri No. 10, Cimahi', 'Hendra Gunawan', 'NET30', 1, '05.555.666.7-888.000', 'Jl. Contoh Industri No. 10, Cimahi', 'PT Sinar Media Bahan', 'SUPPLIER', 'Pemasok utama flexi & vinyl (simulasi)', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-ven-2', 'CV Kertas Mandiri Jaya', 'info@kertasmandiri.example', '022-0003-2002', 'Jl. Contoh Soekarno Hatta No. 77, Bandung', 'Dewi Purnama', 'NET30', 1, '06.666.777.8-999.000', 'Jl. Contoh Soekarno Hatta No. 77, Bandung', 'CV Kertas Mandiri Jaya', 'SUPPLIER', 'Pemasok kertas offset & digital (simulasi)', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');
INSERT INTO "demo"."vendor" ("id", "nama_perusahaan", "email", "telepon", "alamat", "kontak_person", "ketentuan_bayar", "aktif_status", "tipe_vendor", "catatan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-ven-3', 'Toko Display Perkasa', 'order@displayperkasa.example', '022-0003-2003', 'Jl. Contoh Kopo No. 15, Bandung', 'Teguh Hidayat', 'CASH', 1, 'SUPPLIER', 'Pemasok X-Banner, Roll-Up, tripod', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-ven-4', 'Bengkel Neon & Akrilik Mitra', 'cs@neonmitra.example', '022-0003-2004', 'Jl. Contoh Ciroyom No. 9, Bandung', 'Fajar Nugroho', 'NET30', 1, 'SUBKONTRAKTOR', 'Mitra maklon huruf timbul & neon box', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-ven-5', 'CV Tinta & Sparepart Cetak', 'order@tintacetak.example', '022-0003-2005', 'Jl. Contoh BKR No. 64, Bandung', 'Lestari Handayani', 'CASH', 1, 'SUPPLIER', 'Pemasok tinta ecosolvent & pembersih', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- barang (12 baris)
INSERT INTO "demo"."barang" ("id", "nama", "deskripsi", "kategori_id", "subkategori_id", "satuan_dasar", "spesifikasi", "jumlah_stok", "average_cost_per_base_unit", "level_stok_minimum", "lacak_inventori_status", "butuh_dimensi_status", "roll_inventory_status", "muncul_di_pos_status", "frekuensi_terjual", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-brg-flexi280', 'Flexi China 280 gsm', 'Banner outdoor ekonomis (roll)', 'demo-cat-outdoor', 'demo-sub-flexi', 'm²', '280 gsm matte', 588.4, 11061, 40, 1, 1, 1, 1, 18, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-flexi340', 'Flexi Korea 340 gsm', 'Banner outdoor tebal premium (roll)', 'demo-cat-outdoor', 'demo-sub-flexi', 'm²', '340 gsm doff', 129, 17560, 30, 1, 1, 1, 1, 18, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-vinyl', 'Stiker Vinyl Ritrama', 'Vinyl glossy indoor/outdoor (roll)', 'demo-cat-stiker', 'demo-sub-vinyl', 'm²', 'Vinyl 100 micron', 108.8, 28000, 25, 1, 1, 1, 1, 18, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-albatros', 'Albatros Indoor', 'Bahan poster & roll-up halus', 'demo-cat-outdoor', 'demo-sub-albatros', 'm²', 'Albatros 180 micron', 28, 22800, 20, 1, 1, 1, 1, 18, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-artpaper', 'Art Paper 150 gsm A3+', 'Kertas brosur/flyer glossy', 'demo-cat-kertas', 'demo-sub-artpaper', 'lembar', '32.5 x 48.5 cm', 870, 1800, 200, 1, 0, 0, 1, 18, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-kartunama', 'Kartu Nama Art Carton 260', 'Paket 1 box isi 100 lembar', 'demo-cat-kertas', 'demo-sub-artpaper', 'box', '260 gsm 1 sisi', 81, 14301, 15, 1, 0, 0, 1, 18, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-standrollup', 'Rangka Roll-Up 60x160 cm', 'Stand aluminium + tas', 'demo-cat-display', 'demo-sub-rollup', 'pcs', 'Aluminium 60x160', 30, 115000, 5, 1, 0, 0, 1, 6, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-xbanner', 'Rangka X-Banner 60x160 cm', 'Stand fiber ringan + sarung', 'demo-cat-display', 'demo-sub-rollup', 'pcs', 'Fiber 60x160', 53, 28112, 10, 1, 0, 0, 1, 18, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-tinta', 'Tinta Ecosolvent CMYK 1L', 'Tinta produksi mesin outdoor', 'demo-cat-jasa', 'demo-sub-fin', 'pcs', 'Botol 1 liter', 14, 165000, 4, 1, 0, 0, 0, 6, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-paketrollup', 'Paket Roll-Up 60x160 Komplit', 'Barang rakitan: stand + cetak albatros 0.6x1.6 m', 'demo-cat-display', 'demo-sub-rollup', 'set', 'Stand + Cetak Albatros', 0, 136120, 0, 0, 0, 0, 1, 18, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-desain', 'Jasa Desain Grafis', 'Layanan desain layout siap cetak', 'demo-cat-jasa', 'demo-sub-fin', 'jam', 'Revisi maks 2x', 0, 0, 0, 0, 0, 0, 1, 6, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-brg-maklon', 'Maklon / Subkontrak (Placeholder)', 'Item penampung pesanan subkontrak vendor', 'demo-cat-maklon', NULL, 'pcs', 'Non-stok', 0, 0, 0, 0, 0, 0, 0, 6, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- harga_barang_satuan (12 baris)
INSERT INTO "demo"."harga_barang_satuan" ("id", "barang_id", "nama_satuan", "nama_produk_jual", "faktor_konversi", "harga_beli", "harga_jual", "harga_member", "default_status", "populer_status", "urutan_tampilan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-hbs-1', 'demo-brg-flexi280', 'm²', 'Banner Flexi 280', 1, 11000, 25000, 22000, 1, 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-2', 'demo-brg-flexi340', 'm²', 'Banner Flexi Korea 340', 1, 17500, 38000, 34000, 1, 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-3', 'demo-brg-vinyl', 'm²', 'Stiker Vinyl Meteran', 1, 28000, 65000, 58000, 1, 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-4', 'demo-brg-albatros', 'm²', 'Poster Albatros', 1, 22000, 55000, 50000, 1, 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-5', 'demo-brg-artpaper', 'lembar', 'Cetak Brosur A3+', 1, 1800, 4500, 4000, 1, 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-6', 'demo-brg-kartunama', 'box', 'Kartu Nama (100 lbr)', 1, 14000, 35000, 30000, 1, 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-7', 'demo-brg-standrollup', 'pcs', 'Stand Roll-Up 60x160', 1, 115000, 185000, 170000, 1, 0, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-8', 'demo-brg-xbanner', 'pcs', 'X-Banner 60x160', 1, 28000, 55000, 48000, 1, 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-9', 'demo-brg-tinta', 'pcs', 'Tinta 1L', 1, 165000, 0, 0, 1, 0, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-10', 'demo-brg-paketrollup', 'set', 'Paket Roll-Up 60x160', 1, 136120, 265000, 245000, 1, 1, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-11', 'demo-brg-desain', 'jam', 'Jasa Desain', 1, 0, 75000, 65000, 1, 0, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-hbs-12', 'demo-brg-maklon', 'pcs', 'Maklon', 1, 0, 0, 0, 1, 0, 1, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- barang_komponen (2 baris)
INSERT INTO "demo"."barang_komponen" ("id", "parent_barang_id", "komponen_id", "qty", "jumlah_roll", "panjang", "lebar", "satuan", "catatan", "unit_price_id", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-bom-1', 'demo-brg-paketrollup', 'demo-brg-standrollup', 1, 1, NULL, NULL, 'pcs', 'Rangka utama', 'demo-hbs-10', 'demo-usr-admin', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-bom-2', 'demo-brg-paketrollup', 'demo-brg-albatros', 0.96, 1, 1.6, 0.6, 'm²', 'Visual 0.6m x 1.6m', 'demo-hbs-10', 'demo-usr-admin', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- katalog_maklon (3 baris)
INSERT INTO "demo"."katalog_maklon" ("id", "nama_produk", "nama_satuan", "harga_jual_default", "biaya_subkontrak_default", "vendor_subkontrak_id_default", "metode_bayar_vendor_default", "kategori", "kategori_id", "butuh_dimensi_status", "catatan_internal", "is_aktif", "populer_status", "urutan", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-mkl-1', 'Neon Box Akrilik 100x50 cm', 'pcs', 1850000, 1250000, 'demo-ven-4', 'NET30', 'Signage', 'demo-cat-maklon', 0, 'Estimasi pengerjaan 5-7 hari kerja', 1, 1, 1, 'demo-usr-admin', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-mkl-2', 'Huruf Timbul Stainless', 'cm', 18000, 11500, 'demo-ven-4', 'NET30', 'Signage', 'demo-cat-maklon', 0, 'Harga per cm tinggi huruf', 1, 1, 2, 'demo-usr-admin', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-mkl-3', 'Totem Akrilik LED 40x150 cm', 'pcs', 2600000, 1750000, 'demo-ven-4', 'CASH', 'Signage', 'demo-cat-maklon', 0, 'Sudah termasuk adaptor 12V', 1, 0, 3, 'demo-usr-admin', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- barang_roll_variants (6 baris)
INSERT INTO "demo"."barang_roll_variants" ("id", "barang_id", "lebar_m", "panjang_tersedia_m", "average_cost_per_m2", "aktif_status", "catatan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-rv-f280-22', 'demo-brg-flexi280', 2.2, 85, 11000, 1, 'Roll standar 2.2m', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rv-f280-32', 'demo-brg-flexi280', 3.2, 62, 11200, 1, 'Roll lebar baliho 3.2m', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rv-f340-22', 'demo-brg-flexi340', 2.2, 58, 17500, 1, 'Flexi Korea 2.2m', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rv-vin-107', 'demo-brg-vinyl', 1.07, 68, 28000, 1, 'Vinyl lebar 1.07m', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rv-vin-152', 'demo-brg-vinyl', 1.52, 44, 28500, 1, 'Vinyl lebar 1.52m', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rv-alb-107', 'demo-brg-albatros', 1.07, 52, 22000, 1, 'Albatros roll 1.07m', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- nsfp_pool (28 baris)
INSERT INTO "demo"."nsfp_pool" ("id", "tahun", "kode_transaksi", "nomor_seri", "status", "penjualan_id", "catatan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-nsfp-1', '2026', '01', '00000001', 'TERPAKAI', 'demo-pj-1', 'Terpakai pada DEMO-INV-20260906-001', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-2', '2026', '01', '00000002', 'TERPAKAI', 'demo-pj-2', 'Terpakai pada DEMO-INV-20260909-002', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-3', '2026', '01', '00000003', 'TERPAKAI', 'demo-pj-5', 'Terpakai pada DEMO-INV-20260918-005', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-4', '2026', '01', '00000004', 'TERPAKAI', 'demo-pj-8', 'Terpakai pada DEMO-INV-20260927-008', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-5', '2026', '01', '00000005', 'TERPAKAI', 'demo-pj-10', 'Terpakai pada DEMO-INV-20261007-002', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-6', '2026', '01', '00000006', 'TERPAKAI', 'demo-pj-14', 'Terpakai pada DEMO-INV-20261018-006', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-7', '2026', '01', '00000007', 'TERPAKAI', 'demo-pj-15', 'Terpakai pada DEMO-INV-20261020-007', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-8', '2026', '01', '00000008', 'TERPAKAI', 'demo-pj-18', 'Terpakai pada DEMO-INV-20261029-001', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-9', '2026', '01', '00000009', 'TERPAKAI', 'demo-pj-21', 'Terpakai pada DEMO-INV-20261108-003', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-10', '2026', '01', '00000010', 'TERPAKAI', 'demo-pj-23', 'Terpakai pada DEMO-INV-20261113-005', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-11', '2026', '01', '00000011', 'TERPAKAI', 'demo-pj-27', 'Terpakai pada DEMO-INV-20261122-009', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-12', '2026', '01', '00000012', 'TERPAKAI', 'demo-pj-28', 'Terpakai pada DEMO-INV-20261124-001', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-13', '2026', '01', '00000013', 'TERPAKAI', 'demo-pj-31', 'Terpakai pada DEMO-INV-20261201-001', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-14', '2026', '01', '00000014', 'TERPAKAI', 'demo-pj-34', 'Terpakai pada DEMO-INV-20261204-004', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-15', '2026', '01', '00000015', 'TERPAKAI', 'demo-pj-36', 'Terpakai pada DEMO-INV-20261206-006', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-16', '2026', '01', '00000016', 'TERPAKAI', 'demo-pj-40', 'Terpakai pada DEMO-INV-20261211-001', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-17', '2026', '01', '00000017', 'TERPAKAI', 'demo-pj-41', 'Terpakai pada DEMO-INV-20261213-002', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-18', '2026', '01', '00000018', 'TERPAKAI', 'demo-pj-44', 'Terpakai pada DEMO-INV-20261217-005', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-19', '2026', '01', '00000019', 'TERPAKAI', 'demo-pj-47', 'Terpakai pada DEMO-INV-20261221-008', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-20', '2026', '01', '00000020', 'TERPAKAI', 'demo-pj-49', 'Terpakai pada DEMO-INV-20261223-001', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-21', '2026', '01', '00000021', 'TERPAKAI', 'demo-pj-maklon-2', 'Terpakai pada DEMO-INV-20261216-092', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-22', '2026', '01', '00000022', 'BATAL', NULL, 'Kesalahan tanggal faktur (simulasi)', '2026-12-28T09:00:00.000Z', '2026-11-22T11:00:00.000Z'),
  ('demo-nsfp-23', '2026', '01', '00000023', 'TERSEDIA', NULL, 'Stok NSFP simulasi siap pakai', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-24', '2026', '01', '00000024', 'TERSEDIA', NULL, 'Stok NSFP simulasi siap pakai', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-25', '2026', '01', '00000025', 'TERSEDIA', NULL, 'Stok NSFP simulasi siap pakai', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-26', '2026', '01', '00000026', 'TERSEDIA', NULL, 'Stok NSFP simulasi siap pakai', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-27', '2026', '01', '00000027', 'TERSEDIA', NULL, 'Stok NSFP simulasi siap pakai', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-nsfp-28', '2026', '01', '00000028', 'TERSEDIA', NULL, 'Stok NSFP simulasi siap pakai', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- purchase_orders (5 baris)
INSERT INTO "demo"."purchase_orders" ("id", "nomor_po", "vendor_id", "tanggal", "expected_date", "status", "total_jumlah", "kena_ppn", "ppn_persen", "ppn_metode", "dpp_total", "ppn_total", "catatan", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-po-1', 'DEMO-PO-202609-001', 'demo-ven-1', '2026-09-02', '2026-09-04', 'RECEIVED', 9102000, 1, 11, 'EKSKLUSIF', 8200000, 902000, 'Restok awal roll flexi & vinyl', 'demo-usr-admin', '2026-09-02T09:00:00.000Z', '2026-09-04T15:00:00.000Z'),
  ('demo-po-2', 'DEMO-PO-202610-002', 'demo-ven-2', '2026-10-03', '2026-10-06', 'RECEIVED', 4329000, 1, 11, 'EKSKLUSIF', 3900000, 429000, 'Restok kertas brosur & kartu nama', 'demo-usr-manager', '2026-10-03T09:00:00.000Z', '2026-10-05T14:00:00.000Z'),
  ('demo-po-3', 'DEMO-PO-202611-003', 'demo-ven-1', '2026-11-02', '2026-11-06', 'PARTIAL_RECEIVED', 5550000, 1, 11, 'EKSKLUSIF', 5000000, 550000, 'Pengiriman tahap 1 sudah diterima', 'demo-usr-manager', '2026-11-02T09:00:00.000Z', '2026-11-05T15:00:00.000Z'),
  ('demo-po-4', 'DEMO-PO-202612-004', 'demo-ven-2', '2026-12-20', '2026-12-30', 'SENT', 2442000, 1, 11, 'EKSKLUSIF', 2200000, 242000, 'Pesanan kertas persiapan awal tahun', 'demo-usr-manager', '2026-12-20T09:00:00.000Z', '2026-12-20T09:00:00.000Z'),
  ('demo-po-5', 'DEMO-PO-202612-005', 'demo-ven-3', '2026-12-26', '2027-01-04', 'DRAFT', 1430000, 0, 0, 'EKSKLUSIF', 1430000, 0, 'Draf restok stand display', 'demo-usr-admin', '2026-12-26T09:00:00.000Z', '2026-12-26T09:00:00.000Z');

-- purchase_order_items (9 baris)
INSERT INTO "demo"."purchase_order_items" ("id", "purchase_order_id", "barang_id", "harga_satuan_id", "jumlah", "qty_received", "nama_satuan", "faktor_konversi", "harga_satuan", "subtotal", "panjang", "lebar", "jumlah_roll", "dpp_satuan", "ppn_satuan", "dpp_total", "ppn_total", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-poi-1', 'demo-po-1', 'demo-brg-flexi280', 'demo-hbs-1', 500, 500, 'm²', 1, 11000, 5500000, 50, 2.2, 4, 11000, 1210, 5500000, 605000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-poi-2', 'demo-po-1', 'demo-brg-flexi340', 'demo-hbs-2', 154, 154, 'm²', 1, 17532, 2700000, 35, 2.2, 2, 17532, 1929, 2700000, 297000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-poi-5', 'demo-po-3', 'demo-brg-vinyl', 'demo-hbs-3', 180, 100, 'm²', 1, 27778, 5000000, 42, 1.07, 2, 27778, 3056, 5000000, 550000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');
INSERT INTO "demo"."purchase_order_items" ("id", "purchase_order_id", "barang_id", "harga_satuan_id", "jumlah", "qty_received", "nama_satuan", "faktor_konversi", "harga_satuan", "subtotal", "dpp_satuan", "ppn_satuan", "dpp_total", "ppn_total", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-poi-3', 'demo-po-2', 'demo-brg-artpaper', 'demo-hbs-5', 1500, 1500, 'lembar', 1, 1800, 2700000, 1800, 198, 2700000, 297000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-poi-4', 'demo-po-2', 'demo-brg-kartunama', 'demo-hbs-6', 85, 85, 'box', 1, 14118, 1200000, 14118, 1553, 1200000, 132000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-poi-6', 'demo-po-4', 'demo-brg-artpaper', 'demo-hbs-5', 1000, 0, 'lembar', 1, 1800, 1800000, 1800, 198, 1800000, 198000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-poi-7', 'demo-po-4', 'demo-brg-kartunama', 'demo-hbs-6', 28, 0, 'box', 1, 14286, 400000, 14286, 1571, 400000, 44000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-poi-8', 'demo-po-5', 'demo-brg-standrollup', 'demo-hbs-7', 10, 0, 'pcs', 1, 115000, 1150000, 115000, 0, 1150000, 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-poi-9', 'demo-po-5', 'demo-brg-xbanner', 'demo-hbs-8', 10, 0, 'pcs', 1, 28000, 280000, 28000, 0, 280000, 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- pembelian (13 baris)
INSERT INTO "demo"."pembelian" ("id", "nomor_pembelian", "nomor_faktur", "vendor_id", "tanggal", "periode_id", "total_jumlah", "jumlah_dibayar", "metode_pembayaran", "status_pembayaran", "tipe_pembelian", "penjualan_id_sumber", "status_transaksi", "voided_at", "voided_by", "void_reason", "kena_ppn", "ppn_persen", "ppn_metode", "dpp_total", "ppn_total", "dapat_dikreditkan", "nomor_faktur_pajak_vendor", "tanggal_faktur_pajak", "purchase_order_id", "catatan", "dibuat_oleh", "diterima_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pb-1', 'DEMO-PB-202609-001', 'FKV-DEMO-PB-202609-001', 'demo-ven-1', '2026-09-02', 'demo-per-202609', 9101920, 9101920, 'NET30', 'LUNAS', 'BARANG', NULL, 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 8199928, 901992, 1, '010.000-26.2609-001', '2026-09-02', 'demo-po-1', 'Penerimaan PO awal Flexi 280 & 340', 'demo-usr-admin', 'demo-usr-operator', '2026-09-02T08:30:00.000Z', '2026-09-02T08:30:00.000Z'),
  ('demo-pb-2', 'DEMO-PB-202609-002', 'FKV-DEMO-PB-202609-002', 'demo-ven-1', '2026-09-03', 'demo-per-202609', 6260400, 6260400, 'CASH', 'LUNAS', 'BARANG', NULL, 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 5640000, 620400, 1, '010.000-26.2609-002', '2026-09-03', NULL, 'Stok awal Vinyl & Albatros', 'demo-usr-admin', 'demo-usr-operator', '2026-09-03T08:30:00.000Z', '2026-09-03T08:30:00.000Z'),
  ('demo-pb-3', 'DEMO-PB-202609-003', 'FKV-DEMO-PB-202609-003', 'demo-ven-2', '2026-09-04', 'demo-per-202609', 3320000, 3320000, 'CASH', 'LUNAS', 'BARANG', NULL, 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 3320000, 0, 0, NULL, NULL, NULL, 'Stok awal kertas & kartu nama', 'demo-usr-admin', 'demo-usr-operator', '2026-09-04T08:30:00.000Z', '2026-09-04T08:30:00.000Z'),
  ('demo-pb-4', 'DEMO-PB-202609-004', 'FKV-DEMO-PB-202609-004', 'demo-ven-3', '2026-09-05', 'demo-per-202609', 3960001, 3960001, 'CASH', 'LUNAS', 'BARANG', NULL, 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 3960001, 0, 0, NULL, NULL, NULL, 'Stok awal display Roll-Up & X-Banner', 'demo-usr-admin', 'demo-usr-operator', '2026-09-05T08:30:00.000Z', '2026-09-05T08:30:00.000Z'),
  ('demo-pb-5', 'DEMO-PB-202609-005', 'FKV-DEMO-PB-202609-005', 'demo-ven-5', '2026-09-10', 'demo-per-202609', 1320000, 1320000, 'CASH', 'LUNAS', 'BARANG', NULL, 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 1320000, 0, 0, NULL, NULL, NULL, 'Tinta produksi CMYK 2 set', 'demo-usr-admin', 'demo-usr-operator', '2026-09-10T08:30:00.000Z', '2026-09-10T08:30:00.000Z'),
  ('demo-pb-6', 'DEMO-PB-202610-006', 'FKV-DEMO-PB-202610-006', 'demo-ven-2', '2026-10-05', 'demo-per-202610', 4329033, 4329033, 'CASH', 'LUNAS', 'BARANG', NULL, 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 3900030, 429003, 1, '010.000-26.2610-006', '2026-10-05', 'demo-po-2', 'Penerimaan PO kertas Oktober', 'demo-usr-admin', 'demo-usr-operator', '2026-10-05T08:30:00.000Z', '2026-10-05T08:30:00.000Z'),
  ('demo-pb-7', 'DEMO-PB-202611-007', 'FKV-DEMO-PB-202611-007', 'demo-ven-1', '2026-11-05', 'demo-per-202611', 3108000, 3108000, 'NET30', 'LUNAS', 'BARANG', NULL, 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 2800000, 308000, 1, '010.000-26.2611-007', '2026-11-05', 'demo-po-3', 'Pengiriman tahap 1 PO Vinyl November', 'demo-usr-admin', 'demo-usr-operator', '2026-11-05T08:30:00.000Z', '2026-11-05T08:30:00.000Z'),
  ('demo-pb-8', 'DEMO-PB-202611-008', 'FKV-DEMO-PB-202611-008', 'demo-ven-3', '2026-11-08', 'demo-per-202611', 2580012, 2580012, 'CASH', 'LUNAS', 'BARANG', NULL, 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 2580012, 0, 0, NULL, NULL, NULL, 'Restok display November', 'demo-usr-admin', 'demo-usr-operator', '2026-11-08T08:30:00.000Z', '2026-11-08T08:30:00.000Z'),
  ('demo-pb-9', 'DEMO-PB-202612-009', 'FKV-DEMO-PB-202612-009', 'demo-ven-1', '2026-12-04', 'demo-per-202612', 4884000, 1500000, 'NET30', 'SEBAGIAN', 'BARANG', NULL, 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 4400000, 484000, 1, '010.000-26.2612-009', '2026-12-04', NULL, 'Restok Flexi akhir tahun — dibayar sebagian', 'demo-usr-admin', 'demo-usr-operator', '2026-12-04T08:30:00.000Z', '2026-12-04T08:30:00.000Z'),
  ('demo-pb-10', 'DEMO-PB-202612-010', 'FKV-DEMO-PB-202612-010', 'demo-ven-5', '2026-12-12', 'demo-per-202612', 990000, 0, 'NET30', 'HUTANG', 'BARANG', NULL, 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 990000, 0, 0, NULL, NULL, NULL, 'Pembelian tinta Desember — hutang aktif', 'demo-usr-admin', 'demo-usr-operator', '2026-12-12T08:30:00.000Z', '2026-12-12T08:30:00.000Z'),
  ('demo-pb-void', 'DEMO-PB-202611-099', 'FKV-DEMO-PB-202611-099', 'demo-ven-3', '2026-11-18', 'demo-per-202611', 345000, 0, 'CASH', 'HUTANG', 'BARANG', NULL, 'VOIDED', '2026-11-18T16:00:00.000Z', 'demo-usr-admin', 'Salah input vendor pada nota duplikat (simulasi)', 0, 0, 'EKSKLUSIF', 345000, 0, 0, NULL, NULL, NULL, 'Contoh pembatalan pembelian', 'demo-usr-admin', 'demo-usr-operator', '2026-11-18T08:30:00.000Z', '2026-11-18T08:30:00.000Z'),
  ('demo-pb-maklon-1', 'MK-00001', 'FKV-MK-00001', 'demo-ven-4', '2026-10-16', 'demo-per-202610', 1250000, 1250000, 'NET30', 'LUNAS', 'MAKLON', 'demo-pj-maklon-1', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 1250000, 0, 0, NULL, NULL, NULL, 'Subkontrak Neon Box Akrilik untuk Kopi Senja', 'demo-usr-admin', 'demo-usr-operator', '2026-10-16T08:30:00.000Z', '2026-10-16T08:30:00.000Z'),
  ('demo-pb-maklon-2', 'MK-00002', 'FKV-MK-00002', 'demo-ven-4', '2026-12-16', 'demo-per-202612', 1750000, 1750000, 'CASH', 'LUNAS', 'MAKLON', 'demo-pj-maklon-2', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 1750000, 0, 0, NULL, NULL, NULL, 'Subkontrak Totem Akrilik LED untuk Hotel Puncak Indah', 'demo-usr-admin', 'demo-usr-operator', '2026-12-16T08:30:00.000Z', '2026-12-16T08:30:00.000Z');

-- item_pembelian (20 baris)
INSERT INTO "demo"."item_pembelian" ("id", "pembelian_id", "barang_id", "harga_satuan_id", "jumlah", "nama_satuan", "faktor_konversi", "harga_satuan", "subtotal", "panjang", "lebar", "jumlah_roll", "dpp_satuan", "ppn_satuan", "dpp_total", "ppn_total", "purchase_order_item_id", "dibuat_pada") VALUES
  ('demo-pb-1-it-1', 'demo-pb-1', 'demo-brg-flexi280', 'demo-hbs-1', 500, 'm²', 1, 11000, 5500000, 50, 2.2, 4, 11000, 1210, 5500000, 605000, 'demo-poi-1', '2026-09-02T08:30:00.000Z'),
  ('demo-pb-1-it-2', 'demo-pb-1', 'demo-brg-flexi340', 'demo-hbs-2', 154, 'm²', 1, 17532, 2699928, 35, 2.2, 2, 17532, 1929, 2699928, 296992, 'demo-poi-2', '2026-09-02T08:30:00.000Z'),
  ('demo-pb-2-it-1', 'demo-pb-2', 'demo-brg-vinyl', 'demo-hbs-3', 120, 'm²', 1, 28000, 3360000, 42, 1.07, 2, 28000, 3080, 3360000, 369600, NULL, '2026-09-03T08:30:00.000Z'),
  ('demo-pb-2-it-2', 'demo-pb-2', 'demo-brg-albatros', 'demo-hbs-4', 100, 'm²', 1, 22800, 2280000, 46, 1.07, 2, 22800, 2508, 2280000, 250800, NULL, '2026-09-03T08:30:00.000Z'),
  ('demo-pb-7-it-1', 'demo-pb-7', 'demo-brg-vinyl', 'demo-hbs-3', 100, 'm²', 1, 28000, 2800000, 46, 1.52, 2, 28000, 3080, 2800000, 308000, 'demo-poi-5', '2026-11-05T08:30:00.000Z'),
  ('demo-pb-9-it-1', 'demo-pb-9', 'demo-brg-flexi280', 'demo-hbs-1', 220, 'm²', 1, 11200, 2464000, 68.75, 3.2, 1, 11200, 1232, 2464000, 271040, NULL, '2026-12-04T08:30:00.000Z'),
  ('demo-pb-9-it-2', 'demo-pb-9', 'demo-brg-flexi340', 'demo-hbs-2', 110, 'm²', 1, 17600, 1936000, 50, 2.2, 1, 17600, 1936, 1936000, 212960, NULL, '2026-12-04T08:30:00.000Z');
INSERT INTO "demo"."item_pembelian" ("id", "pembelian_id", "barang_id", "harga_satuan_id", "jumlah", "nama_satuan", "faktor_konversi", "harga_satuan", "subtotal", "panjang", "lebar", "dpp_satuan", "ppn_satuan", "dpp_total", "ppn_total", "purchase_order_item_id", "dibuat_pada") VALUES
  ('demo-pb-3-it-1', 'demo-pb-3', 'demo-brg-artpaper', 'demo-hbs-5', 1200, 'lembar', 1, 1800, 2160000, NULL, NULL, 1800, 0, 2160000, 0, NULL, '2026-09-04T08:30:00.000Z'),
  ('demo-pb-3-it-2', 'demo-pb-3', 'demo-brg-kartunama', 'demo-hbs-6', 80, 'box', 1, 14500, 1160000, NULL, NULL, 14500, 0, 1160000, 0, NULL, '2026-09-04T08:30:00.000Z'),
  ('demo-pb-4-it-1', 'demo-pb-4', 'demo-brg-standrollup', 'demo-hbs-7', 24, 'pcs', 1, 115000, 2760000, NULL, NULL, 115000, 0, 2760000, 0, NULL, '2026-09-05T08:30:00.000Z'),
  ('demo-pb-4-it-2', 'demo-pb-4', 'demo-brg-xbanner', 'demo-hbs-8', 43, 'pcs', 1, 27907, 1200001, NULL, NULL, 27907, 0, 1200001, 0, NULL, '2026-09-05T08:30:00.000Z'),
  ('demo-pb-5-it-1', 'demo-pb-5', 'demo-brg-tinta', 'demo-hbs-9', 8, 'pcs', 1, 165000, 1320000, NULL, NULL, 165000, 0, 1320000, 0, NULL, '2026-09-10T08:30:00.000Z'),
  ('demo-pb-6-it-1', 'demo-pb-6', 'demo-brg-artpaper', 'demo-hbs-5', 1500, 'lembar', 1, 1800, 2700000, NULL, NULL, 1800, 198, 2700000, 297000, 'demo-poi-3', '2026-10-05T08:30:00.000Z'),
  ('demo-pb-6-it-2', 'demo-pb-6', 'demo-brg-kartunama', 'demo-hbs-6', 85, 'box', 1, 14118, 1200030, NULL, NULL, 14118, 1553, 1200030, 132003, 'demo-poi-4', '2026-10-05T08:30:00.000Z'),
  ('demo-pb-8-it-1', 'demo-pb-8', 'demo-brg-standrollup', 'demo-hbs-7', 16, 'pcs', 1, 115000, 1840000, NULL, NULL, 115000, 0, 1840000, 0, NULL, '2026-11-08T08:30:00.000Z'),
  ('demo-pb-8-it-2', 'demo-pb-8', 'demo-brg-xbanner', 'demo-hbs-8', 26, 'pcs', 1, 28462, 740012, NULL, NULL, 28462, 0, 740012, 0, NULL, '2026-11-08T08:30:00.000Z'),
  ('demo-pb-10-it-1', 'demo-pb-10', 'demo-brg-tinta', 'demo-hbs-9', 6, 'pcs', 1, 165000, 990000, NULL, NULL, 165000, 0, 990000, 0, NULL, '2026-12-12T08:30:00.000Z'),
  ('demo-pb-void-it-1', 'demo-pb-void', 'demo-brg-standrollup', 'demo-hbs-7', 3, 'pcs', 1, 115000, 345000, NULL, NULL, 115000, 0, 345000, 0, NULL, '2026-11-18T08:30:00.000Z'),
  ('demo-pb-maklon-1-it-1', 'demo-pb-maklon-1', 'demo-brg-maklon', 'demo-hbs-12', 1, 'pcs', 1, 1250000, 1250000, NULL, NULL, 1250000, 0, 1250000, 0, NULL, '2026-10-16T08:30:00.000Z'),
  ('demo-pb-maklon-2-it-1', 'demo-pb-maklon-2', 'demo-brg-maklon', 'demo-hbs-12', 1, 'pcs', 1, 1750000, 1750000, NULL, NULL, 1750000, 0, 1750000, 0, NULL, '2026-12-16T08:30:00.000Z');

-- hutang_pembelian (5 baris)
INSERT INTO "demo"."hutang_pembelian" ("id", "id_pembelian", "jumlah_hutang", "jumlah_terbayar", "sisa_hutang", "jatuh_tempo", "status", "catatan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-htg-demo-pb-1', 'demo-pb-1', 9101920, 9101920, 0, '2027-01-18', 'LUNAS', 'Hutang DEMO-PB-202609-001', '2026-09-02T08:30:00.000Z', '2026-09-02T08:30:00.000Z'),
  ('demo-htg-demo-pb-7', 'demo-pb-7', 3108000, 3108000, 0, '2027-01-18', 'LUNAS', 'Hutang DEMO-PB-202611-007', '2026-11-05T08:30:00.000Z', '2026-11-05T08:30:00.000Z'),
  ('demo-htg-demo-pb-9', 'demo-pb-9', 4884000, 1500000, 3384000, '2027-01-18', 'AKTIF', 'Hutang DEMO-PB-202612-009', '2026-12-04T08:30:00.000Z', '2026-12-04T08:30:00.000Z'),
  ('demo-htg-demo-pb-10', 'demo-pb-10', 990000, 0, 990000, '2027-01-18', 'AKTIF', 'Hutang DEMO-PB-202612-010', '2026-12-12T08:30:00.000Z', '2026-12-12T08:30:00.000Z'),
  ('demo-htg-demo-pb-maklon-1', 'demo-pb-maklon-1', 1250000, 1250000, 0, '2027-01-18', 'LUNAS', 'Hutang MK-00001', '2026-10-16T08:30:00.000Z', '2026-10-16T08:30:00.000Z');

-- pelunasan_hutang (4 baris)
INSERT INTO "demo"."pelunasan_hutang" ("id", "id_hutang", "tanggal_bayar", "jumlah_bayar", "metode_pembayaran", "referensi", "catatan", "dibuat_oleh", "dibuat_pada") VALUES
  ('demo-phtg-demo-pb-1', 'demo-htg-demo-pb-1', '2026-09-18', 9101920, 'TRANSFER', 'TRF-DEMO-PB-202609-001', 'Pelunasan penuh DEMO-PB-202609-001', 'demo-usr-admin', '2026-09-18T11:00:00.000Z'),
  ('demo-phtg-demo-pb-7', 'demo-htg-demo-pb-7', '2026-11-25', 3108000, 'TRANSFER', 'TRF-DEMO-PB-202611-007', 'Pelunasan penuh DEMO-PB-202611-007', 'demo-usr-admin', '2026-11-25T11:00:00.000Z'),
  ('demo-phtg-demo-pb-9', 'demo-htg-demo-pb-9', '2026-12-15', 1500000, 'TRANSFER', 'TRF-DEMO-PB-202612-009', 'Cicilan hutang DEMO-PB-202612-009', 'demo-usr-admin', '2026-12-15T11:00:00.000Z'),
  ('demo-phtg-demo-pb-maklon-1', 'demo-htg-demo-pb-maklon-1', '2026-10-28', 1250000, 'TRANSFER', 'TRF-MK-00001', 'Pelunasan penuh MK-00001', 'demo-usr-admin', '2026-10-28T11:00:00.000Z');

-- penawaran (5 baris)
INSERT INTO "demo"."penawaran" ("id", "nomor_penawaran", "pelanggan_id", "pelanggan_nama_snapshot", "pelanggan_kota", "tanggal", "berlaku_sampai", "status", "total_jumlah", "kena_ppn", "ppn_persen", "ppn_metode", "dpp_total", "ppn_total", "catatan", "converted_penjualan_id", "converted_at", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pnw-1', 'DEMO-QT-202609-001', 'demo-cust-2', 'PT Sentosa Properti', 'Bandung', '2026-09-12', '2026-09-26', 'CONVERTED', 2442000, 1, 11, 'EKSKLUSIF', 2200000, 242000, 'Sudah dikonversi ke faktur', 'demo-pj-3', '2026-09-15T10:00:00.000Z', 'demo-usr-kasir', '2026-09-12T09:00:00.000Z', '2026-09-15T10:00:00.000Z');
INSERT INTO "demo"."penawaran" ("id", "nomor_penawaran", "pelanggan_id", "pelanggan_nama_snapshot", "pelanggan_kota", "tanggal", "berlaku_sampai", "status", "total_jumlah", "kena_ppn", "ppn_persen", "ppn_metode", "dpp_total", "ppn_total", "catatan", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pnw-2', 'DEMO-QT-202610-002', 'demo-cust-5', 'Klinik Sehat Prima', 'Bandung', '2026-10-10', '2026-10-24', 'EXPIRED', 1332000, 1, 11, 'EKSKLUSIF', 1200000, 132000, 'Lewat masa berlaku penawaran', 'demo-usr-kasir', '2026-10-10T09:00:00.000Z', '2026-10-25T09:00:00.000Z'),
  ('demo-pnw-3', 'DEMO-QT-202611-003', 'demo-cust-10', 'Hotel Puncak Indah', 'Bandung', '2026-11-21', '2026-12-05', 'ACCEPTED', 2886000, 1, 11, 'EKSKLUSIF', 2600000, 286000, 'Disetujui klien, tunggu DP', 'demo-usr-kasir', '2026-11-21T09:00:00.000Z', '2026-11-26T09:00:00.000Z'),
  ('demo-pnw-4', 'DEMO-QT-202612-004', 'demo-cust-8', 'Universitas Harapan Demo', 'Bandung', '2026-12-18', '2027-01-05', 'SENT', 2442000, 1, 11, 'EKSKLUSIF', 2200000, 242000, 'Penawaran event wisuda awal tahun', 'demo-usr-kasir', '2026-12-18T09:00:00.000Z', '2026-12-18T09:00:00.000Z'),
  ('demo-pnw-5', 'DEMO-QT-202612-005', 'demo-cust-12', 'Studio Arsitek Ruang', 'Bandung', '2026-12-26', '2027-01-10', 'DRAFT', 1470000, 0, 0, 'EKSKLUSIF', 1470000, 0, 'Draf paket branding pameran', 'demo-usr-kasir', '2026-12-26T09:00:00.000Z', '2026-12-26T09:00:00.000Z');

-- item_penawaran (5 baris)
INSERT INTO "demo"."item_penawaran" ("id", "penawaran_id", "barang_id", "harga_satuan_id", "jumlah", "nama_satuan", "faktor_konversi", "harga_satuan", "subtotal", "panjang", "lebar", "tipe_item", "dpp_satuan", "ppn_satuan", "dpp_total", "ppn_total", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pnwi-1', 'demo-pnw-1', 'demo-brg-flexi280', 'demo-hbs-1', 100, 'm²', 1, 22000, 2200000, 10, 2, 'BARANG', 22000, 2420, 2200000, 242000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-pnwi-4', 'demo-pnw-4', 'demo-brg-flexi280', 'demo-hbs-1', 100, 'm²', 1, 22000, 2200000, 10, 2, 'BARANG', 22000, 2420, 2200000, 242000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');
INSERT INTO "demo"."item_penawaran" ("id", "penawaran_id", "barang_id", "harga_satuan_id", "jumlah", "nama_satuan", "faktor_konversi", "harga_satuan", "subtotal", "tipe_item", "dpp_satuan", "ppn_satuan", "dpp_total", "ppn_total", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pnwi-2', 'demo-pnw-2', 'demo-brg-artpaper', 'demo-hbs-5', 300, 'lembar', 1, 4000, 1200000, 'BARANG', 4000, 440, 1200000, 132000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-pnwi-5', 'demo-pnw-5', 'demo-brg-paketrollup', 'demo-hbs-10', 6, 'set', 1, 245000, 1470000, 'BARANG', 245000, 0, 1470000, 0, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');
INSERT INTO "demo"."item_penawaran" ("id", "penawaran_id", "barang_id", "harga_satuan_id", "jumlah", "nama_satuan", "faktor_konversi", "harga_satuan", "subtotal", "tipe_item", "vendor_subkontrak_id", "biaya_subkontrak", "metode_bayar_vendor", "deskripsi_pekerjaan", "dpp_satuan", "ppn_satuan", "dpp_total", "ppn_total", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pnwi-3', 'demo-pnw-3', 'demo-brg-maklon', 'demo-hbs-12', 1, 'pcs', 1, 2600000, 2600000, 'MAKLON', 'demo-ven-4', 1750000, 'CASH', 'Totem Akrilik LED lobby hotel', 2600000, 286000, 2600000, 286000, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- keranjang_tersimpan (2 baris)
INSERT INTO "demo"."keranjang_tersimpan" ("id", "label", "pelanggan_id", "pelanggan_nama_snapshot", "pelanggan_kota", "prioritas", "status", "ppn_snapshot", "cart_snapshot", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-krj-1', 'Kopi Senja — Spanduk Cabang Baru', 'demo-cust-3', 'Kopi Senja Bersama', 'Bandung', 'KILAT', 'AKTIF', '{"kena_ppn":false,"ppn_persen":11,"ppn_metode":"EKSKLUSIF"}'::jsonb, '[{"barang_id":"demo-brg-flexi340","nama":"Banner Flexi Korea 340","qty":12,"harga":34000,"subtotal":408000}]'::jsonb, 'demo-usr-kasir', '2026-12-28T08:15:00.000Z', '2026-12-28T08:15:00.000Z'),
  ('demo-krj-2', 'Toko Roti Harmoni — Stiker Kemasan', 'demo-cust-9', 'Toko Roti Harmoni', 'Bandung', 'NORMAL', 'AKTIF', '{"kena_ppn":false,"ppn_persen":11,"ppn_metode":"EKSKLUSIF"}'::jsonb, '[{"barang_id":"demo-brg-vinyl","nama":"Stiker Vinyl Meteran","qty":8,"harga":58000,"subtotal":464000}]'::jsonb, 'demo-usr-kasir', '2026-12-28T08:40:00.000Z', '2026-12-28T08:40:00.000Z');

-- penjualan (56 baris)
INSERT INTO "demo"."penjualan" ("id", "nomor_faktur", "pelanggan_id", "pelanggan_nama_snapshot", "pelanggan_kota", "total_jumlah", "biaya_tambahan_total", "jumlah_dibayar", "jumlah_kembalian", "metode_pembayaran", "kasir_id", "catatan", "status_transaksi", "voided_at", "voided_by", "void_reason", "kena_ppn", "ppn_persen", "ppn_metode", "dpp_total", "ppn_total", "nsfp_kode_transaksi", "nsfp_tahun", "nsfp_nomor_seri", "tanggal_faktur_pajak", "pelanggan_npwp_snapshot", "pelanggan_alamat_npwp_snapshot", "pelanggan_nama_npwp_snapshot", "periode_id", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pj-1', 'DEMO-INV-20260906-001', 'demo-cust-1', 'CV Nusantara Kreatif', 'Bandung', 638250, 0, 638250, 0, 'TRANSFER', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 575000, 63250, '01', '2026', '00000001', '2026-09-06', '01.111.222.3-444.000', 'Jl. Contoh Asia Afrika No. 12, Bandung', 'CV Nusantara Kreatif', 'demo-per-202609', '2026-09-06T10:30:00.000Z', '2026-09-06T10:30:00.000Z'),
  ('demo-pj-2', 'DEMO-INV-20260909-002', 'demo-cust-2', 'PT Sentosa Properti', 'Bandung', 811410, 35000, 811410, 0, 'QRIS', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 731000, 80410, '01', '2026', '00000002', '2026-09-09', '02.222.333.4-555.000', 'Jl. Contoh Dago No. 88, Bandung', 'PT Sentosa Properti', 'demo-per-202609', '2026-09-09T10:30:00.000Z', '2026-09-09T10:30:00.000Z'),
  ('demo-pj-3', 'DEMO-INV-20260912-003', 'demo-cust-3', 'Kopi Senja Bersama', 'Bandung', 1120000, 0, 1120000, 0, 'DEBIT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 1120000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202609', '2026-09-12T10:30:00.000Z', '2026-09-12T10:30:00.000Z'),
  ('demo-pj-4', 'DEMO-INV-20260915-004', 'demo-cust-4', 'Andi Wijaya', 'Bandung', 625000, 0, 625000, 0, 'CASH', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 625000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202609', '2026-09-15T10:30:00.000Z', '2026-09-15T10:30:00.000Z'),
  ('demo-pj-5', 'DEMO-INV-20260918-005', 'demo-cust-5', 'Klinik Sehat Prima', 'Bandung', 438450, 0, 438450, 0, 'NET30', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 395000, 43450, '01', '2026', '00000003', '2026-09-18', '03.333.444.5-666.000', 'Jl. Contoh Setiabudi No. 50, Bandung', 'Klinik Sehat Prima', 'demo-per-202609', '2026-09-18T10:30:00.000Z', '2026-09-18T10:30:00.000Z'),
  ('demo-pj-6', 'DEMO-INV-20260921-006', 'demo-cust-6', 'EO Gemilang Acara', 'Bandung', 536000, 0, 536000, 0, 'QRIS', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 536000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202609', '2026-09-21T10:30:00.000Z', '2026-09-21T10:30:00.000Z'),
  ('demo-pj-7', 'DEMO-INV-20260924-007', 'demo-cust-7', 'Rina Lestari', 'Bandung', 645000, 0, 258000, 0, 'DOWN_PAYMENT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 645000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202609', '2026-09-24T10:30:00.000Z', '2026-09-24T10:30:00.000Z'),
  ('demo-pj-8', 'DEMO-INV-20260927-008', 'demo-cust-8', 'Universitas Harapan Demo', 'Bandung', 811410, 35000, 811410, 0, 'CASH', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 731000, 80410, '01', '2026', '00000004', '2026-09-27', '04.444.555.6-777.000', 'Jl. Contoh Sukajadi No. 100, Bandung', 'Yayasan Harapan Demo', 'demo-per-202609', '2026-09-27T10:30:00.000Z', '2026-09-27T10:30:00.000Z'),
  ('demo-pj-9', 'DEMO-INV-20261004-001', 'demo-cust-9', 'Toko Roti Harmoni', 'Bandung', 720000, 0, 720000, 0, 'TRANSFER', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 720000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202610', '2026-10-04T10:30:00.000Z', '2026-10-04T10:30:00.000Z'),
  ('demo-pj-10', 'DEMO-INV-20261007-002', 'demo-cust-10', 'Hotel Puncak Indah', 'Bandung', 632700, 0, 632700, 0, 'NET30', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 570000, 62700, '01', '2026', '00000005', '2026-10-07', '07.777.888.9-111.000', 'Jl. Contoh Lembang No. 18, Bandung', 'PT Puncak Indah Hospitality', 'demo-per-202610', '2026-10-07T10:30:00.000Z', '2026-10-07T10:30:00.000Z'),
  ('demo-pj-11', 'DEMO-INV-20261009-003', 'demo-cust-11', 'Bima Saputra', 'Bandung', 440000, 0, 440000, 0, 'DEBIT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 440000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202610', '2026-10-09T10:30:00.000Z', '2026-10-09T10:30:00.000Z'),
  ('demo-pj-12', 'DEMO-INV-20261012-004', 'demo-cust-12', 'Studio Arsitek Ruang', 'Bandung', 360000, 0, 360000, 0, 'CASH', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 360000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202610', '2026-10-12T10:30:00.000Z', '2026-10-12T10:30:00.000Z'),
  ('demo-pj-13', 'DEMO-INV-20261015-005', 'demo-cust-umum', 'Pelanggan Umum', 'Bandung', 645000, 0, 645000, 0, 'TRANSFER', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 645000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202610', '2026-10-15T10:30:00.000Z', '2026-10-15T10:30:00.000Z'),
  ('demo-pj-14', 'DEMO-INV-20261018-006', 'demo-cust-1', 'CV Nusantara Kreatif', 'Bandung', 811410, 35000, 324564, 0, 'DOWN_PAYMENT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 731000, 80410, '01', '2026', '00000006', '2026-10-18', '01.111.222.3-444.000', 'Jl. Contoh Asia Afrika No. 12, Bandung', 'CV Nusantara Kreatif', 'demo-per-202610', '2026-10-18T10:30:00.000Z', '2026-10-18T10:30:00.000Z'),
  ('demo-pj-15', 'DEMO-INV-20261020-007', 'demo-cust-2', 'PT Sentosa Properti', 'Bandung', 1243200, 0, 1243200, 0, 'NET30', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 1120000, 123200, '01', '2026', '00000007', '2026-10-20', '02.222.333.4-555.000', 'Jl. Contoh Dago No. 88, Bandung', 'PT Sentosa Properti', 'demo-per-202610', '2026-10-20T10:30:00.000Z', '2026-10-20T10:30:00.000Z'),
  ('demo-pj-16', 'DEMO-INV-20261023-008', 'demo-cust-3', 'Kopi Senja Bersama', 'Bandung', 570000, 0, 570000, 0, 'CASH', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 570000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202610', '2026-10-23T10:30:00.000Z', '2026-10-23T10:30:00.000Z'),
  ('demo-pj-17', 'DEMO-INV-20261026-009', 'demo-cust-4', 'Andi Wijaya', 'Bandung', 440000, 0, 440000, 0, 'TRANSFER', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 440000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202610', '2026-10-26T10:30:00.000Z', '2026-10-26T10:30:00.000Z'),
  ('demo-pj-18', 'DEMO-INV-20261029-001', 'demo-cust-5', 'Klinik Sehat Prima', 'Bandung', 594960, 0, 594960, 0, 'QRIS', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 536000, 58960, '01', '2026', '00000008', '2026-10-29', '03.333.444.5-666.000', 'Jl. Contoh Setiabudi No. 50, Bandung', 'Klinik Sehat Prima', 'demo-per-202610', '2026-10-29T10:30:00.000Z', '2026-10-29T10:30:00.000Z'),
  ('demo-pj-19', 'DEMO-INV-20261102-001', 'demo-cust-6', 'EO Gemilang Acara', 'Bandung', 575000, 0, 575000, 0, 'DEBIT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 575000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202611', '2026-11-02T10:30:00.000Z', '2026-11-02T10:30:00.000Z'),
  ('demo-pj-20', 'DEMO-INV-20261105-002', 'demo-cust-7', 'Rina Lestari', 'Bandung', 815000, 35000, 815000, 0, 'NET30', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 815000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202611', '2026-11-05T10:30:00.000Z', '2026-11-05T10:30:00.000Z'),
  ('demo-pj-21', 'DEMO-INV-20261108-003', 'demo-cust-8', 'Universitas Harapan Demo', 'Bandung', 799200, 0, 319680, 0, 'DOWN_PAYMENT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 720000, 79200, '01', '2026', '00000009', '2026-11-08', '04.444.555.6-777.000', 'Jl. Contoh Sukajadi No. 100, Bandung', 'Yayasan Harapan Demo', 'demo-per-202611', '2026-11-08T10:30:00.000Z', '2026-11-08T10:30:00.000Z'),
  ('demo-pj-22', 'DEMO-INV-20261110-004', 'demo-cust-9', 'Toko Roti Harmoni', 'Bandung', 570000, 0, 570000, 0, 'QRIS', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 570000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202611', '2026-11-10T10:30:00.000Z', '2026-11-10T10:30:00.000Z'),
  ('demo-pj-23', 'DEMO-INV-20261113-005', 'demo-cust-10', 'Hotel Puncak Indah', 'Bandung', 438450, 0, 438450, 0, 'DEBIT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 395000, 43450, '01', '2026', '00000010', '2026-11-13', '07.777.888.9-111.000', 'Jl. Contoh Lembang No. 18, Bandung', 'PT Puncak Indah Hospitality', 'demo-per-202611', '2026-11-13T10:30:00.000Z', '2026-11-13T10:30:00.000Z'),
  ('demo-pj-24', 'DEMO-INV-20261115-006', 'demo-cust-11', 'Bima Saputra', 'Bandung', 410000, 0, 410000, 0, 'CASH', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 410000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202611', '2026-11-15T10:30:00.000Z', '2026-11-15T10:30:00.000Z'),
  ('demo-pj-25', 'DEMO-INV-20261118-007', 'demo-cust-12', 'Studio Arsitek Ruang', 'Bandung', 575000, 0, 575000, 0, 'NET30', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 575000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202611', '2026-11-18T10:30:00.000Z', '2026-11-18T10:30:00.000Z'),
  ('demo-pj-26', 'DEMO-INV-20261120-008', 'demo-cust-umum', 'Pelanggan Umum', 'Bandung', 815000, 35000, 815000, 0, 'QRIS', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 815000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202611', '2026-11-20T10:30:00.000Z', '2026-11-20T10:30:00.000Z'),
  ('demo-pj-27', 'DEMO-INV-20261122-009', 'demo-cust-1', 'CV Nusantara Kreatif', 'Bandung', 1243200, 0, 1243200, 0, 'DEBIT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 1120000, 123200, '01', '2026', '00000011', '2026-11-22', '01.111.222.3-444.000', 'Jl. Contoh Asia Afrika No. 12, Bandung', 'CV Nusantara Kreatif', 'demo-per-202611', '2026-11-22T10:30:00.000Z', '2026-11-22T10:30:00.000Z'),
  ('demo-pj-28', 'DEMO-INV-20261124-001', 'demo-cust-2', 'PT Sentosa Properti', 'Bandung', 632700, 0, 253080, 0, 'DOWN_PAYMENT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 570000, 62700, '01', '2026', '00000012', '2026-11-24', '02.222.333.4-555.000', 'Jl. Contoh Dago No. 88, Bandung', 'PT Sentosa Properti', 'demo-per-202611', '2026-11-24T10:30:00.000Z', '2026-11-24T10:30:00.000Z'),
  ('demo-pj-29', 'DEMO-INV-20261126-002', 'demo-cust-3', 'Kopi Senja Bersama', 'Bandung', 395000, 0, 395000, 0, 'TRANSFER', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 395000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202611', '2026-11-26T10:30:00.000Z', '2026-11-26T10:30:00.000Z'),
  ('demo-pj-30', 'DEMO-INV-20261128-003', 'demo-cust-4', 'Andi Wijaya', 'Bandung', 610000, 0, 610000, 0, 'NET30', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 610000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202611', '2026-11-28T10:30:00.000Z', '2026-11-28T10:30:00.000Z'),
  ('demo-pj-31', 'DEMO-INV-20261201-001', 'demo-cust-5', 'Klinik Sehat Prima', 'Bandung', 638250, 0, 638250, 0, 'DEBIT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 575000, 63250, '01', '2026', '00000013', '2026-12-01', '03.333.444.5-666.000', 'Jl. Contoh Setiabudi No. 50, Bandung', 'Klinik Sehat Prima', 'demo-per-202612', '2026-12-01T10:30:00.000Z', '2026-12-01T10:30:00.000Z'),
  ('demo-pj-32', 'DEMO-INV-20261202-002', 'demo-cust-6', 'EO Gemilang Acara', 'Bandung', 731000, 35000, 731000, 0, 'CASH', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 731000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-02T10:30:00.000Z', '2026-12-02T10:30:00.000Z'),
  ('demo-pj-33', 'DEMO-INV-20261203-003', 'demo-cust-7', 'Rina Lestari', 'Bandung', 815000, 0, 815000, 0, 'TRANSFER', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 815000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-03T10:30:00.000Z', '2026-12-03T10:30:00.000Z'),
  ('demo-pj-34', 'DEMO-INV-20261204-004', 'demo-cust-8', 'Universitas Harapan Demo', 'Bandung', 632700, 0, 632700, 0, 'QRIS', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 570000, 62700, '01', '2026', '00000014', '2026-12-04', '04.444.555.6-777.000', 'Jl. Contoh Sukajadi No. 100, Bandung', 'Yayasan Harapan Demo', 'demo-per-202612', '2026-12-04T10:30:00.000Z', '2026-12-04T10:30:00.000Z'),
  ('demo-pj-35', 'DEMO-INV-20261205-005', 'demo-cust-9', 'Toko Roti Harmoni', 'Bandung', 395000, 0, 197500, 0, 'NET30', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 395000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-05T10:30:00.000Z', '2026-12-05T10:30:00.000Z'),
  ('demo-pj-36', 'DEMO-INV-20261206-006', 'demo-cust-10', 'Hotel Puncak Indah', 'Bandung', 399600, 0, 399600, 0, 'CASH', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 360000, 39600, '01', '2026', '00000015', '2026-12-06', '07.777.888.9-111.000', 'Jl. Contoh Lembang No. 18, Bandung', 'PT Puncak Indah Hospitality', 'demo-per-202612', '2026-12-06T10:30:00.000Z', '2026-12-06T10:30:00.000Z'),
  ('demo-pj-37', 'DEMO-INV-20261208-007', 'demo-cust-11', 'Bima Saputra', 'Bandung', 645000, 0, 645000, 0, 'TRANSFER', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 645000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-08T10:30:00.000Z', '2026-12-08T10:30:00.000Z'),
  ('demo-pj-38', 'DEMO-INV-20261209-008', 'demo-cust-12', 'Studio Arsitek Ruang', 'Bandung', 731000, 35000, 731000, 0, 'QRIS', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 731000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-09T10:30:00.000Z', '2026-12-09T10:30:00.000Z'),
  ('demo-pj-39', 'DEMO-INV-20261210-009', 'demo-cust-umum', 'Pelanggan Umum', 'Bandung', 1265000, 0, 1265000, 0, 'DEBIT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 1265000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-10T10:30:00.000Z', '2026-12-10T10:30:00.000Z'),
  ('demo-pj-40', 'DEMO-INV-20261211-001', 'demo-cust-1', 'CV Nusantara Kreatif', 'Bandung', 632700, 0, 316350, 0, 'NET30', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 570000, 62700, '01', '2026', '00000016', '2026-12-11', '01.111.222.3-444.000', 'Jl. Contoh Asia Afrika No. 12, Bandung', 'CV Nusantara Kreatif', 'demo-per-202612', '2026-12-11T10:30:00.000Z', '2026-12-11T10:30:00.000Z'),
  ('demo-pj-41', 'DEMO-INV-20261213-002', 'demo-cust-2', 'PT Sentosa Properti', 'Bandung', 438450, 0, 438450, 0, 'TRANSFER', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 395000, 43450, '01', '2026', '00000017', '2026-12-13', '02.222.333.4-555.000', 'Jl. Contoh Dago No. 88, Bandung', 'PT Sentosa Properti', 'demo-per-202612', '2026-12-13T10:30:00.000Z', '2026-12-13T10:30:00.000Z'),
  ('demo-pj-42', 'DEMO-INV-20261214-003', 'demo-cust-3', 'Kopi Senja Bersama', 'Bandung', 536000, 0, 214400, 0, 'DOWN_PAYMENT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 536000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-14T10:30:00.000Z', '2026-12-14T10:30:00.000Z'),
  ('demo-pj-43', 'DEMO-INV-20261215-004', 'demo-cust-4', 'Andi Wijaya', 'Bandung', 645000, 0, 645000, 0, 'DEBIT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 645000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-15T10:30:00.000Z', '2026-12-15T10:30:00.000Z'),
  ('demo-pj-44', 'DEMO-INV-20261217-005', 'demo-cust-5', 'Klinik Sehat Prima', 'Bandung', 811410, 35000, 811410, 0, 'CASH', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 731000, 80410, '01', '2026', '00000018', '2026-12-17', '03.333.444.5-666.000', 'Jl. Contoh Setiabudi No. 50, Bandung', 'Klinik Sehat Prima', 'demo-per-202612', '2026-12-17T10:30:00.000Z', '2026-12-17T10:30:00.000Z'),
  ('demo-pj-45', 'DEMO-INV-20261218-006', 'demo-cust-6', 'EO Gemilang Acara', 'Bandung', 720000, 0, 0, 0, 'NET30', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 720000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-18T10:30:00.000Z', '2026-12-18T10:30:00.000Z'),
  ('demo-pj-46', 'DEMO-INV-20261219-007', 'demo-cust-7', 'Rina Lestari', 'Bandung', 625000, 0, 625000, 0, 'QRIS', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 625000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-19T10:30:00.000Z', '2026-12-19T10:30:00.000Z'),
  ('demo-pj-47', 'DEMO-INV-20261221-008', 'demo-cust-8', 'Universitas Harapan Demo', 'Bandung', 438450, 0, 438450, 0, 'DEBIT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 395000, 43450, '01', '2026', '00000019', '2026-12-21', '04.444.555.6-777.000', 'Jl. Contoh Sukajadi No. 100, Bandung', 'Yayasan Harapan Demo', 'demo-per-202612', '2026-12-21T10:30:00.000Z', '2026-12-21T10:30:00.000Z'),
  ('demo-pj-48', 'DEMO-INV-20261222-009', 'demo-cust-9', 'Toko Roti Harmoni', 'Bandung', 360000, 0, 360000, 0, 'CASH', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 360000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-22T10:30:00.000Z', '2026-12-22T10:30:00.000Z'),
  ('demo-pj-49', 'DEMO-INV-20261223-001', 'demo-cust-10', 'Hotel Puncak Indah', 'Bandung', 638250, 0, 255300, 0, 'DOWN_PAYMENT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 575000, 63250, '01', '2026', '00000020', '2026-12-23', '07.777.888.9-111.000', 'Jl. Contoh Lembang No. 18, Bandung', 'PT Puncak Indah Hospitality', 'demo-per-202612', '2026-12-23T10:30:00.000Z', '2026-12-23T10:30:00.000Z'),
  ('demo-pj-50', 'DEMO-INV-20261224-002', 'demo-cust-11', 'Bima Saputra', 'Bandung', 815000, 35000, 0, 0, 'NET30', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 815000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-24T10:30:00.000Z', '2026-12-24T10:30:00.000Z'),
  ('demo-pj-51', 'DEMO-INV-20261226-003', 'demo-cust-12', 'Studio Arsitek Ruang', 'Bandung', 1120000, 0, 1120000, 0, 'DEBIT', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 1120000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-26T10:30:00.000Z', '2026-12-26T10:30:00.000Z'),
  ('demo-pj-52', 'DEMO-INV-20261227-004', 'demo-cust-umum', 'Pelanggan Umum', 'Bandung', 625000, 0, 625000, 0, 'CASH', 'demo-usr-kasir', '', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 625000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-27T10:30:00.000Z', '2026-12-27T10:30:00.000Z'),
  ('demo-pj-maklon-1', 'DEMO-INV-20261016-091', 'demo-cust-3', 'Kopi Senja Bersama', 'Bandung', 1850000, 0, 1850000, 0, 'TRANSFER', 'demo-usr-kasir', 'Pesanan maklon Neon Box Akrilik', 'POSTED', NULL, NULL, NULL, 0, 0, 'EKSKLUSIF', 1850000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202610', '2026-10-16T10:30:00.000Z', '2026-10-16T10:30:00.000Z'),
  ('demo-pj-maklon-2', 'DEMO-INV-20261216-092', 'demo-cust-10', 'Hotel Puncak Indah', 'Bandung', 2886000, 0, 1300000, 0, 'DOWN_PAYMENT', 'demo-usr-kasir', 'Pesanan maklon Totem Akrilik LED', 'POSTED', NULL, NULL, NULL, 1, 11, 'EKSKLUSIF', 2600000, 286000, '01', '2026', '00000021', '2026-12-16', '07.777.888.9-111.000', 'Jl. Contoh Lembang No. 18, Bandung', 'PT Puncak Indah Hospitality', 'demo-per-202612', '2026-12-16T10:30:00.000Z', '2026-12-16T10:30:00.000Z'),
  ('demo-pj-void-1', 'DEMO-INV-20261124-099', 'demo-cust-umum', 'Pelanggan Umum', 'Bandung', 150000, 0, 150000, 0, 'CASH', 'demo-usr-kasir', '', 'VOIDED', '2026-11-24T15:30:00.000Z', 'demo-usr-manager', 'Pelanggan membatalkan sebelum cetak (simulasi)', 0, 0, 'EKSKLUSIF', 150000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202611', '2026-11-24T10:30:00.000Z', '2026-11-24T10:30:00.000Z'),
  ('demo-pj-void-2', 'DEMO-INV-20261220-098', 'demo-cust-4', 'Andi Wijaya', 'Bandung', 260000, 0, 260000, 0, 'TRANSFER', 'demo-usr-kasir', '', 'VOIDED', '2026-12-20T15:30:00.000Z', 'demo-usr-manager', 'Salah nominal ukuran, dibuat ulang (simulasi)', 0, 0, 'EKSKLUSIF', 260000, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'demo-per-202612', '2026-12-20T10:30:00.000Z', '2026-12-20T10:30:00.000Z');

-- item_penjualan (99 baris)
INSERT INTO "demo"."item_penjualan" ("id", "penjualan_id", "barang_id", "harga_satuan_id", "nama_produk_jual", "jumlah", "nama_satuan", "faktor_konversi", "harga_satuan", "subtotal", "hpp_satuan", "hpp_total", "gross_profit", "gross_margin", "panjang", "lebar", "ukuran_display", "tipe_item", "vendor_subkontrak_id", "biaya_subkontrak", "metode_bayar_vendor", "pembelian_id_terkait", "katalog_maklon_id", "dpp_satuan", "ppn_satuan", "dpp_total", "ppn_total", "catatan_item", "dibuat_pada") VALUES
  ('demo-pj-1-it-1', 'demo-pj-1', 'demo-brg-flexi340', 'demo-hbs-2', 'Banner Flexi Korea 340', 15, 'm²', 1, 34000, 510000, 17560, 263400, 246600, 48.35, 5, 2, '2 × 5 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 34000, 3740, 510000, 56100, NULL, '2026-09-06T10:30:00.000Z'),
  ('demo-pj-1-it-2', 'demo-pj-1', 'demo-brg-desain', 'demo-hbs-11', 'Jasa Desain', 1, 'jam', 1, 65000, 65000, 0, 0, 65000, 100, NULL, NULL, NULL, 'JASA', NULL, NULL, NULL, NULL, NULL, 65000, 7150, 65000, 7150, NULL, '2026-09-06T10:30:00.000Z'),
  ('demo-pj-2-it-1', 'demo-pj-2', 'demo-brg-vinyl', 'demo-hbs-3', 'Stiker Vinyl Meteran', 12, 'm²', 1, 58000, 696000, 28000, 336000, 360000, 51.72, 4, 1.5, '1.5 × 4 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 58000, 6380, 696000, 76560, NULL, '2026-09-09T10:30:00.000Z'),
  ('demo-pj-3-it-1', 'demo-pj-3', 'demo-brg-artpaper', 'demo-hbs-5', 'Cetak Brosur A3+', 250, 'lembar', 1, 4000, 1000000, 1800, 450000, 550000, 55, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 4000, 0, 1000000, 0, NULL, '2026-09-12T10:30:00.000Z'),
  ('demo-pj-3-it-2', 'demo-pj-3', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 4, 'box', 1, 30000, 120000, 14303, 57212, 62788, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 0, 120000, 0, NULL, '2026-09-12T10:30:00.000Z'),
  ('demo-pj-4-it-1', 'demo-pj-4', 'demo-brg-albatros', 'demo-hbs-4', 'Poster Albatros', 8, 'm²', 1, 55000, 440000, 22800, 182400, 257600, 58.55, 3, 1, '1 × 3 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 55000, 0, 440000, 0, NULL, '2026-09-15T10:30:00.000Z'),
  ('demo-pj-4-it-2', 'demo-pj-4', 'demo-brg-standrollup', 'demo-hbs-7', 'Stand Roll-Up 60x160', 1, 'pcs', 1, 185000, 185000, 115000, 115000, 70000, 37.84, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 185000, 0, 185000, 0, NULL, '2026-09-15T10:30:00.000Z'),
  ('demo-pj-5-it-1', 'demo-pj-5', 'demo-brg-paketrollup', 'demo-hbs-10', 'Paket Roll-Up 60x160', 1, 'set', 1, 245000, 245000, 136120, 136120, 108880, 44.44, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 245000, 26950, 245000, 26950, NULL, '2026-09-18T10:30:00.000Z'),
  ('demo-pj-5-it-2', 'demo-pj-5', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 5, 'box', 1, 30000, 150000, 14303, 71515, 78485, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 3300, 150000, 16500, NULL, '2026-09-18T10:30:00.000Z'),
  ('demo-pj-6-it-1', 'demo-pj-6', 'demo-brg-flexi280', 'demo-hbs-1', 'Banner Flexi 280', 20, 'm²', 1, 22000, 440000, 11061, 221220, 218780, 49.72, 6, 2, '2 × 6 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 22000, 0, 440000, 0, NULL, '2026-09-21T10:30:00.000Z'),
  ('demo-pj-6-it-2', 'demo-pj-6', 'demo-brg-xbanner', 'demo-hbs-8', 'X-Banner 60x160', 2, 'pcs', 1, 48000, 96000, 28116, 56232, 39768, 41.42, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 48000, 0, 96000, 0, NULL, '2026-09-21T10:30:00.000Z'),
  ('demo-pj-7-it-1', 'demo-pj-7', 'demo-brg-flexi340', 'demo-hbs-2', 'Banner Flexi Korea 340', 15, 'm²', 1, 38000, 570000, 17560, 263400, 306600, 53.79, 5, 2, '2 × 5 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 38000, 0, 570000, 0, NULL, '2026-09-24T10:30:00.000Z'),
  ('demo-pj-7-it-2', 'demo-pj-7', 'demo-brg-desain', 'demo-hbs-11', 'Jasa Desain', 1, 'jam', 1, 75000, 75000, 0, 0, 75000, 100, NULL, NULL, NULL, 'JASA', NULL, NULL, NULL, NULL, NULL, 75000, 0, 75000, 0, NULL, '2026-09-24T10:30:00.000Z'),
  ('demo-pj-8-it-1', 'demo-pj-8', 'demo-brg-vinyl', 'demo-hbs-3', 'Stiker Vinyl Meteran', 12, 'm²', 1, 58000, 696000, 28000, 336000, 360000, 51.72, 4, 1.5, '1.5 × 4 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 58000, 6380, 696000, 76560, NULL, '2026-09-27T10:30:00.000Z'),
  ('demo-pj-9-it-1', 'demo-pj-9', 'demo-brg-artpaper', 'demo-hbs-5', 'Cetak Brosur A3+', 150, 'lembar', 1, 4000, 600000, 1800, 270000, 330000, 55, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 4000, 0, 600000, 0, NULL, '2026-10-04T10:30:00.000Z'),
  ('demo-pj-9-it-2', 'demo-pj-9', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 4, 'box', 1, 30000, 120000, 14303, 57212, 62788, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 0, 120000, 0, NULL, '2026-10-04T10:30:00.000Z'),
  ('demo-pj-10-it-1', 'demo-pj-10', 'demo-brg-albatros', 'demo-hbs-4', 'Poster Albatros', 8, 'm²', 1, 50000, 400000, 22800, 182400, 217600, 54.4, 3, 1, '1 × 3 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 50000, 5500, 400000, 44000, NULL, '2026-10-07T10:30:00.000Z'),
  ('demo-pj-10-it-2', 'demo-pj-10', 'demo-brg-standrollup', 'demo-hbs-7', 'Stand Roll-Up 60x160', 1, 'pcs', 1, 170000, 170000, 115000, 115000, 55000, 32.35, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 170000, 18700, 170000, 18700, NULL, '2026-10-07T10:30:00.000Z'),
  ('demo-pj-11-it-1', 'demo-pj-11', 'demo-brg-paketrollup', 'demo-hbs-10', 'Paket Roll-Up 60x160', 1, 'set', 1, 265000, 265000, 136120, 136120, 128880, 48.63, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 265000, 0, 265000, 0, NULL, '2026-10-09T10:30:00.000Z'),
  ('demo-pj-11-it-2', 'demo-pj-11', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 5, 'box', 1, 35000, 175000, 14303, 71515, 103485, 59.13, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 35000, 0, 175000, 0, NULL, '2026-10-09T10:30:00.000Z'),
  ('demo-pj-12-it-1', 'demo-pj-12', 'demo-brg-flexi280', 'demo-hbs-1', 'Banner Flexi 280', 12, 'm²', 1, 22000, 264000, 11061, 132732, 131268, 49.72, 6, 2, '2 × 6 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 22000, 0, 264000, 0, NULL, '2026-10-12T10:30:00.000Z'),
  ('demo-pj-12-it-2', 'demo-pj-12', 'demo-brg-xbanner', 'demo-hbs-8', 'X-Banner 60x160', 2, 'pcs', 1, 48000, 96000, 28116, 56232, 39768, 41.42, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 48000, 0, 96000, 0, NULL, '2026-10-12T10:30:00.000Z'),
  ('demo-pj-13-it-1', 'demo-pj-13', 'demo-brg-flexi340', 'demo-hbs-2', 'Banner Flexi Korea 340', 15, 'm²', 1, 38000, 570000, 17560, 263400, 306600, 53.79, 5, 2, '2 × 5 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 38000, 0, 570000, 0, NULL, '2026-10-15T10:30:00.000Z'),
  ('demo-pj-13-it-2', 'demo-pj-13', 'demo-brg-desain', 'demo-hbs-11', 'Jasa Desain', 1, 'jam', 1, 75000, 75000, 0, 0, 75000, 100, NULL, NULL, NULL, 'JASA', NULL, NULL, NULL, NULL, NULL, 75000, 0, 75000, 0, NULL, '2026-10-15T10:30:00.000Z'),
  ('demo-pj-14-it-1', 'demo-pj-14', 'demo-brg-vinyl', 'demo-hbs-3', 'Stiker Vinyl Meteran', 12, 'm²', 1, 58000, 696000, 28000, 336000, 360000, 51.72, 4, 1.5, '1.5 × 4 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 58000, 6380, 696000, 76560, NULL, '2026-10-18T10:30:00.000Z'),
  ('demo-pj-15-it-1', 'demo-pj-15', 'demo-brg-artpaper', 'demo-hbs-5', 'Cetak Brosur A3+', 250, 'lembar', 1, 4000, 1000000, 1800, 450000, 550000, 55, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 4000, 440, 1000000, 110000, NULL, '2026-10-20T10:30:00.000Z'),
  ('demo-pj-15-it-2', 'demo-pj-15', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 4, 'box', 1, 30000, 120000, 14303, 57212, 62788, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 3300, 120000, 13200, NULL, '2026-10-20T10:30:00.000Z'),
  ('demo-pj-16-it-1', 'demo-pj-16', 'demo-brg-albatros', 'demo-hbs-4', 'Poster Albatros', 8, 'm²', 1, 50000, 400000, 22800, 182400, 217600, 54.4, 3, 1, '1 × 3 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 50000, 0, 400000, 0, NULL, '2026-10-23T10:30:00.000Z'),
  ('demo-pj-16-it-2', 'demo-pj-16', 'demo-brg-standrollup', 'demo-hbs-7', 'Stand Roll-Up 60x160', 1, 'pcs', 1, 170000, 170000, 115000, 115000, 55000, 32.35, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 170000, 0, 170000, 0, NULL, '2026-10-23T10:30:00.000Z'),
  ('demo-pj-17-it-1', 'demo-pj-17', 'demo-brg-paketrollup', 'demo-hbs-10', 'Paket Roll-Up 60x160', 1, 'set', 1, 265000, 265000, 136120, 136120, 128880, 48.63, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 265000, 0, 265000, 0, NULL, '2026-10-26T10:30:00.000Z'),
  ('demo-pj-17-it-2', 'demo-pj-17', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 5, 'box', 1, 35000, 175000, 14303, 71515, 103485, 59.13, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 35000, 0, 175000, 0, NULL, '2026-10-26T10:30:00.000Z'),
  ('demo-pj-18-it-1', 'demo-pj-18', 'demo-brg-flexi280', 'demo-hbs-1', 'Banner Flexi 280', 20, 'm²', 1, 22000, 440000, 11061, 221220, 218780, 49.72, 6, 2, '2 × 6 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 22000, 2420, 440000, 48400, NULL, '2026-10-29T10:30:00.000Z'),
  ('demo-pj-18-it-2', 'demo-pj-18', 'demo-brg-xbanner', 'demo-hbs-8', 'X-Banner 60x160', 2, 'pcs', 1, 48000, 96000, 28116, 56232, 39768, 41.42, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 48000, 5280, 96000, 10560, NULL, '2026-10-29T10:30:00.000Z'),
  ('demo-pj-19-it-1', 'demo-pj-19', 'demo-brg-flexi340', 'demo-hbs-2', 'Banner Flexi Korea 340', 15, 'm²', 1, 34000, 510000, 17560, 263400, 246600, 48.35, 5, 2, '2 × 5 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 34000, 0, 510000, 0, NULL, '2026-11-02T10:30:00.000Z'),
  ('demo-pj-19-it-2', 'demo-pj-19', 'demo-brg-desain', 'demo-hbs-11', 'Jasa Desain', 1, 'jam', 1, 65000, 65000, 0, 0, 65000, 100, NULL, NULL, NULL, 'JASA', NULL, NULL, NULL, NULL, NULL, 65000, 0, 65000, 0, NULL, '2026-11-02T10:30:00.000Z'),
  ('demo-pj-20-it-1', 'demo-pj-20', 'demo-brg-vinyl', 'demo-hbs-3', 'Stiker Vinyl Meteran', 12, 'm²', 1, 65000, 780000, 28000, 336000, 444000, 56.92, 4, 1.5, '1.5 × 4 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 65000, 0, 780000, 0, NULL, '2026-11-05T10:30:00.000Z'),
  ('demo-pj-21-it-1', 'demo-pj-21', 'demo-brg-artpaper', 'demo-hbs-5', 'Cetak Brosur A3+', 150, 'lembar', 1, 4000, 600000, 1800, 270000, 330000, 55, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 4000, 440, 600000, 66000, NULL, '2026-11-08T10:30:00.000Z'),
  ('demo-pj-21-it-2', 'demo-pj-21', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 4, 'box', 1, 30000, 120000, 14303, 57212, 62788, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 3300, 120000, 13200, NULL, '2026-11-08T10:30:00.000Z'),
  ('demo-pj-22-it-1', 'demo-pj-22', 'demo-brg-albatros', 'demo-hbs-4', 'Poster Albatros', 8, 'm²', 1, 50000, 400000, 22800, 182400, 217600, 54.4, 3, 1, '1 × 3 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 50000, 0, 400000, 0, NULL, '2026-11-10T10:30:00.000Z'),
  ('demo-pj-22-it-2', 'demo-pj-22', 'demo-brg-standrollup', 'demo-hbs-7', 'Stand Roll-Up 60x160', 1, 'pcs', 1, 170000, 170000, 115000, 115000, 55000, 32.35, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 170000, 0, 170000, 0, NULL, '2026-11-10T10:30:00.000Z'),
  ('demo-pj-23-it-1', 'demo-pj-23', 'demo-brg-paketrollup', 'demo-hbs-10', 'Paket Roll-Up 60x160', 1, 'set', 1, 245000, 245000, 136120, 136120, 108880, 44.44, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 245000, 26950, 245000, 26950, NULL, '2026-11-13T10:30:00.000Z'),
  ('demo-pj-23-it-2', 'demo-pj-23', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 5, 'box', 1, 30000, 150000, 14303, 71515, 78485, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 3300, 150000, 16500, NULL, '2026-11-13T10:30:00.000Z'),
  ('demo-pj-24-it-1', 'demo-pj-24', 'demo-brg-flexi280', 'demo-hbs-1', 'Banner Flexi 280', 12, 'm²', 1, 25000, 300000, 11061, 132732, 167268, 55.76, 6, 2, '2 × 6 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 25000, 0, 300000, 0, NULL, '2026-11-15T10:30:00.000Z'),
  ('demo-pj-24-it-2', 'demo-pj-24', 'demo-brg-xbanner', 'demo-hbs-8', 'X-Banner 60x160', 2, 'pcs', 1, 55000, 110000, 28116, 56232, 53768, 48.88, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 55000, 0, 110000, 0, NULL, '2026-11-15T10:30:00.000Z'),
  ('demo-pj-25-it-1', 'demo-pj-25', 'demo-brg-flexi340', 'demo-hbs-2', 'Banner Flexi Korea 340', 15, 'm²', 1, 34000, 510000, 17560, 263400, 246600, 48.35, 5, 2, '2 × 5 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 34000, 0, 510000, 0, NULL, '2026-11-18T10:30:00.000Z'),
  ('demo-pj-25-it-2', 'demo-pj-25', 'demo-brg-desain', 'demo-hbs-11', 'Jasa Desain', 1, 'jam', 1, 65000, 65000, 0, 0, 65000, 100, NULL, NULL, NULL, 'JASA', NULL, NULL, NULL, NULL, NULL, 65000, 0, 65000, 0, NULL, '2026-11-18T10:30:00.000Z'),
  ('demo-pj-26-it-1', 'demo-pj-26', 'demo-brg-vinyl', 'demo-hbs-3', 'Stiker Vinyl Meteran', 12, 'm²', 1, 65000, 780000, 28000, 336000, 444000, 56.92, 4, 1.5, '1.5 × 4 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 65000, 0, 780000, 0, NULL, '2026-11-20T10:30:00.000Z'),
  ('demo-pj-27-it-1', 'demo-pj-27', 'demo-brg-artpaper', 'demo-hbs-5', 'Cetak Brosur A3+', 250, 'lembar', 1, 4000, 1000000, 1800, 450000, 550000, 55, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 4000, 440, 1000000, 110000, NULL, '2026-11-22T10:30:00.000Z'),
  ('demo-pj-27-it-2', 'demo-pj-27', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 4, 'box', 1, 30000, 120000, 14303, 57212, 62788, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 3300, 120000, 13200, NULL, '2026-11-22T10:30:00.000Z'),
  ('demo-pj-28-it-1', 'demo-pj-28', 'demo-brg-albatros', 'demo-hbs-4', 'Poster Albatros', 8, 'm²', 1, 50000, 400000, 22800, 182400, 217600, 54.4, 3, 1, '1 × 3 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 50000, 5500, 400000, 44000, NULL, '2026-11-24T10:30:00.000Z'),
  ('demo-pj-28-it-2', 'demo-pj-28', 'demo-brg-standrollup', 'demo-hbs-7', 'Stand Roll-Up 60x160', 1, 'pcs', 1, 170000, 170000, 115000, 115000, 55000, 32.35, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 170000, 18700, 170000, 18700, NULL, '2026-11-24T10:30:00.000Z'),
  ('demo-pj-29-it-1', 'demo-pj-29', 'demo-brg-paketrollup', 'demo-hbs-10', 'Paket Roll-Up 60x160', 1, 'set', 1, 245000, 245000, 136120, 136120, 108880, 44.44, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 245000, 0, 245000, 0, NULL, '2026-11-26T10:30:00.000Z'),
  ('demo-pj-29-it-2', 'demo-pj-29', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 5, 'box', 1, 30000, 150000, 14303, 71515, 78485, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 0, 150000, 0, NULL, '2026-11-26T10:30:00.000Z'),
  ('demo-pj-30-it-1', 'demo-pj-30', 'demo-brg-flexi280', 'demo-hbs-1', 'Banner Flexi 280', 20, 'm²', 1, 25000, 500000, 11061, 221220, 278780, 55.76, 6, 2, '2 × 6 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 25000, 0, 500000, 0, NULL, '2026-11-28T10:30:00.000Z'),
  ('demo-pj-30-it-2', 'demo-pj-30', 'demo-brg-xbanner', 'demo-hbs-8', 'X-Banner 60x160', 2, 'pcs', 1, 55000, 110000, 28116, 56232, 53768, 48.88, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 55000, 0, 110000, 0, NULL, '2026-11-28T10:30:00.000Z'),
  ('demo-pj-31-it-1', 'demo-pj-31', 'demo-brg-flexi340', 'demo-hbs-2', 'Banner Flexi Korea 340', 15, 'm²', 1, 34000, 510000, 17560, 263400, 246600, 48.35, 5, 2, '2 × 5 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 34000, 3740, 510000, 56100, NULL, '2026-12-01T10:30:00.000Z'),
  ('demo-pj-31-it-2', 'demo-pj-31', 'demo-brg-desain', 'demo-hbs-11', 'Jasa Desain', 1, 'jam', 1, 65000, 65000, 0, 0, 65000, 100, NULL, NULL, NULL, 'JASA', NULL, NULL, NULL, NULL, NULL, 65000, 7150, 65000, 7150, NULL, '2026-12-01T10:30:00.000Z'),
  ('demo-pj-32-it-1', 'demo-pj-32', 'demo-brg-vinyl', 'demo-hbs-3', 'Stiker Vinyl Meteran', 12, 'm²', 1, 58000, 696000, 28000, 336000, 360000, 51.72, 4, 1.5, '1.5 × 4 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 58000, 0, 696000, 0, NULL, '2026-12-02T10:30:00.000Z'),
  ('demo-pj-33-it-1', 'demo-pj-33', 'demo-brg-artpaper', 'demo-hbs-5', 'Cetak Brosur A3+', 150, 'lembar', 1, 4500, 675000, 1800, 270000, 405000, 60, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 4500, 0, 675000, 0, NULL, '2026-12-03T10:30:00.000Z'),
  ('demo-pj-33-it-2', 'demo-pj-33', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 4, 'box', 1, 35000, 140000, 14303, 57212, 82788, 59.13, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 35000, 0, 140000, 0, NULL, '2026-12-03T10:30:00.000Z'),
  ('demo-pj-34-it-1', 'demo-pj-34', 'demo-brg-albatros', 'demo-hbs-4', 'Poster Albatros', 8, 'm²', 1, 50000, 400000, 22800, 182400, 217600, 54.4, 3, 1, '1 × 3 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 50000, 5500, 400000, 44000, NULL, '2026-12-04T10:30:00.000Z'),
  ('demo-pj-34-it-2', 'demo-pj-34', 'demo-brg-standrollup', 'demo-hbs-7', 'Stand Roll-Up 60x160', 1, 'pcs', 1, 170000, 170000, 115000, 115000, 55000, 32.35, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 170000, 18700, 170000, 18700, NULL, '2026-12-04T10:30:00.000Z'),
  ('demo-pj-35-it-1', 'demo-pj-35', 'demo-brg-paketrollup', 'demo-hbs-10', 'Paket Roll-Up 60x160', 1, 'set', 1, 245000, 245000, 136120, 136120, 108880, 44.44, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 245000, 0, 245000, 0, NULL, '2026-12-05T10:30:00.000Z'),
  ('demo-pj-35-it-2', 'demo-pj-35', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 5, 'box', 1, 30000, 150000, 14303, 71515, 78485, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 0, 150000, 0, NULL, '2026-12-05T10:30:00.000Z'),
  ('demo-pj-36-it-1', 'demo-pj-36', 'demo-brg-flexi280', 'demo-hbs-1', 'Banner Flexi 280', 12, 'm²', 1, 22000, 264000, 11061, 132732, 131268, 49.72, 6, 2, '2 × 6 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 22000, 2420, 264000, 29040, NULL, '2026-12-06T10:30:00.000Z'),
  ('demo-pj-36-it-2', 'demo-pj-36', 'demo-brg-xbanner', 'demo-hbs-8', 'X-Banner 60x160', 2, 'pcs', 1, 48000, 96000, 28116, 56232, 39768, 41.42, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 48000, 5280, 96000, 10560, NULL, '2026-12-06T10:30:00.000Z'),
  ('demo-pj-37-it-1', 'demo-pj-37', 'demo-brg-flexi340', 'demo-hbs-2', 'Banner Flexi Korea 340', 15, 'm²', 1, 38000, 570000, 17560, 263400, 306600, 53.79, 5, 2, '2 × 5 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 38000, 0, 570000, 0, NULL, '2026-12-08T10:30:00.000Z'),
  ('demo-pj-37-it-2', 'demo-pj-37', 'demo-brg-desain', 'demo-hbs-11', 'Jasa Desain', 1, 'jam', 1, 75000, 75000, 0, 0, 75000, 100, NULL, NULL, NULL, 'JASA', NULL, NULL, NULL, NULL, NULL, 75000, 0, 75000, 0, NULL, '2026-12-08T10:30:00.000Z'),
  ('demo-pj-38-it-1', 'demo-pj-38', 'demo-brg-vinyl', 'demo-hbs-3', 'Stiker Vinyl Meteran', 12, 'm²', 1, 58000, 696000, 28000, 336000, 360000, 51.72, 4, 1.5, '1.5 × 4 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 58000, 0, 696000, 0, NULL, '2026-12-09T10:30:00.000Z'),
  ('demo-pj-39-it-1', 'demo-pj-39', 'demo-brg-artpaper', 'demo-hbs-5', 'Cetak Brosur A3+', 250, 'lembar', 1, 4500, 1125000, 1800, 450000, 675000, 60, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 4500, 0, 1125000, 0, NULL, '2026-12-10T10:30:00.000Z'),
  ('demo-pj-39-it-2', 'demo-pj-39', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 4, 'box', 1, 35000, 140000, 14303, 57212, 82788, 59.13, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 35000, 0, 140000, 0, NULL, '2026-12-10T10:30:00.000Z'),
  ('demo-pj-40-it-1', 'demo-pj-40', 'demo-brg-albatros', 'demo-hbs-4', 'Poster Albatros', 8, 'm²', 1, 50000, 400000, 22800, 182400, 217600, 54.4, 3, 1, '1 × 3 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 50000, 5500, 400000, 44000, NULL, '2026-12-11T10:30:00.000Z'),
  ('demo-pj-40-it-2', 'demo-pj-40', 'demo-brg-standrollup', 'demo-hbs-7', 'Stand Roll-Up 60x160', 1, 'pcs', 1, 170000, 170000, 115000, 115000, 55000, 32.35, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 170000, 18700, 170000, 18700, NULL, '2026-12-11T10:30:00.000Z'),
  ('demo-pj-41-it-1', 'demo-pj-41', 'demo-brg-paketrollup', 'demo-hbs-10', 'Paket Roll-Up 60x160', 1, 'set', 1, 245000, 245000, 136120, 136120, 108880, 44.44, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 245000, 26950, 245000, 26950, NULL, '2026-12-13T10:30:00.000Z'),
  ('demo-pj-41-it-2', 'demo-pj-41', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 5, 'box', 1, 30000, 150000, 14303, 71515, 78485, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 3300, 150000, 16500, NULL, '2026-12-13T10:30:00.000Z'),
  ('demo-pj-42-it-1', 'demo-pj-42', 'demo-brg-flexi280', 'demo-hbs-1', 'Banner Flexi 280', 20, 'm²', 1, 22000, 440000, 11061, 221220, 218780, 49.72, 6, 2, '2 × 6 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 22000, 0, 440000, 0, NULL, '2026-12-14T10:30:00.000Z'),
  ('demo-pj-42-it-2', 'demo-pj-42', 'demo-brg-xbanner', 'demo-hbs-8', 'X-Banner 60x160', 2, 'pcs', 1, 48000, 96000, 28116, 56232, 39768, 41.42, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 48000, 0, 96000, 0, NULL, '2026-12-14T10:30:00.000Z'),
  ('demo-pj-43-it-1', 'demo-pj-43', 'demo-brg-flexi340', 'demo-hbs-2', 'Banner Flexi Korea 340', 15, 'm²', 1, 38000, 570000, 17560, 263400, 306600, 53.79, 5, 2, '2 × 5 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 38000, 0, 570000, 0, NULL, '2026-12-15T10:30:00.000Z'),
  ('demo-pj-43-it-2', 'demo-pj-43', 'demo-brg-desain', 'demo-hbs-11', 'Jasa Desain', 1, 'jam', 1, 75000, 75000, 0, 0, 75000, 100, NULL, NULL, NULL, 'JASA', NULL, NULL, NULL, NULL, NULL, 75000, 0, 75000, 0, NULL, '2026-12-15T10:30:00.000Z'),
  ('demo-pj-44-it-1', 'demo-pj-44', 'demo-brg-vinyl', 'demo-hbs-3', 'Stiker Vinyl Meteran', 12, 'm²', 1, 58000, 696000, 28000, 336000, 360000, 51.72, 4, 1.5, '1.5 × 4 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 58000, 6380, 696000, 76560, NULL, '2026-12-17T10:30:00.000Z'),
  ('demo-pj-45-it-1', 'demo-pj-45', 'demo-brg-artpaper', 'demo-hbs-5', 'Cetak Brosur A3+', 150, 'lembar', 1, 4000, 600000, 1800, 270000, 330000, 55, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 4000, 0, 600000, 0, NULL, '2026-12-18T10:30:00.000Z'),
  ('demo-pj-45-it-2', 'demo-pj-45', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 4, 'box', 1, 30000, 120000, 14303, 57212, 62788, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 0, 120000, 0, NULL, '2026-12-18T10:30:00.000Z'),
  ('demo-pj-46-it-1', 'demo-pj-46', 'demo-brg-albatros', 'demo-hbs-4', 'Poster Albatros', 8, 'm²', 1, 55000, 440000, 22800, 182400, 257600, 58.55, 3, 1, '1 × 3 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 55000, 0, 440000, 0, NULL, '2026-12-19T10:30:00.000Z'),
  ('demo-pj-46-it-2', 'demo-pj-46', 'demo-brg-standrollup', 'demo-hbs-7', 'Stand Roll-Up 60x160', 1, 'pcs', 1, 185000, 185000, 115000, 115000, 70000, 37.84, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 185000, 0, 185000, 0, NULL, '2026-12-19T10:30:00.000Z'),
  ('demo-pj-47-it-1', 'demo-pj-47', 'demo-brg-paketrollup', 'demo-hbs-10', 'Paket Roll-Up 60x160', 1, 'set', 1, 245000, 245000, 136120, 136120, 108880, 44.44, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 245000, 26950, 245000, 26950, NULL, '2026-12-21T10:30:00.000Z'),
  ('demo-pj-47-it-2', 'demo-pj-47', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 5, 'box', 1, 30000, 150000, 14303, 71515, 78485, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 3300, 150000, 16500, NULL, '2026-12-21T10:30:00.000Z'),
  ('demo-pj-48-it-1', 'demo-pj-48', 'demo-brg-flexi280', 'demo-hbs-1', 'Banner Flexi 280', 12, 'm²', 1, 22000, 264000, 11061, 132732, 131268, 49.72, 6, 2, '2 × 6 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 22000, 0, 264000, 0, NULL, '2026-12-22T10:30:00.000Z'),
  ('demo-pj-48-it-2', 'demo-pj-48', 'demo-brg-xbanner', 'demo-hbs-8', 'X-Banner 60x160', 2, 'pcs', 1, 48000, 96000, 28116, 56232, 39768, 41.42, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 48000, 0, 96000, 0, NULL, '2026-12-22T10:30:00.000Z'),
  ('demo-pj-49-it-1', 'demo-pj-49', 'demo-brg-flexi340', 'demo-hbs-2', 'Banner Flexi Korea 340', 15, 'm²', 1, 34000, 510000, 17560, 263400, 246600, 48.35, 5, 2, '2 × 5 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 34000, 3740, 510000, 56100, NULL, '2026-12-23T10:30:00.000Z'),
  ('demo-pj-49-it-2', 'demo-pj-49', 'demo-brg-desain', 'demo-hbs-11', 'Jasa Desain', 1, 'jam', 1, 65000, 65000, 0, 0, 65000, 100, NULL, NULL, NULL, 'JASA', NULL, NULL, NULL, NULL, NULL, 65000, 7150, 65000, 7150, NULL, '2026-12-23T10:30:00.000Z'),
  ('demo-pj-50-it-1', 'demo-pj-50', 'demo-brg-vinyl', 'demo-hbs-3', 'Stiker Vinyl Meteran', 12, 'm²', 1, 65000, 780000, 28000, 336000, 444000, 56.92, 4, 1.5, '1.5 × 4 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 65000, 0, 780000, 0, NULL, '2026-12-24T10:30:00.000Z'),
  ('demo-pj-51-it-1', 'demo-pj-51', 'demo-brg-artpaper', 'demo-hbs-5', 'Cetak Brosur A3+', 250, 'lembar', 1, 4000, 1000000, 1800, 450000, 550000, 55, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 4000, 0, 1000000, 0, NULL, '2026-12-26T10:30:00.000Z'),
  ('demo-pj-51-it-2', 'demo-pj-51', 'demo-brg-kartunama', 'demo-hbs-6', 'Kartu Nama (100 lbr)', 4, 'box', 1, 30000, 120000, 14303, 57212, 62788, 52.32, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 30000, 0, 120000, 0, NULL, '2026-12-26T10:30:00.000Z'),
  ('demo-pj-52-it-1', 'demo-pj-52', 'demo-brg-albatros', 'demo-hbs-4', 'Poster Albatros', 8, 'm²', 1, 55000, 440000, 22800, 182400, 257600, 58.55, 3, 1, '1 × 3 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 55000, 0, 440000, 0, NULL, '2026-12-27T10:30:00.000Z'),
  ('demo-pj-52-it-2', 'demo-pj-52', 'demo-brg-standrollup', 'demo-hbs-7', 'Stand Roll-Up 60x160', 1, 'pcs', 1, 185000, 185000, 115000, 115000, 70000, 37.84, NULL, NULL, NULL, 'BARANG', NULL, NULL, NULL, NULL, NULL, 185000, 0, 185000, 0, NULL, '2026-12-27T10:30:00.000Z'),
  ('demo-pj-maklon-1-it-1', 'demo-pj-maklon-1', 'demo-brg-maklon', 'demo-hbs-12', 'Neon Box Akrilik 100x50 cm', 1, 'pcs', 1, 1850000, 1850000, 1250000, 1250000, 600000, 32.43, NULL, NULL, NULL, 'MAKLON', 'demo-ven-4', 1250000, 'NET30', 'demo-pb-maklon-1', 'demo-mkl-1', 1850000, 0, 1850000, 0, NULL, '2026-10-16T10:30:00.000Z'),
  ('demo-pj-maklon-2-it-1', 'demo-pj-maklon-2', 'demo-brg-maklon', 'demo-hbs-12', 'Totem Akrilik LED 40x150 cm', 1, 'pcs', 1, 2600000, 2600000, 1750000, 1750000, 850000, 32.69, NULL, NULL, NULL, 'MAKLON', 'demo-ven-4', 1750000, 'CASH', 'demo-pb-maklon-2', 'demo-mkl-3', 2600000, 286000, 2600000, 286000, NULL, '2026-12-16T10:30:00.000Z'),
  ('demo-pj-void-1-it-1', 'demo-pj-void-1', 'demo-brg-flexi280', 'demo-hbs-1', 'Banner Flexi 280', 6, 'm²', 1, 25000, 150000, 11061, 66366, 83634, 55.76, 3, 2, '2 × 3 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 25000, 0, 150000, 0, NULL, '2026-11-24T10:30:00.000Z'),
  ('demo-pj-void-2-it-1', 'demo-pj-void-2', 'demo-brg-vinyl', 'demo-hbs-3', 'Stiker Vinyl Meteran', 4, 'm²', 1, 65000, 260000, 28000, 112000, 148000, 56.92, 4, 1, '1 × 4 m', 'BARANG', NULL, NULL, NULL, NULL, NULL, 65000, 0, 260000, 0, NULL, '2026-12-20T10:30:00.000Z');

-- biaya_tambahan_penjualan (9 baris)
INSERT INTO "demo"."biaya_tambahan_penjualan" ("id", "penjualan_id", "label", "nominal", "modal", "urutan", "dibuat_pada") VALUES
  ('demo-bt-demo-pj-2', 'demo-pj-2', 'Ongkos Kirim / Packing', 35000, 14000, 1, '2026-09-09T10:30:00.000Z'),
  ('demo-bt-demo-pj-8', 'demo-pj-8', 'Ongkos Kirim / Packing', 35000, 14000, 1, '2026-09-27T10:30:00.000Z'),
  ('demo-bt-demo-pj-14', 'demo-pj-14', 'Ongkos Kirim / Packing', 35000, 14000, 1, '2026-10-18T10:30:00.000Z'),
  ('demo-bt-demo-pj-20', 'demo-pj-20', 'Ongkos Kirim / Packing', 35000, 14000, 1, '2026-11-05T10:30:00.000Z'),
  ('demo-bt-demo-pj-26', 'demo-pj-26', 'Ongkos Kirim / Packing', 35000, 14000, 1, '2026-11-20T10:30:00.000Z'),
  ('demo-bt-demo-pj-32', 'demo-pj-32', 'Ongkos Kirim / Packing', 35000, 14000, 1, '2026-12-02T10:30:00.000Z'),
  ('demo-bt-demo-pj-38', 'demo-pj-38', 'Ongkos Kirim / Packing', 35000, 14000, 1, '2026-12-09T10:30:00.000Z'),
  ('demo-bt-demo-pj-44', 'demo-pj-44', 'Ongkos Kirim / Packing', 35000, 14000, 1, '2026-12-17T10:30:00.000Z'),
  ('demo-bt-demo-pj-50', 'demo-pj-50', 'Ongkos Kirim / Packing', 35000, 14000, 1, '2026-12-24T10:30:00.000Z');

-- piutang_penjualan (17 baris)
INSERT INTO "demo"."piutang_penjualan" ("id", "id_penjualan", "jumlah_piutang", "jumlah_terbayar", "sisa_piutang", "jatuh_tempo", "status", "catatan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-piu-demo-pj-5', 'demo-pj-5', 438450, 438450, 0, '2027-01-20', 'LUNAS', 'Piutang DEMO-INV-20260918-005', '2026-09-18T10:30:00.000Z', '2026-09-18T10:30:00.000Z'),
  ('demo-piu-demo-pj-7', 'demo-pj-7', 645000, 258000, 387000, '2027-01-20', 'SEBAGIAN', 'Piutang DEMO-INV-20260924-007', '2026-09-24T10:30:00.000Z', '2026-09-24T10:30:00.000Z'),
  ('demo-piu-demo-pj-10', 'demo-pj-10', 632700, 632700, 0, '2027-01-20', 'LUNAS', 'Piutang DEMO-INV-20261007-002', '2026-10-07T10:30:00.000Z', '2026-10-07T10:30:00.000Z'),
  ('demo-piu-demo-pj-14', 'demo-pj-14', 811410, 324564, 486846, '2027-01-20', 'SEBAGIAN', 'Piutang DEMO-INV-20261018-006', '2026-10-18T10:30:00.000Z', '2026-10-18T10:30:00.000Z'),
  ('demo-piu-demo-pj-15', 'demo-pj-15', 1243200, 1243200, 0, '2027-01-20', 'LUNAS', 'Piutang DEMO-INV-20261020-007', '2026-10-20T10:30:00.000Z', '2026-10-20T10:30:00.000Z'),
  ('demo-piu-demo-pj-20', 'demo-pj-20', 815000, 815000, 0, '2027-01-20', 'LUNAS', 'Piutang DEMO-INV-20261105-002', '2026-11-05T10:30:00.000Z', '2026-11-05T10:30:00.000Z'),
  ('demo-piu-demo-pj-21', 'demo-pj-21', 799200, 319680, 479520, '2027-01-20', 'SEBAGIAN', 'Piutang DEMO-INV-20261108-003', '2026-11-08T10:30:00.000Z', '2026-11-08T10:30:00.000Z'),
  ('demo-piu-demo-pj-25', 'demo-pj-25', 575000, 575000, 0, '2027-01-20', 'LUNAS', 'Piutang DEMO-INV-20261118-007', '2026-11-18T10:30:00.000Z', '2026-11-18T10:30:00.000Z'),
  ('demo-piu-demo-pj-28', 'demo-pj-28', 632700, 253080, 379620, '2027-01-20', 'SEBAGIAN', 'Piutang DEMO-INV-20261124-001', '2026-11-24T10:30:00.000Z', '2026-11-24T10:30:00.000Z'),
  ('demo-piu-demo-pj-30', 'demo-pj-30', 610000, 610000, 0, '2027-01-20', 'LUNAS', 'Piutang DEMO-INV-20261128-003', '2026-11-28T10:30:00.000Z', '2026-11-28T10:30:00.000Z'),
  ('demo-piu-demo-pj-35', 'demo-pj-35', 395000, 197500, 197500, '2027-01-20', 'SEBAGIAN', 'Piutang DEMO-INV-20261205-005', '2026-12-05T10:30:00.000Z', '2026-12-05T10:30:00.000Z'),
  ('demo-piu-demo-pj-40', 'demo-pj-40', 632700, 316350, 316350, '2027-01-20', 'SEBAGIAN', 'Piutang DEMO-INV-20261211-001', '2026-12-11T10:30:00.000Z', '2026-12-11T10:30:00.000Z'),
  ('demo-piu-demo-pj-42', 'demo-pj-42', 536000, 214400, 321600, '2027-01-20', 'SEBAGIAN', 'Piutang DEMO-INV-20261214-003', '2026-12-14T10:30:00.000Z', '2026-12-14T10:30:00.000Z'),
  ('demo-piu-demo-pj-45', 'demo-pj-45', 720000, 0, 720000, '2027-01-20', 'AKTIF', 'Piutang DEMO-INV-20261218-006', '2026-12-18T10:30:00.000Z', '2026-12-18T10:30:00.000Z'),
  ('demo-piu-demo-pj-49', 'demo-pj-49', 638250, 255300, 382950, '2027-01-20', 'SEBAGIAN', 'Piutang DEMO-INV-20261223-001', '2026-12-23T10:30:00.000Z', '2026-12-23T10:30:00.000Z'),
  ('demo-piu-demo-pj-50', 'demo-pj-50', 815000, 0, 815000, '2027-01-20', 'AKTIF', 'Piutang DEMO-INV-20261224-002', '2026-12-24T10:30:00.000Z', '2026-12-24T10:30:00.000Z'),
  ('demo-piu-demo-pj-maklon-2', 'demo-pj-maklon-2', 2886000, 1300000, 1586000, '2027-01-20', 'SEBAGIAN', 'Piutang DEMO-INV-20261216-092', '2026-12-16T10:30:00.000Z', '2026-12-16T10:30:00.000Z');

-- pelunasan_piutang (15 baris)
INSERT INTO "demo"."pelunasan_piutang" ("id", "id_piutang", "tanggal_bayar", "jumlah_bayar", "metode_pembayaran", "referensi", "catatan", "dibuat_oleh", "dibuat_pada") VALUES
  ('demo-ppiu-demo-pj-5', 'demo-piu-demo-pj-5', '2026-09-24', 438450, 'TRANSFER', 'PAY-DEMO-INV-20260918-005', 'Pelunasan penuh', 'demo-usr-kasir', '2026-09-24T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-7', 'demo-piu-demo-pj-7', '2026-09-24', 258000, 'TRANSFER', 'PAY-DEMO-INV-20260924-007', 'Pembayaran DP', 'demo-usr-kasir', '2026-09-24T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-10', 'demo-piu-demo-pj-10', '2026-10-13', 632700, 'TRANSFER', 'PAY-DEMO-INV-20261007-002', 'Pelunasan penuh', 'demo-usr-kasir', '2026-10-13T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-14', 'demo-piu-demo-pj-14', '2026-10-18', 324564, 'TRANSFER', 'PAY-DEMO-INV-20261018-006', 'Pembayaran DP', 'demo-usr-kasir', '2026-10-18T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-15', 'demo-piu-demo-pj-15', '2026-10-26', 1243200, 'TRANSFER', 'PAY-DEMO-INV-20261020-007', 'Pelunasan penuh', 'demo-usr-kasir', '2026-10-26T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-20', 'demo-piu-demo-pj-20', '2026-11-11', 815000, 'TRANSFER', 'PAY-DEMO-INV-20261105-002', 'Pelunasan penuh', 'demo-usr-kasir', '2026-11-11T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-21', 'demo-piu-demo-pj-21', '2026-11-08', 319680, 'TRANSFER', 'PAY-DEMO-INV-20261108-003', 'Pembayaran DP', 'demo-usr-kasir', '2026-11-08T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-25', 'demo-piu-demo-pj-25', '2026-11-24', 575000, 'TRANSFER', 'PAY-DEMO-INV-20261118-007', 'Pelunasan penuh', 'demo-usr-kasir', '2026-11-24T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-28', 'demo-piu-demo-pj-28', '2026-11-24', 253080, 'TRANSFER', 'PAY-DEMO-INV-20261124-001', 'Pembayaran DP', 'demo-usr-kasir', '2026-11-24T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-30', 'demo-piu-demo-pj-30', '2026-11-28', 610000, 'TRANSFER', 'PAY-DEMO-INV-20261128-003', 'Pelunasan penuh', 'demo-usr-kasir', '2026-11-28T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-35', 'demo-piu-demo-pj-35', '2026-12-08', 197500, 'TRANSFER', 'PAY-DEMO-INV-20261205-005', 'Pembayaran DP', 'demo-usr-kasir', '2026-12-08T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-40', 'demo-piu-demo-pj-40', '2026-12-14', 316350, 'TRANSFER', 'PAY-DEMO-INV-20261211-001', 'Pembayaran DP', 'demo-usr-kasir', '2026-12-14T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-42', 'demo-piu-demo-pj-42', '2026-12-14', 214400, 'TRANSFER', 'PAY-DEMO-INV-20261214-003', 'Pembayaran DP', 'demo-usr-kasir', '2026-12-14T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-49', 'demo-piu-demo-pj-49', '2026-12-23', 255300, 'TRANSFER', 'PAY-DEMO-INV-20261223-001', 'Pembayaran DP', 'demo-usr-kasir', '2026-12-23T12:00:00.000Z'),
  ('demo-ppiu-demo-pj-maklon-2', 'demo-piu-demo-pj-maklon-2', '2026-12-16', 1300000, 'TRANSFER', 'PAY-DEMO-INV-20261216-092', 'Pembayaran DP', 'demo-usr-kasir', '2026-12-16T12:00:00.000Z');

-- order_produksi (37 baris)
INSERT INTO "demo"."order_produksi" ("id", "penjualan_id", "nomor_spk", "pelanggan_nama", "total_item", "status", "prioritas", "tanggal_deadline", "catatan", "dibuat_oleh", "dibuat_pada", "diperbarui_pada", "diselesaikan_pada") VALUES
  ('demo-spk-1', 'demo-pj-2', 'DEMO-SPK-0001', 'PT Sentosa Properti', 1, 'SELESAI', 'NORMAL', '2026-09-11', NULL, 'demo-usr-kasir', '2026-09-09T11:00:00.000Z', '2026-09-09T14:00:00.000Z', '2026-09-09T16:30:00.000Z'),
  ('demo-spk-2', 'demo-pj-4', 'DEMO-SPK-0002', 'Andi Wijaya', 2, 'SELESAI', 'NORMAL', '2026-09-17', NULL, 'demo-usr-kasir', '2026-09-15T11:00:00.000Z', '2026-09-15T14:00:00.000Z', '2026-09-15T16:30:00.000Z'),
  ('demo-spk-3', 'demo-pj-6', 'DEMO-SPK-0003', 'EO Gemilang Acara', 2, 'SELESAI', 'NORMAL', '2026-09-23', NULL, 'demo-usr-kasir', '2026-09-21T11:00:00.000Z', '2026-09-21T14:00:00.000Z', '2026-09-21T16:30:00.000Z'),
  ('demo-spk-4', 'demo-pj-8', 'DEMO-SPK-0004', 'Universitas Harapan Demo', 1, 'SELESAI', 'NORMAL', '2026-09-28', NULL, 'demo-usr-kasir', '2026-09-27T11:00:00.000Z', '2026-09-27T14:00:00.000Z', '2026-09-27T16:30:00.000Z'),
  ('demo-spk-5', 'demo-pj-10', 'DEMO-SPK-0005', 'Hotel Puncak Indah', 2, 'SELESAI', 'TINGGI', '2026-10-09', NULL, 'demo-usr-kasir', '2026-10-07T11:00:00.000Z', '2026-10-07T14:00:00.000Z', '2026-10-07T16:30:00.000Z'),
  ('demo-spk-6', 'demo-pj-12', 'DEMO-SPK-0006', 'Studio Arsitek Ruang', 2, 'SELESAI', 'NORMAL', '2026-10-14', NULL, 'demo-usr-kasir', '2026-10-12T11:00:00.000Z', '2026-10-12T14:00:00.000Z', '2026-10-12T16:30:00.000Z'),
  ('demo-spk-7', 'demo-pj-14', 'DEMO-SPK-0007', 'CV Nusantara Kreatif', 1, 'SELESAI', 'NORMAL', '2026-10-20', NULL, 'demo-usr-kasir', '2026-10-18T11:00:00.000Z', '2026-10-18T14:00:00.000Z', '2026-10-18T16:30:00.000Z'),
  ('demo-spk-8', 'demo-pj-16', 'DEMO-SPK-0008', 'Kopi Senja Bersama', 2, 'SELESAI', 'NORMAL', '2026-10-25', NULL, 'demo-usr-kasir', '2026-10-23T11:00:00.000Z', '2026-10-23T14:00:00.000Z', '2026-10-23T16:30:00.000Z'),
  ('demo-spk-9', 'demo-pj-18', 'DEMO-SPK-0009', 'Klinik Sehat Prima', 2, 'SELESAI', 'NORMAL', '2026-10-28', NULL, 'demo-usr-kasir', '2026-10-29T11:00:00.000Z', '2026-10-29T14:00:00.000Z', '2026-10-29T16:30:00.000Z'),
  ('demo-spk-10', 'demo-pj-20', 'DEMO-SPK-0010', 'Rina Lestari', 1, 'SELESAI', 'TINGGI', '2026-11-07', NULL, 'demo-usr-kasir', '2026-11-05T11:00:00.000Z', '2026-11-05T14:00:00.000Z', '2026-11-05T16:30:00.000Z'),
  ('demo-spk-11', 'demo-pj-22', 'DEMO-SPK-0011', 'Toko Roti Harmoni', 2, 'SELESAI', 'NORMAL', '2026-11-12', NULL, 'demo-usr-kasir', '2026-11-10T11:00:00.000Z', '2026-11-10T14:00:00.000Z', '2026-11-10T16:30:00.000Z'),
  ('demo-spk-12', 'demo-pj-24', 'DEMO-SPK-0012', 'Bima Saputra', 2, 'SELESAI', 'NORMAL', '2026-11-17', NULL, 'demo-usr-kasir', '2026-11-15T11:00:00.000Z', '2026-11-15T14:00:00.000Z', '2026-11-15T16:30:00.000Z'),
  ('demo-spk-13', 'demo-pj-26', 'DEMO-SPK-0013', 'Pelanggan Umum', 1, 'SELESAI', 'NORMAL', '2026-11-22', NULL, 'demo-usr-kasir', '2026-11-20T11:00:00.000Z', '2026-11-20T14:00:00.000Z', '2026-11-20T16:30:00.000Z'),
  ('demo-spk-14', 'demo-pj-28', 'DEMO-SPK-0014', 'PT Sentosa Properti', 2, 'SELESAI', 'NORMAL', '2026-11-26', NULL, 'demo-usr-kasir', '2026-11-24T11:00:00.000Z', '2026-11-24T14:00:00.000Z', '2026-11-24T16:30:00.000Z'),
  ('demo-spk-15', 'demo-pj-30', 'DEMO-SPK-0015', 'Andi Wijaya', 2, 'SELESAI', 'TINGGI', '2026-11-28', NULL, 'demo-usr-kasir', '2026-11-28T11:00:00.000Z', '2026-11-28T14:00:00.000Z', '2026-11-28T16:30:00.000Z'),
  ('demo-spk-16', 'demo-pj-31', 'DEMO-SPK-0016', 'Klinik Sehat Prima', 2, 'PROSES', 'NORMAL', '2026-12-03', NULL, 'demo-usr-kasir', '2026-12-01T11:00:00.000Z', '2026-12-01T14:00:00.000Z', NULL),
  ('demo-spk-17', 'demo-pj-32', 'DEMO-SPK-0017', 'EO Gemilang Acara', 1, 'FINISHING', 'NORMAL', '2026-12-04', NULL, 'demo-usr-kasir', '2026-12-02T11:00:00.000Z', '2026-12-02T14:00:00.000Z', NULL),
  ('demo-spk-18', 'demo-pj-33', 'DEMO-SPK-0018', 'Rina Lestari', 2, 'SIAP_AMBIL', 'NORMAL', '2026-12-05', NULL, 'demo-usr-kasir', '2026-12-03T11:00:00.000Z', '2026-12-03T14:00:00.000Z', NULL),
  ('demo-spk-19', 'demo-pj-34', 'DEMO-SPK-0019', 'Universitas Harapan Demo', 2, 'SELESAI', 'NORMAL', '2026-12-06', NULL, 'demo-usr-kasir', '2026-12-04T11:00:00.000Z', '2026-12-04T14:00:00.000Z', '2026-12-04T16:30:00.000Z'),
  ('demo-spk-20', 'demo-pj-35', 'DEMO-SPK-0020', 'Toko Roti Harmoni', 2, 'SUDAH_DIAMBIL', 'TINGGI', '2026-12-07', NULL, 'demo-usr-kasir', '2026-12-05T11:00:00.000Z', '2026-12-05T14:00:00.000Z', '2026-12-05T16:30:00.000Z'),
  ('demo-spk-21', 'demo-pj-36', 'DEMO-SPK-0021', 'Hotel Puncak Indah', 2, 'MENUNGGU', 'NORMAL', '2026-12-08', NULL, 'demo-usr-kasir', '2026-12-06T11:00:00.000Z', '2026-12-06T14:00:00.000Z', NULL),
  ('demo-spk-22', 'demo-pj-37', 'DEMO-SPK-0022', 'Bima Saputra', 2, 'PROSES', 'NORMAL', '2026-12-10', NULL, 'demo-usr-kasir', '2026-12-08T11:00:00.000Z', '2026-12-08T14:00:00.000Z', NULL),
  ('demo-spk-23', 'demo-pj-38', 'DEMO-SPK-0023', 'Studio Arsitek Ruang', 1, 'FINISHING', 'NORMAL', '2026-12-11', NULL, 'demo-usr-kasir', '2026-12-09T11:00:00.000Z', '2026-12-09T14:00:00.000Z', NULL),
  ('demo-spk-24', 'demo-pj-39', 'DEMO-SPK-0024', 'Pelanggan Umum', 2, 'SIAP_AMBIL', 'NORMAL', '2026-12-12', NULL, 'demo-usr-kasir', '2026-12-10T11:00:00.000Z', '2026-12-10T14:00:00.000Z', NULL),
  ('demo-spk-25', 'demo-pj-40', 'DEMO-SPK-0025', 'CV Nusantara Kreatif', 2, 'SELESAI', 'TINGGI', '2026-12-13', NULL, 'demo-usr-kasir', '2026-12-11T11:00:00.000Z', '2026-12-11T14:00:00.000Z', '2026-12-11T16:30:00.000Z'),
  ('demo-spk-26', 'demo-pj-41', 'DEMO-SPK-0026', 'PT Sentosa Properti', 2, 'SUDAH_DIAMBIL', 'NORMAL', '2026-12-15', NULL, 'demo-usr-kasir', '2026-12-13T11:00:00.000Z', '2026-12-13T14:00:00.000Z', '2026-12-13T16:30:00.000Z'),
  ('demo-spk-27', 'demo-pj-42', 'DEMO-SPK-0027', 'Kopi Senja Bersama', 2, 'MENUNGGU', 'NORMAL', '2026-12-16', NULL, 'demo-usr-kasir', '2026-12-14T11:00:00.000Z', '2026-12-14T14:00:00.000Z', NULL),
  ('demo-spk-28', 'demo-pj-43', 'DEMO-SPK-0028', 'Andi Wijaya', 2, 'PROSES', 'NORMAL', '2026-12-17', NULL, 'demo-usr-kasir', '2026-12-15T11:00:00.000Z', '2026-12-15T14:00:00.000Z', NULL),
  ('demo-spk-29', 'demo-pj-44', 'DEMO-SPK-0029', 'Klinik Sehat Prima', 1, 'FINISHING', 'NORMAL', '2026-12-19', NULL, 'demo-usr-kasir', '2026-12-17T11:00:00.000Z', '2026-12-17T14:00:00.000Z', NULL),
  ('demo-spk-30', 'demo-pj-45', 'DEMO-SPK-0030', 'EO Gemilang Acara', 2, 'SIAP_AMBIL', 'TINGGI', '2026-12-20', NULL, 'demo-usr-kasir', '2026-12-18T11:00:00.000Z', '2026-12-18T14:00:00.000Z', NULL),
  ('demo-spk-31', 'demo-pj-46', 'DEMO-SPK-0031', 'Rina Lestari', 2, 'SELESAI', 'NORMAL', '2026-12-21', NULL, 'demo-usr-kasir', '2026-12-19T11:00:00.000Z', '2026-12-19T14:00:00.000Z', '2026-12-19T16:30:00.000Z'),
  ('demo-spk-32', 'demo-pj-47', 'DEMO-SPK-0032', 'Universitas Harapan Demo', 2, 'SUDAH_DIAMBIL', 'NORMAL', '2026-12-23', NULL, 'demo-usr-kasir', '2026-12-21T11:00:00.000Z', '2026-12-21T14:00:00.000Z', '2026-12-21T16:30:00.000Z'),
  ('demo-spk-33', 'demo-pj-48', 'DEMO-SPK-0033', 'Toko Roti Harmoni', 2, 'MENUNGGU', 'NORMAL', '2026-12-24', NULL, 'demo-usr-kasir', '2026-12-22T11:00:00.000Z', '2026-12-22T14:00:00.000Z', NULL),
  ('demo-spk-34', 'demo-pj-49', 'DEMO-SPK-0034', 'Hotel Puncak Indah', 2, 'PROSES', 'NORMAL', '2026-12-25', NULL, 'demo-usr-kasir', '2026-12-23T11:00:00.000Z', '2026-12-23T14:00:00.000Z', NULL),
  ('demo-spk-35', 'demo-pj-50', 'DEMO-SPK-0035', 'Bima Saputra', 1, 'FINISHING', 'TINGGI', '2026-12-26', NULL, 'demo-usr-kasir', '2026-12-24T11:00:00.000Z', '2026-12-24T14:00:00.000Z', NULL),
  ('demo-spk-36', 'demo-pj-51', 'DEMO-SPK-0036', 'Studio Arsitek Ruang', 2, 'SIAP_AMBIL', 'NORMAL', '2026-12-28', NULL, 'demo-usr-kasir', '2026-12-26T11:00:00.000Z', '2026-12-26T14:00:00.000Z', NULL),
  ('demo-spk-37', 'demo-pj-52', 'DEMO-SPK-0037', 'Pelanggan Umum', 2, 'SELESAI', 'NORMAL', '2026-12-28', NULL, 'demo-usr-kasir', '2026-12-27T11:00:00.000Z', '2026-12-27T14:00:00.000Z', '2026-12-27T16:30:00.000Z');

-- item_produksi (65 baris)
INSERT INTO "demo"."item_produksi" ("id", "order_produksi_id", "item_penjualan_id", "barang_nama", "jumlah", "nama_satuan", "panjang", "lebar", "keterangan_dimensi", "status", "operator_id", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-spk-1-it-1', 'demo-spk-1', 'demo-pj-2-it-1', 'Stiker Vinyl Meteran', 12, 'm²', 4, 1.5, '1.5m × 4m', 'SELESAI', 'demo-usr-operator', '2026-09-09T11:00:00.000Z', '2026-09-09T14:00:00.000Z'),
  ('demo-spk-2-it-1', 'demo-spk-2', 'demo-pj-4-it-1', 'Poster Albatros', 8, 'm²', 3, 1, '1m × 3m', 'SELESAI', 'demo-usr-operator', '2026-09-15T11:00:00.000Z', '2026-09-15T14:00:00.000Z'),
  ('demo-spk-2-it-2', 'demo-spk-2', 'demo-pj-4-it-2', 'Stand Roll-Up 60x160', 1, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-09-15T11:00:00.000Z', '2026-09-15T14:00:00.000Z'),
  ('demo-spk-3-it-1', 'demo-spk-3', 'demo-pj-6-it-1', 'Banner Flexi 280', 20, 'm²', 6, 2, '2m × 6m', 'SELESAI', 'demo-usr-operator', '2026-09-21T11:00:00.000Z', '2026-09-21T14:00:00.000Z'),
  ('demo-spk-3-it-2', 'demo-spk-3', 'demo-pj-6-it-2', 'X-Banner 60x160', 2, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-09-21T11:00:00.000Z', '2026-09-21T14:00:00.000Z'),
  ('demo-spk-4-it-1', 'demo-spk-4', 'demo-pj-8-it-1', 'Stiker Vinyl Meteran', 12, 'm²', 4, 1.5, '1.5m × 4m', 'SELESAI', 'demo-usr-operator', '2026-09-27T11:00:00.000Z', '2026-09-27T14:00:00.000Z'),
  ('demo-spk-5-it-1', 'demo-spk-5', 'demo-pj-10-it-1', 'Poster Albatros', 8, 'm²', 3, 1, '1m × 3m', 'SELESAI', 'demo-usr-operator', '2026-10-07T11:00:00.000Z', '2026-10-07T14:00:00.000Z'),
  ('demo-spk-5-it-2', 'demo-spk-5', 'demo-pj-10-it-2', 'Stand Roll-Up 60x160', 1, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-10-07T11:00:00.000Z', '2026-10-07T14:00:00.000Z'),
  ('demo-spk-6-it-1', 'demo-spk-6', 'demo-pj-12-it-1', 'Banner Flexi 280', 12, 'm²', 6, 2, '2m × 6m', 'SELESAI', 'demo-usr-operator', '2026-10-12T11:00:00.000Z', '2026-10-12T14:00:00.000Z'),
  ('demo-spk-6-it-2', 'demo-spk-6', 'demo-pj-12-it-2', 'X-Banner 60x160', 2, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-10-12T11:00:00.000Z', '2026-10-12T14:00:00.000Z'),
  ('demo-spk-7-it-1', 'demo-spk-7', 'demo-pj-14-it-1', 'Stiker Vinyl Meteran', 12, 'm²', 4, 1.5, '1.5m × 4m', 'SELESAI', 'demo-usr-operator', '2026-10-18T11:00:00.000Z', '2026-10-18T14:00:00.000Z'),
  ('demo-spk-8-it-1', 'demo-spk-8', 'demo-pj-16-it-1', 'Poster Albatros', 8, 'm²', 3, 1, '1m × 3m', 'SELESAI', 'demo-usr-operator', '2026-10-23T11:00:00.000Z', '2026-10-23T14:00:00.000Z'),
  ('demo-spk-8-it-2', 'demo-spk-8', 'demo-pj-16-it-2', 'Stand Roll-Up 60x160', 1, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-10-23T11:00:00.000Z', '2026-10-23T14:00:00.000Z'),
  ('demo-spk-9-it-1', 'demo-spk-9', 'demo-pj-18-it-1', 'Banner Flexi 280', 20, 'm²', 6, 2, '2m × 6m', 'SELESAI', 'demo-usr-operator', '2026-10-29T11:00:00.000Z', '2026-10-29T14:00:00.000Z'),
  ('demo-spk-9-it-2', 'demo-spk-9', 'demo-pj-18-it-2', 'X-Banner 60x160', 2, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-10-29T11:00:00.000Z', '2026-10-29T14:00:00.000Z'),
  ('demo-spk-10-it-1', 'demo-spk-10', 'demo-pj-20-it-1', 'Stiker Vinyl Meteran', 12, 'm²', 4, 1.5, '1.5m × 4m', 'SELESAI', 'demo-usr-operator', '2026-11-05T11:00:00.000Z', '2026-11-05T14:00:00.000Z'),
  ('demo-spk-11-it-1', 'demo-spk-11', 'demo-pj-22-it-1', 'Poster Albatros', 8, 'm²', 3, 1, '1m × 3m', 'SELESAI', 'demo-usr-operator', '2026-11-10T11:00:00.000Z', '2026-11-10T14:00:00.000Z'),
  ('demo-spk-11-it-2', 'demo-spk-11', 'demo-pj-22-it-2', 'Stand Roll-Up 60x160', 1, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-11-10T11:00:00.000Z', '2026-11-10T14:00:00.000Z'),
  ('demo-spk-12-it-1', 'demo-spk-12', 'demo-pj-24-it-1', 'Banner Flexi 280', 12, 'm²', 6, 2, '2m × 6m', 'SELESAI', 'demo-usr-operator', '2026-11-15T11:00:00.000Z', '2026-11-15T14:00:00.000Z'),
  ('demo-spk-12-it-2', 'demo-spk-12', 'demo-pj-24-it-2', 'X-Banner 60x160', 2, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-11-15T11:00:00.000Z', '2026-11-15T14:00:00.000Z'),
  ('demo-spk-13-it-1', 'demo-spk-13', 'demo-pj-26-it-1', 'Stiker Vinyl Meteran', 12, 'm²', 4, 1.5, '1.5m × 4m', 'SELESAI', 'demo-usr-operator', '2026-11-20T11:00:00.000Z', '2026-11-20T14:00:00.000Z'),
  ('demo-spk-14-it-1', 'demo-spk-14', 'demo-pj-28-it-1', 'Poster Albatros', 8, 'm²', 3, 1, '1m × 3m', 'SELESAI', 'demo-usr-operator', '2026-11-24T11:00:00.000Z', '2026-11-24T14:00:00.000Z'),
  ('demo-spk-14-it-2', 'demo-spk-14', 'demo-pj-28-it-2', 'Stand Roll-Up 60x160', 1, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-11-24T11:00:00.000Z', '2026-11-24T14:00:00.000Z'),
  ('demo-spk-15-it-1', 'demo-spk-15', 'demo-pj-30-it-1', 'Banner Flexi 280', 20, 'm²', 6, 2, '2m × 6m', 'SELESAI', 'demo-usr-operator', '2026-11-28T11:00:00.000Z', '2026-11-28T14:00:00.000Z'),
  ('demo-spk-15-it-2', 'demo-spk-15', 'demo-pj-30-it-2', 'X-Banner 60x160', 2, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-11-28T11:00:00.000Z', '2026-11-28T14:00:00.000Z'),
  ('demo-spk-16-it-1', 'demo-spk-16', 'demo-pj-31-it-1', 'Banner Flexi Korea 340', 15, 'm²', 5, 2, '2m × 5m', 'PROSES', 'demo-usr-operator', '2026-12-01T11:00:00.000Z', '2026-12-01T14:00:00.000Z'),
  ('demo-spk-16-it-2', 'demo-spk-16', 'demo-pj-31-it-2', 'Jasa Desain', 1, 'jam', NULL, NULL, NULL, 'PROSES', 'demo-usr-operator', '2026-12-01T11:00:00.000Z', '2026-12-01T14:00:00.000Z'),
  ('demo-spk-17-it-1', 'demo-spk-17', 'demo-pj-32-it-1', 'Stiker Vinyl Meteran', 12, 'm²', 4, 1.5, '1.5m × 4m', 'FINISHING', 'demo-usr-operator', '2026-12-02T11:00:00.000Z', '2026-12-02T14:00:00.000Z'),
  ('demo-spk-18-it-1', 'demo-spk-18', 'demo-pj-33-it-1', 'Cetak Brosur A3+', 150, 'lembar', NULL, NULL, NULL, 'SIAP_AMBIL', 'demo-usr-operator', '2026-12-03T11:00:00.000Z', '2026-12-03T14:00:00.000Z'),
  ('demo-spk-18-it-2', 'demo-spk-18', 'demo-pj-33-it-2', 'Kartu Nama (100 lbr)', 4, 'box', NULL, NULL, NULL, 'SIAP_AMBIL', 'demo-usr-operator', '2026-12-03T11:00:00.000Z', '2026-12-03T14:00:00.000Z'),
  ('demo-spk-19-it-1', 'demo-spk-19', 'demo-pj-34-it-1', 'Poster Albatros', 8, 'm²', 3, 1, '1m × 3m', 'SELESAI', 'demo-usr-operator', '2026-12-04T11:00:00.000Z', '2026-12-04T14:00:00.000Z'),
  ('demo-spk-19-it-2', 'demo-spk-19', 'demo-pj-34-it-2', 'Stand Roll-Up 60x160', 1, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-12-04T11:00:00.000Z', '2026-12-04T14:00:00.000Z'),
  ('demo-spk-20-it-1', 'demo-spk-20', 'demo-pj-35-it-1', 'Paket Roll-Up 60x160', 1, 'set', NULL, NULL, NULL, 'SUDAH_DIAMBIL', 'demo-usr-operator', '2026-12-05T11:00:00.000Z', '2026-12-05T14:00:00.000Z'),
  ('demo-spk-20-it-2', 'demo-spk-20', 'demo-pj-35-it-2', 'Kartu Nama (100 lbr)', 5, 'box', NULL, NULL, NULL, 'SUDAH_DIAMBIL', 'demo-usr-operator', '2026-12-05T11:00:00.000Z', '2026-12-05T14:00:00.000Z'),
  ('demo-spk-21-it-1', 'demo-spk-21', 'demo-pj-36-it-1', 'Banner Flexi 280', 12, 'm²', 6, 2, '2m × 6m', 'MENUNGGU', 'demo-usr-operator', '2026-12-06T11:00:00.000Z', '2026-12-06T14:00:00.000Z'),
  ('demo-spk-21-it-2', 'demo-spk-21', 'demo-pj-36-it-2', 'X-Banner 60x160', 2, 'pcs', NULL, NULL, NULL, 'MENUNGGU', 'demo-usr-operator', '2026-12-06T11:00:00.000Z', '2026-12-06T14:00:00.000Z'),
  ('demo-spk-22-it-1', 'demo-spk-22', 'demo-pj-37-it-1', 'Banner Flexi Korea 340', 15, 'm²', 5, 2, '2m × 5m', 'PROSES', 'demo-usr-operator', '2026-12-08T11:00:00.000Z', '2026-12-08T14:00:00.000Z'),
  ('demo-spk-22-it-2', 'demo-spk-22', 'demo-pj-37-it-2', 'Jasa Desain', 1, 'jam', NULL, NULL, NULL, 'PROSES', 'demo-usr-operator', '2026-12-08T11:00:00.000Z', '2026-12-08T14:00:00.000Z'),
  ('demo-spk-23-it-1', 'demo-spk-23', 'demo-pj-38-it-1', 'Stiker Vinyl Meteran', 12, 'm²', 4, 1.5, '1.5m × 4m', 'FINISHING', 'demo-usr-operator', '2026-12-09T11:00:00.000Z', '2026-12-09T14:00:00.000Z'),
  ('demo-spk-24-it-1', 'demo-spk-24', 'demo-pj-39-it-1', 'Cetak Brosur A3+', 250, 'lembar', NULL, NULL, NULL, 'SIAP_AMBIL', 'demo-usr-operator', '2026-12-10T11:00:00.000Z', '2026-12-10T14:00:00.000Z'),
  ('demo-spk-24-it-2', 'demo-spk-24', 'demo-pj-39-it-2', 'Kartu Nama (100 lbr)', 4, 'box', NULL, NULL, NULL, 'SIAP_AMBIL', 'demo-usr-operator', '2026-12-10T11:00:00.000Z', '2026-12-10T14:00:00.000Z'),
  ('demo-spk-25-it-1', 'demo-spk-25', 'demo-pj-40-it-1', 'Poster Albatros', 8, 'm²', 3, 1, '1m × 3m', 'SELESAI', 'demo-usr-operator', '2026-12-11T11:00:00.000Z', '2026-12-11T14:00:00.000Z'),
  ('demo-spk-25-it-2', 'demo-spk-25', 'demo-pj-40-it-2', 'Stand Roll-Up 60x160', 1, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-12-11T11:00:00.000Z', '2026-12-11T14:00:00.000Z'),
  ('demo-spk-26-it-1', 'demo-spk-26', 'demo-pj-41-it-1', 'Paket Roll-Up 60x160', 1, 'set', NULL, NULL, NULL, 'SUDAH_DIAMBIL', 'demo-usr-operator', '2026-12-13T11:00:00.000Z', '2026-12-13T14:00:00.000Z'),
  ('demo-spk-26-it-2', 'demo-spk-26', 'demo-pj-41-it-2', 'Kartu Nama (100 lbr)', 5, 'box', NULL, NULL, NULL, 'SUDAH_DIAMBIL', 'demo-usr-operator', '2026-12-13T11:00:00.000Z', '2026-12-13T14:00:00.000Z'),
  ('demo-spk-27-it-1', 'demo-spk-27', 'demo-pj-42-it-1', 'Banner Flexi 280', 20, 'm²', 6, 2, '2m × 6m', 'MENUNGGU', 'demo-usr-operator', '2026-12-14T11:00:00.000Z', '2026-12-14T14:00:00.000Z'),
  ('demo-spk-27-it-2', 'demo-spk-27', 'demo-pj-42-it-2', 'X-Banner 60x160', 2, 'pcs', NULL, NULL, NULL, 'MENUNGGU', 'demo-usr-operator', '2026-12-14T11:00:00.000Z', '2026-12-14T14:00:00.000Z'),
  ('demo-spk-28-it-1', 'demo-spk-28', 'demo-pj-43-it-1', 'Banner Flexi Korea 340', 15, 'm²', 5, 2, '2m × 5m', 'PROSES', 'demo-usr-operator', '2026-12-15T11:00:00.000Z', '2026-12-15T14:00:00.000Z'),
  ('demo-spk-28-it-2', 'demo-spk-28', 'demo-pj-43-it-2', 'Jasa Desain', 1, 'jam', NULL, NULL, NULL, 'PROSES', 'demo-usr-operator', '2026-12-15T11:00:00.000Z', '2026-12-15T14:00:00.000Z'),
  ('demo-spk-29-it-1', 'demo-spk-29', 'demo-pj-44-it-1', 'Stiker Vinyl Meteran', 12, 'm²', 4, 1.5, '1.5m × 4m', 'FINISHING', 'demo-usr-operator', '2026-12-17T11:00:00.000Z', '2026-12-17T14:00:00.000Z'),
  ('demo-spk-30-it-1', 'demo-spk-30', 'demo-pj-45-it-1', 'Cetak Brosur A3+', 150, 'lembar', NULL, NULL, NULL, 'SIAP_AMBIL', 'demo-usr-operator', '2026-12-18T11:00:00.000Z', '2026-12-18T14:00:00.000Z'),
  ('demo-spk-30-it-2', 'demo-spk-30', 'demo-pj-45-it-2', 'Kartu Nama (100 lbr)', 4, 'box', NULL, NULL, NULL, 'SIAP_AMBIL', 'demo-usr-operator', '2026-12-18T11:00:00.000Z', '2026-12-18T14:00:00.000Z'),
  ('demo-spk-31-it-1', 'demo-spk-31', 'demo-pj-46-it-1', 'Poster Albatros', 8, 'm²', 3, 1, '1m × 3m', 'SELESAI', 'demo-usr-operator', '2026-12-19T11:00:00.000Z', '2026-12-19T14:00:00.000Z'),
  ('demo-spk-31-it-2', 'demo-spk-31', 'demo-pj-46-it-2', 'Stand Roll-Up 60x160', 1, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-12-19T11:00:00.000Z', '2026-12-19T14:00:00.000Z'),
  ('demo-spk-32-it-1', 'demo-spk-32', 'demo-pj-47-it-1', 'Paket Roll-Up 60x160', 1, 'set', NULL, NULL, NULL, 'SUDAH_DIAMBIL', 'demo-usr-operator', '2026-12-21T11:00:00.000Z', '2026-12-21T14:00:00.000Z'),
  ('demo-spk-32-it-2', 'demo-spk-32', 'demo-pj-47-it-2', 'Kartu Nama (100 lbr)', 5, 'box', NULL, NULL, NULL, 'SUDAH_DIAMBIL', 'demo-usr-operator', '2026-12-21T11:00:00.000Z', '2026-12-21T14:00:00.000Z'),
  ('demo-spk-33-it-1', 'demo-spk-33', 'demo-pj-48-it-1', 'Banner Flexi 280', 12, 'm²', 6, 2, '2m × 6m', 'MENUNGGU', 'demo-usr-operator', '2026-12-22T11:00:00.000Z', '2026-12-22T14:00:00.000Z'),
  ('demo-spk-33-it-2', 'demo-spk-33', 'demo-pj-48-it-2', 'X-Banner 60x160', 2, 'pcs', NULL, NULL, NULL, 'MENUNGGU', 'demo-usr-operator', '2026-12-22T11:00:00.000Z', '2026-12-22T14:00:00.000Z'),
  ('demo-spk-34-it-1', 'demo-spk-34', 'demo-pj-49-it-1', 'Banner Flexi Korea 340', 15, 'm²', 5, 2, '2m × 5m', 'PROSES', 'demo-usr-operator', '2026-12-23T11:00:00.000Z', '2026-12-23T14:00:00.000Z'),
  ('demo-spk-34-it-2', 'demo-spk-34', 'demo-pj-49-it-2', 'Jasa Desain', 1, 'jam', NULL, NULL, NULL, 'PROSES', 'demo-usr-operator', '2026-12-23T11:00:00.000Z', '2026-12-23T14:00:00.000Z'),
  ('demo-spk-35-it-1', 'demo-spk-35', 'demo-pj-50-it-1', 'Stiker Vinyl Meteran', 12, 'm²', 4, 1.5, '1.5m × 4m', 'FINISHING', 'demo-usr-operator', '2026-12-24T11:00:00.000Z', '2026-12-24T14:00:00.000Z'),
  ('demo-spk-36-it-1', 'demo-spk-36', 'demo-pj-51-it-1', 'Cetak Brosur A3+', 250, 'lembar', NULL, NULL, NULL, 'SIAP_AMBIL', 'demo-usr-operator', '2026-12-26T11:00:00.000Z', '2026-12-26T14:00:00.000Z'),
  ('demo-spk-36-it-2', 'demo-spk-36', 'demo-pj-51-it-2', 'Kartu Nama (100 lbr)', 4, 'box', NULL, NULL, NULL, 'SIAP_AMBIL', 'demo-usr-operator', '2026-12-26T11:00:00.000Z', '2026-12-26T14:00:00.000Z'),
  ('demo-spk-37-it-1', 'demo-spk-37', 'demo-pj-52-it-1', 'Poster Albatros', 8, 'm²', 3, 1, '1m × 3m', 'SELESAI', 'demo-usr-operator', '2026-12-27T11:00:00.000Z', '2026-12-27T14:00:00.000Z'),
  ('demo-spk-37-it-2', 'demo-spk-37', 'demo-pj-52-it-2', 'Stand Roll-Up 60x160', 1, 'pcs', NULL, NULL, NULL, 'SELESAI', 'demo-usr-operator', '2026-12-27T11:00:00.000Z', '2026-12-27T14:00:00.000Z');

-- item_finishing (65 baris)
INSERT INTO "demo"."item_finishing" ("id", "item_produksi_id", "jenis_finishing", "keterangan", "status", "operator_id", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-spk-1-it-1-fin-1', 'demo-spk-1-it-1', 'Laminasi Doff', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-09-09T12:00:00.000Z', '2026-09-09T14:00:00.000Z'),
  ('demo-spk-2-it-1-fin-1', 'demo-spk-2-it-1', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-09-15T12:00:00.000Z', '2026-09-15T14:00:00.000Z'),
  ('demo-spk-2-it-2-fin-1', 'demo-spk-2-it-2', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-09-15T12:00:00.000Z', '2026-09-15T14:00:00.000Z'),
  ('demo-spk-3-it-1-fin-1', 'demo-spk-3-it-1', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-09-21T12:00:00.000Z', '2026-09-21T14:00:00.000Z'),
  ('demo-spk-3-it-2-fin-1', 'demo-spk-3-it-2', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-09-21T12:00:00.000Z', '2026-09-21T14:00:00.000Z'),
  ('demo-spk-4-it-1-fin-1', 'demo-spk-4-it-1', 'Laminasi Doff', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-09-27T12:00:00.000Z', '2026-09-27T14:00:00.000Z'),
  ('demo-spk-5-it-1-fin-1', 'demo-spk-5-it-1', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-10-07T12:00:00.000Z', '2026-10-07T14:00:00.000Z'),
  ('demo-spk-5-it-2-fin-1', 'demo-spk-5-it-2', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-10-07T12:00:00.000Z', '2026-10-07T14:00:00.000Z'),
  ('demo-spk-6-it-1-fin-1', 'demo-spk-6-it-1', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-10-12T12:00:00.000Z', '2026-10-12T14:00:00.000Z'),
  ('demo-spk-6-it-2-fin-1', 'demo-spk-6-it-2', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-10-12T12:00:00.000Z', '2026-10-12T14:00:00.000Z'),
  ('demo-spk-7-it-1-fin-1', 'demo-spk-7-it-1', 'Laminasi Doff', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-10-18T12:00:00.000Z', '2026-10-18T14:00:00.000Z'),
  ('demo-spk-8-it-1-fin-1', 'demo-spk-8-it-1', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-10-23T12:00:00.000Z', '2026-10-23T14:00:00.000Z'),
  ('demo-spk-8-it-2-fin-1', 'demo-spk-8-it-2', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-10-23T12:00:00.000Z', '2026-10-23T14:00:00.000Z'),
  ('demo-spk-9-it-1-fin-1', 'demo-spk-9-it-1', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-10-29T12:00:00.000Z', '2026-10-29T14:00:00.000Z'),
  ('demo-spk-9-it-2-fin-1', 'demo-spk-9-it-2', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-10-29T12:00:00.000Z', '2026-10-29T14:00:00.000Z'),
  ('demo-spk-10-it-1-fin-1', 'demo-spk-10-it-1', 'Laminasi Doff', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-11-05T12:00:00.000Z', '2026-11-05T14:00:00.000Z'),
  ('demo-spk-11-it-1-fin-1', 'demo-spk-11-it-1', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-11-10T12:00:00.000Z', '2026-11-10T14:00:00.000Z'),
  ('demo-spk-11-it-2-fin-1', 'demo-spk-11-it-2', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-11-10T12:00:00.000Z', '2026-11-10T14:00:00.000Z'),
  ('demo-spk-12-it-1-fin-1', 'demo-spk-12-it-1', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-11-15T12:00:00.000Z', '2026-11-15T14:00:00.000Z'),
  ('demo-spk-12-it-2-fin-1', 'demo-spk-12-it-2', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-11-15T12:00:00.000Z', '2026-11-15T14:00:00.000Z'),
  ('demo-spk-13-it-1-fin-1', 'demo-spk-13-it-1', 'Laminasi Doff', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-11-20T12:00:00.000Z', '2026-11-20T14:00:00.000Z'),
  ('demo-spk-14-it-1-fin-1', 'demo-spk-14-it-1', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-11-24T12:00:00.000Z', '2026-11-24T14:00:00.000Z'),
  ('demo-spk-14-it-2-fin-1', 'demo-spk-14-it-2', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-11-24T12:00:00.000Z', '2026-11-24T14:00:00.000Z'),
  ('demo-spk-15-it-1-fin-1', 'demo-spk-15-it-1', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-11-28T12:00:00.000Z', '2026-11-28T14:00:00.000Z'),
  ('demo-spk-15-it-2-fin-1', 'demo-spk-15-it-2', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-11-28T12:00:00.000Z', '2026-11-28T14:00:00.000Z'),
  ('demo-spk-16-it-1-fin-1', 'demo-spk-16-it-1', 'Lipat Keliling + Lem', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-01T12:00:00.000Z', '2026-12-01T14:00:00.000Z'),
  ('demo-spk-16-it-2-fin-1', 'demo-spk-16-it-2', 'Lipat Keliling + Lem', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-01T12:00:00.000Z', '2026-12-01T14:00:00.000Z'),
  ('demo-spk-17-it-1-fin-1', 'demo-spk-17-it-1', 'Laminasi Doff', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-02T12:00:00.000Z', '2026-12-02T14:00:00.000Z'),
  ('demo-spk-18-it-1-fin-1', 'demo-spk-18-it-1', 'Laminasi Glossy', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-03T12:00:00.000Z', '2026-12-03T14:00:00.000Z'),
  ('demo-spk-18-it-2-fin-1', 'demo-spk-18-it-2', 'Laminasi Glossy', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-03T12:00:00.000Z', '2026-12-03T14:00:00.000Z'),
  ('demo-spk-19-it-1-fin-1', 'demo-spk-19-it-1', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-04T12:00:00.000Z', '2026-12-04T14:00:00.000Z'),
  ('demo-spk-19-it-2-fin-1', 'demo-spk-19-it-2', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-04T12:00:00.000Z', '2026-12-04T14:00:00.000Z'),
  ('demo-spk-20-it-1-fin-1', 'demo-spk-20-it-1', 'Pasang Selongsong', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-05T12:00:00.000Z', '2026-12-05T14:00:00.000Z'),
  ('demo-spk-20-it-2-fin-1', 'demo-spk-20-it-2', 'Pasang Selongsong', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-05T12:00:00.000Z', '2026-12-05T14:00:00.000Z'),
  ('demo-spk-21-it-1-fin-1', 'demo-spk-21-it-1', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-06T12:00:00.000Z', '2026-12-06T14:00:00.000Z'),
  ('demo-spk-21-it-2-fin-1', 'demo-spk-21-it-2', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-06T12:00:00.000Z', '2026-12-06T14:00:00.000Z'),
  ('demo-spk-22-it-1-fin-1', 'demo-spk-22-it-1', 'Lipat Keliling + Lem', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-08T12:00:00.000Z', '2026-12-08T14:00:00.000Z'),
  ('demo-spk-22-it-2-fin-1', 'demo-spk-22-it-2', 'Lipat Keliling + Lem', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-08T12:00:00.000Z', '2026-12-08T14:00:00.000Z'),
  ('demo-spk-23-it-1-fin-1', 'demo-spk-23-it-1', 'Laminasi Doff', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-09T12:00:00.000Z', '2026-12-09T14:00:00.000Z'),
  ('demo-spk-24-it-1-fin-1', 'demo-spk-24-it-1', 'Laminasi Glossy', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-10T12:00:00.000Z', '2026-12-10T14:00:00.000Z'),
  ('demo-spk-24-it-2-fin-1', 'demo-spk-24-it-2', 'Laminasi Glossy', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-10T12:00:00.000Z', '2026-12-10T14:00:00.000Z'),
  ('demo-spk-25-it-1-fin-1', 'demo-spk-25-it-1', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-11T12:00:00.000Z', '2026-12-11T14:00:00.000Z'),
  ('demo-spk-25-it-2-fin-1', 'demo-spk-25-it-2', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-11T12:00:00.000Z', '2026-12-11T14:00:00.000Z'),
  ('demo-spk-26-it-1-fin-1', 'demo-spk-26-it-1', 'Pasang Selongsong', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-13T12:00:00.000Z', '2026-12-13T14:00:00.000Z'),
  ('demo-spk-26-it-2-fin-1', 'demo-spk-26-it-2', 'Pasang Selongsong', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-13T12:00:00.000Z', '2026-12-13T14:00:00.000Z'),
  ('demo-spk-27-it-1-fin-1', 'demo-spk-27-it-1', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-14T12:00:00.000Z', '2026-12-14T14:00:00.000Z'),
  ('demo-spk-27-it-2-fin-1', 'demo-spk-27-it-2', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-14T12:00:00.000Z', '2026-12-14T14:00:00.000Z'),
  ('demo-spk-28-it-1-fin-1', 'demo-spk-28-it-1', 'Lipat Keliling + Lem', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-15T12:00:00.000Z', '2026-12-15T14:00:00.000Z'),
  ('demo-spk-28-it-2-fin-1', 'demo-spk-28-it-2', 'Lipat Keliling + Lem', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-15T12:00:00.000Z', '2026-12-15T14:00:00.000Z'),
  ('demo-spk-29-it-1-fin-1', 'demo-spk-29-it-1', 'Laminasi Doff', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-17T12:00:00.000Z', '2026-12-17T14:00:00.000Z'),
  ('demo-spk-30-it-1-fin-1', 'demo-spk-30-it-1', 'Laminasi Glossy', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-18T12:00:00.000Z', '2026-12-18T14:00:00.000Z'),
  ('demo-spk-30-it-2-fin-1', 'demo-spk-30-it-2', 'Laminasi Glossy', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-18T12:00:00.000Z', '2026-12-18T14:00:00.000Z'),
  ('demo-spk-31-it-1-fin-1', 'demo-spk-31-it-1', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-19T12:00:00.000Z', '2026-12-19T14:00:00.000Z'),
  ('demo-spk-31-it-2-fin-1', 'demo-spk-31-it-2', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-19T12:00:00.000Z', '2026-12-19T14:00:00.000Z'),
  ('demo-spk-32-it-1-fin-1', 'demo-spk-32-it-1', 'Pasang Selongsong', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-21T12:00:00.000Z', '2026-12-21T14:00:00.000Z'),
  ('demo-spk-32-it-2-fin-1', 'demo-spk-32-it-2', 'Pasang Selongsong', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-21T12:00:00.000Z', '2026-12-21T14:00:00.000Z'),
  ('demo-spk-33-it-1-fin-1', 'demo-spk-33-it-1', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-22T12:00:00.000Z', '2026-12-22T14:00:00.000Z'),
  ('demo-spk-33-it-2-fin-1', 'demo-spk-33-it-2', 'Mata Ayam (4 Sudut)', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-22T12:00:00.000Z', '2026-12-22T14:00:00.000Z'),
  ('demo-spk-34-it-1-fin-1', 'demo-spk-34-it-1', 'Lipat Keliling + Lem', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-23T12:00:00.000Z', '2026-12-23T14:00:00.000Z'),
  ('demo-spk-34-it-2-fin-1', 'demo-spk-34-it-2', 'Lipat Keliling + Lem', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-23T12:00:00.000Z', '2026-12-23T14:00:00.000Z'),
  ('demo-spk-35-it-1-fin-1', 'demo-spk-35-it-1', 'Laminasi Doff', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-24T12:00:00.000Z', '2026-12-24T14:00:00.000Z'),
  ('demo-spk-36-it-1-fin-1', 'demo-spk-36-it-1', 'Laminasi Glossy', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-26T12:00:00.000Z', '2026-12-26T14:00:00.000Z'),
  ('demo-spk-36-it-2-fin-1', 'demo-spk-36-it-2', 'Laminasi Glossy', 'Finishing standar simulasi', 'PROSES', 'demo-usr-operator', '2026-12-26T12:00:00.000Z', '2026-12-26T14:00:00.000Z'),
  ('demo-spk-37-it-1-fin-1', 'demo-spk-37-it-1', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-27T12:00:00.000Z', '2026-12-27T14:00:00.000Z'),
  ('demo-spk-37-it-2-fin-1', 'demo-spk-37-it-2', 'Kiss Cut / Die Cut', 'Finishing standar simulasi', 'SELESAI', 'demo-usr-operator', '2026-12-27T12:00:00.000Z', '2026-12-27T14:00:00.000Z');

-- production_material_consumptions (30 baris)
INSERT INTO "demo"."production_material_consumptions" ("id", "item_produksi_id", "item_penjualan_id", "barang_id", "roll_variant_id", "roll_width_m", "linear_used_m", "area_used_m2", "billed_area_m2", "waste_area_m2", "movement_id", "operator_id", "status", "catatan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pmc-demo-spk-1-it-1', 'demo-spk-1-it-1', 'demo-pj-2-it-1', 'demo-brg-vinyl', 'demo-rv-vin-152', 1.5, 8, 12, 12, 0.4, 'demo-mov-demo-pj-2-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0001', '2026-09-09T13:00:00.000Z', '2026-09-09T13:00:00.000Z'),
  ('demo-pmc-demo-spk-2-it-1', 'demo-spk-2-it-1', 'demo-pj-4-it-1', 'demo-brg-albatros', 'demo-rv-alb-107', 1, 8, 8, 8, 0.4, 'demo-mov-demo-pj-4-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0002', '2026-09-15T13:00:00.000Z', '2026-09-15T13:00:00.000Z'),
  ('demo-pmc-demo-spk-3-it-1', 'demo-spk-3-it-1', 'demo-pj-6-it-1', 'demo-brg-flexi280', 'demo-rv-f280-22', 2, 10, 20, 20, 0.4, 'demo-mov-demo-pj-6-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0003', '2026-09-21T13:00:00.000Z', '2026-09-21T13:00:00.000Z'),
  ('demo-pmc-demo-spk-4-it-1', 'demo-spk-4-it-1', 'demo-pj-8-it-1', 'demo-brg-vinyl', 'demo-rv-vin-152', 1.5, 8, 12, 12, 0.4, 'demo-mov-demo-pj-8-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0004', '2026-09-27T13:00:00.000Z', '2026-09-27T13:00:00.000Z'),
  ('demo-pmc-demo-spk-5-it-1', 'demo-spk-5-it-1', 'demo-pj-10-it-1', 'demo-brg-albatros', 'demo-rv-alb-107', 1, 8, 8, 8, 0.4, 'demo-mov-demo-pj-10-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0005', '2026-10-07T13:00:00.000Z', '2026-10-07T13:00:00.000Z'),
  ('demo-pmc-demo-spk-6-it-1', 'demo-spk-6-it-1', 'demo-pj-12-it-1', 'demo-brg-flexi280', 'demo-rv-f280-22', 2, 6, 12, 12, 0.4, 'demo-mov-demo-pj-12-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0006', '2026-10-12T13:00:00.000Z', '2026-10-12T13:00:00.000Z'),
  ('demo-pmc-demo-spk-7-it-1', 'demo-spk-7-it-1', 'demo-pj-14-it-1', 'demo-brg-vinyl', 'demo-rv-vin-152', 1.5, 8, 12, 12, 0.4, 'demo-mov-demo-pj-14-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0007', '2026-10-18T13:00:00.000Z', '2026-10-18T13:00:00.000Z'),
  ('demo-pmc-demo-spk-8-it-1', 'demo-spk-8-it-1', 'demo-pj-16-it-1', 'demo-brg-albatros', 'demo-rv-alb-107', 1, 8, 8, 8, 0.4, 'demo-mov-demo-pj-16-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0008', '2026-10-23T13:00:00.000Z', '2026-10-23T13:00:00.000Z'),
  ('demo-pmc-demo-spk-9-it-1', 'demo-spk-9-it-1', 'demo-pj-18-it-1', 'demo-brg-flexi280', 'demo-rv-f280-22', 2, 10, 20, 20, 0.4, 'demo-mov-demo-pj-18-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0009', '2026-10-29T13:00:00.000Z', '2026-10-29T13:00:00.000Z'),
  ('demo-pmc-demo-spk-10-it-1', 'demo-spk-10-it-1', 'demo-pj-20-it-1', 'demo-brg-vinyl', 'demo-rv-vin-152', 1.5, 8, 12, 12, 0.4, 'demo-mov-demo-pj-20-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0010', '2026-11-05T13:00:00.000Z', '2026-11-05T13:00:00.000Z'),
  ('demo-pmc-demo-spk-11-it-1', 'demo-spk-11-it-1', 'demo-pj-22-it-1', 'demo-brg-albatros', 'demo-rv-alb-107', 1, 8, 8, 8, 0.4, 'demo-mov-demo-pj-22-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0011', '2026-11-10T13:00:00.000Z', '2026-11-10T13:00:00.000Z'),
  ('demo-pmc-demo-spk-12-it-1', 'demo-spk-12-it-1', 'demo-pj-24-it-1', 'demo-brg-flexi280', 'demo-rv-f280-22', 2, 6, 12, 12, 0.4, 'demo-mov-demo-pj-24-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0012', '2026-11-15T13:00:00.000Z', '2026-11-15T13:00:00.000Z'),
  ('demo-pmc-demo-spk-13-it-1', 'demo-spk-13-it-1', 'demo-pj-26-it-1', 'demo-brg-vinyl', 'demo-rv-vin-152', 1.5, 8, 12, 12, 0.4, 'demo-mov-demo-pj-26-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0013', '2026-11-20T13:00:00.000Z', '2026-11-20T13:00:00.000Z'),
  ('demo-pmc-demo-spk-14-it-1', 'demo-spk-14-it-1', 'demo-pj-28-it-1', 'demo-brg-albatros', 'demo-rv-alb-107', 1, 8, 8, 8, 0.4, 'demo-mov-demo-pj-28-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0014', '2026-11-24T13:00:00.000Z', '2026-11-24T13:00:00.000Z'),
  ('demo-pmc-demo-spk-15-it-1', 'demo-spk-15-it-1', 'demo-pj-30-it-1', 'demo-brg-flexi280', 'demo-rv-f280-22', 2, 10, 20, 20, 0.4, 'demo-mov-demo-pj-30-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0015', '2026-11-28T13:00:00.000Z', '2026-11-28T13:00:00.000Z'),
  ('demo-pmc-demo-spk-16-it-1', 'demo-spk-16-it-1', 'demo-pj-31-it-1', 'demo-brg-flexi340', 'demo-rv-f340-22', 2, 7.5, 15, 15, 0.4, 'demo-mov-demo-pj-31-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0016', '2026-12-01T13:00:00.000Z', '2026-12-01T13:00:00.000Z'),
  ('demo-pmc-demo-spk-17-it-1', 'demo-spk-17-it-1', 'demo-pj-32-it-1', 'demo-brg-vinyl', 'demo-rv-vin-152', 1.5, 8, 12, 12, 0.4, 'demo-mov-demo-pj-32-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0017', '2026-12-02T13:00:00.000Z', '2026-12-02T13:00:00.000Z'),
  ('demo-pmc-demo-spk-19-it-1', 'demo-spk-19-it-1', 'demo-pj-34-it-1', 'demo-brg-albatros', 'demo-rv-alb-107', 1, 8, 8, 8, 0.4, 'demo-mov-demo-pj-34-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0019', '2026-12-04T13:00:00.000Z', '2026-12-04T13:00:00.000Z'),
  ('demo-pmc-demo-spk-21-it-1', 'demo-spk-21-it-1', 'demo-pj-36-it-1', 'demo-brg-flexi280', 'demo-rv-f280-22', 2, 6, 12, 12, 0.4, 'demo-mov-demo-pj-36-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0021', '2026-12-06T13:00:00.000Z', '2026-12-06T13:00:00.000Z'),
  ('demo-pmc-demo-spk-22-it-1', 'demo-spk-22-it-1', 'demo-pj-37-it-1', 'demo-brg-flexi340', 'demo-rv-f340-22', 2, 7.5, 15, 15, 0.4, 'demo-mov-demo-pj-37-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0022', '2026-12-08T13:00:00.000Z', '2026-12-08T13:00:00.000Z'),
  ('demo-pmc-demo-spk-23-it-1', 'demo-spk-23-it-1', 'demo-pj-38-it-1', 'demo-brg-vinyl', 'demo-rv-vin-152', 1.5, 8, 12, 12, 0.4, 'demo-mov-demo-pj-38-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0023', '2026-12-09T13:00:00.000Z', '2026-12-09T13:00:00.000Z'),
  ('demo-pmc-demo-spk-25-it-1', 'demo-spk-25-it-1', 'demo-pj-40-it-1', 'demo-brg-albatros', 'demo-rv-alb-107', 1, 8, 8, 8, 0.4, 'demo-mov-demo-pj-40-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0025', '2026-12-11T13:00:00.000Z', '2026-12-11T13:00:00.000Z'),
  ('demo-pmc-demo-spk-27-it-1', 'demo-spk-27-it-1', 'demo-pj-42-it-1', 'demo-brg-flexi280', 'demo-rv-f280-22', 2, 10, 20, 20, 0.4, 'demo-mov-demo-pj-42-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0027', '2026-12-14T13:00:00.000Z', '2026-12-14T13:00:00.000Z'),
  ('demo-pmc-demo-spk-28-it-1', 'demo-spk-28-it-1', 'demo-pj-43-it-1', 'demo-brg-flexi340', 'demo-rv-f340-22', 2, 7.5, 15, 15, 0.4, 'demo-mov-demo-pj-43-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0028', '2026-12-15T13:00:00.000Z', '2026-12-15T13:00:00.000Z'),
  ('demo-pmc-demo-spk-29-it-1', 'demo-spk-29-it-1', 'demo-pj-44-it-1', 'demo-brg-vinyl', 'demo-rv-vin-152', 1.5, 8, 12, 12, 0.4, 'demo-mov-demo-pj-44-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0029', '2026-12-17T13:00:00.000Z', '2026-12-17T13:00:00.000Z'),
  ('demo-pmc-demo-spk-31-it-1', 'demo-spk-31-it-1', 'demo-pj-46-it-1', 'demo-brg-albatros', 'demo-rv-alb-107', 1, 8, 8, 8, 0.4, 'demo-mov-demo-pj-46-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0031', '2026-12-19T13:00:00.000Z', '2026-12-19T13:00:00.000Z'),
  ('demo-pmc-demo-spk-33-it-1', 'demo-spk-33-it-1', 'demo-pj-48-it-1', 'demo-brg-flexi280', 'demo-rv-f280-22', 2, 6, 12, 12, 0.4, 'demo-mov-demo-pj-48-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0033', '2026-12-22T13:00:00.000Z', '2026-12-22T13:00:00.000Z'),
  ('demo-pmc-demo-spk-34-it-1', 'demo-spk-34-it-1', 'demo-pj-49-it-1', 'demo-brg-flexi340', 'demo-rv-f340-22', 2, 7.5, 15, 15, 0.4, 'demo-mov-demo-pj-49-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0034', '2026-12-23T13:00:00.000Z', '2026-12-23T13:00:00.000Z'),
  ('demo-pmc-demo-spk-35-it-1', 'demo-spk-35-it-1', 'demo-pj-50-it-1', 'demo-brg-vinyl', 'demo-rv-vin-152', 1.5, 8, 12, 12, 0.4, 'demo-mov-demo-pj-50-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0035', '2026-12-24T13:00:00.000Z', '2026-12-24T13:00:00.000Z'),
  ('demo-pmc-demo-spk-37-it-1', 'demo-spk-37-it-1', 'demo-pj-52-it-1', 'demo-brg-albatros', 'demo-rv-alb-107', 1, 8, 8, 8, 0.4, 'demo-mov-demo-pj-52-it-1', 'demo-usr-operator', 'POSTED', 'Pemakaian roll DEMO-SPK-0037', '2026-12-27T13:00:00.000Z', '2026-12-27T13:00:00.000Z');

-- surat_jalan (15 baris)
INSERT INTO "demo"."surat_jalan" ("id", "nomor_sj", "penjualan_id", "pelanggan_nama", "pelanggan_alamat", "pelanggan_telepon", "tanggal", "nomor_kendaraan", "pengirim_nama", "status", "catatan", "dibuat_oleh", "tanggal_terkirim", "tanggal_diterima", "diterima_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-sj-1', 'DEMO-SJ-20260915-001', 'demo-pj-4', 'Andi Wijaya', 'Jl. Contoh Buahbatu No. 7, Bandung', '0813-0001-1004', '2026-09-15', 'D 0000 DM', 'Kurir Internal Simulasi', 'DITERIMA', NULL, 'demo-usr-kasir', '2026-09-15', '2026-09-15', 'Penerima Simulasi', '2026-09-15T14:00:00.000Z', '2026-09-15T15:00:00.000Z'),
  ('demo-sj-2', 'DEMO-SJ-20260927-002', 'demo-pj-8', 'Universitas Harapan Demo', 'Jl. Contoh Sukajadi No. 100, Bandung', '022-0002-1008', '2026-09-27', 'D 0000 DM', 'Kurir Internal Simulasi', 'DITERIMA', NULL, 'demo-usr-kasir', '2026-09-27', '2026-09-27', 'Penerima Simulasi', '2026-09-27T14:00:00.000Z', '2026-09-27T15:00:00.000Z'),
  ('demo-sj-3', 'DEMO-SJ-20261012-003', 'demo-pj-12', 'Studio Arsitek Ruang', 'Jl. Contoh Ciumbuleuit No. 40, Bandung', '0812-0001-1012', '2026-10-12', 'D 0000 DM', 'Kurir Internal Simulasi', 'DITERIMA', NULL, 'demo-usr-kasir', '2026-10-12', '2026-10-12', 'Penerima Simulasi', '2026-10-12T14:00:00.000Z', '2026-10-12T15:00:00.000Z'),
  ('demo-sj-4', 'DEMO-SJ-20261023-004', 'demo-pj-16', 'Kopi Senja Bersama', 'Jl. Contoh Riau No. 21, Bandung', '0812-0001-1003', '2026-10-23', 'D 0000 DM', 'Kurir Internal Simulasi', 'DITERIMA', NULL, 'demo-usr-kasir', '2026-10-23', '2026-10-23', 'Penerima Simulasi', '2026-10-23T14:00:00.000Z', '2026-10-23T15:00:00.000Z'),
  ('demo-sj-5', 'DEMO-SJ-20261105-005', 'demo-pj-20', 'Rina Lestari', 'Jl. Contoh Antapani No. 3, Bandung', '0813-0001-1007', '2026-11-05', 'D 0000 DM', 'Kurir Internal Simulasi', 'DITERIMA', NULL, 'demo-usr-kasir', '2026-11-05', '2026-11-05', 'Penerima Simulasi', '2026-11-05T14:00:00.000Z', '2026-11-05T15:00:00.000Z'),
  ('demo-sj-6', 'DEMO-SJ-20261115-006', 'demo-pj-24', 'Bima Saputra', 'Jl. Contoh Cimahi No. 25, Cimahi', '0813-0001-1011', '2026-11-15', 'D 0000 DM', 'Kurir Internal Simulasi', 'DITERIMA', NULL, 'demo-usr-kasir', '2026-11-15', '2026-11-15', 'Penerima Simulasi', '2026-11-15T14:00:00.000Z', '2026-11-15T15:00:00.000Z'),
  ('demo-sj-7', 'DEMO-SJ-20261124-007', 'demo-pj-28', 'PT Sentosa Properti', 'Jl. Contoh Dago No. 88, Bandung', '0812-0001-1002', '2026-11-24', 'D 0000 DM', 'Kurir Internal Simulasi', 'DITERIMA', NULL, 'demo-usr-kasir', '2026-11-24', '2026-11-24', 'Penerima Simulasi', '2026-11-24T14:00:00.000Z', '2026-11-24T15:00:00.000Z'),
  ('demo-sj-8', 'DEMO-SJ-20261202-008', 'demo-pj-32', 'EO Gemilang Acara', 'Jl. Contoh Pasteur No. 19, Bandung', '0812-0001-1006', '2026-12-02', 'D 0000 DM', 'Kurir Internal Simulasi', 'TERKIRIM', NULL, 'demo-usr-kasir', '2026-12-02', NULL, NULL, '2026-12-02T14:00:00.000Z', '2026-12-02T15:00:00.000Z'),
  ('demo-sj-9', 'DEMO-SJ-20261206-009', 'demo-pj-36', 'Hotel Puncak Indah', 'Jl. Contoh Lembang No. 18, Bandung', '022-0002-1010', '2026-12-06', 'D 0000 DM', 'Kurir Internal Simulasi', 'TERKIRIM', NULL, 'demo-usr-kasir', '2026-12-06', NULL, NULL, '2026-12-06T14:00:00.000Z', '2026-12-06T15:00:00.000Z'),
  ('demo-sj-10', 'DEMO-SJ-20261211-010', 'demo-pj-40', 'CV Nusantara Kreatif', 'Jl. Contoh Asia Afrika No. 12, Bandung', '0812-0001-1001', '2026-12-11', 'D 0000 DM', 'Kurir Internal Simulasi', 'TERKIRIM', NULL, 'demo-usr-kasir', '2026-12-11', NULL, NULL, '2026-12-11T14:00:00.000Z', '2026-12-11T15:00:00.000Z'),
  ('demo-sj-11', 'DEMO-SJ-20261217-011', 'demo-pj-44', 'Klinik Sehat Prima', 'Jl. Contoh Setiabudi No. 50, Bandung', '0812-0001-1005', '2026-12-17', 'D 0000 DM', 'Kurir Internal Simulasi', 'DRAFT', NULL, 'demo-usr-kasir', NULL, NULL, NULL, '2026-12-17T14:00:00.000Z', '2026-12-17T15:00:00.000Z'),
  ('demo-sj-12', 'DEMO-SJ-20261222-012', 'demo-pj-48', 'Toko Roti Harmoni', 'Jl. Contoh Braga No. 33, Bandung', '0812-0001-1009', '2026-12-22', 'D 0000 DM', 'Kurir Internal Simulasi', 'DRAFT', NULL, 'demo-usr-kasir', NULL, NULL, NULL, '2026-12-22T14:00:00.000Z', '2026-12-22T15:00:00.000Z'),
  ('demo-sj-13', 'DEMO-SJ-20261227-013', 'demo-pj-52', 'Pelanggan Umum', 'Bandung', '-', '2026-12-27', 'D 0000 DM', 'Kurir Internal Simulasi', 'DRAFT', NULL, 'demo-usr-kasir', NULL, NULL, NULL, '2026-12-27T14:00:00.000Z', '2026-12-27T15:00:00.000Z'),
  ('demo-sj-14', 'DEMO-SJ-20261016-014', 'demo-pj-maklon-1', 'Kopi Senja Bersama', 'Jl. Contoh Riau No. 21, Bandung', '0812-0001-1003', '2026-10-16', 'D 0000 DM', 'Kurir Internal Simulasi', 'DITERIMA', NULL, 'demo-usr-kasir', '2026-10-16', '2026-10-16', 'Penerima Simulasi', '2026-10-16T14:00:00.000Z', '2026-10-16T15:00:00.000Z'),
  ('demo-sj-15', 'DEMO-SJ-20261216-015', 'demo-pj-maklon-2', 'Hotel Puncak Indah', 'Jl. Contoh Lembang No. 18, Bandung', '022-0002-1010', '2026-12-16', 'D 0000 DM', 'Kurir Internal Simulasi', 'DRAFT', NULL, 'demo-usr-kasir', NULL, NULL, NULL, '2026-12-16T14:00:00.000Z', '2026-12-16T15:00:00.000Z');

-- item_surat_jalan (24 baris)
INSERT INTO "demo"."item_surat_jalan" ("id", "surat_jalan_id", "nama_barang", "keterangan", "ukuran", "qty", "satuan", "urutan", "dibuat_pada") VALUES
  ('demo-sj-1-it-1', 'demo-sj-1', 'Poster Albatros', 'Simulasi', '1 × 3 m', 8, 'm²', 1, '2026-09-15T14:00:00.000Z'),
  ('demo-sj-1-it-2', 'demo-sj-1', 'Stand Roll-Up 60x160', 'Simulasi', '-', 1, 'pcs', 2, '2026-09-15T14:00:00.000Z'),
  ('demo-sj-2-it-1', 'demo-sj-2', 'Stiker Vinyl Meteran', 'Simulasi', '1.5 × 4 m', 12, 'm²', 1, '2026-09-27T14:00:00.000Z'),
  ('demo-sj-3-it-1', 'demo-sj-3', 'Banner Flexi 280', 'Simulasi', '2 × 6 m', 12, 'm²', 1, '2026-10-12T14:00:00.000Z'),
  ('demo-sj-3-it-2', 'demo-sj-3', 'X-Banner 60x160', 'Simulasi', '-', 2, 'pcs', 2, '2026-10-12T14:00:00.000Z'),
  ('demo-sj-4-it-1', 'demo-sj-4', 'Poster Albatros', 'Simulasi', '1 × 3 m', 8, 'm²', 1, '2026-10-23T14:00:00.000Z'),
  ('demo-sj-4-it-2', 'demo-sj-4', 'Stand Roll-Up 60x160', 'Simulasi', '-', 1, 'pcs', 2, '2026-10-23T14:00:00.000Z'),
  ('demo-sj-5-it-1', 'demo-sj-5', 'Stiker Vinyl Meteran', 'Simulasi', '1.5 × 4 m', 12, 'm²', 1, '2026-11-05T14:00:00.000Z'),
  ('demo-sj-6-it-1', 'demo-sj-6', 'Banner Flexi 280', 'Simulasi', '2 × 6 m', 12, 'm²', 1, '2026-11-15T14:00:00.000Z'),
  ('demo-sj-6-it-2', 'demo-sj-6', 'X-Banner 60x160', 'Simulasi', '-', 2, 'pcs', 2, '2026-11-15T14:00:00.000Z'),
  ('demo-sj-7-it-1', 'demo-sj-7', 'Poster Albatros', 'Simulasi', '1 × 3 m', 8, 'm²', 1, '2026-11-24T14:00:00.000Z'),
  ('demo-sj-7-it-2', 'demo-sj-7', 'Stand Roll-Up 60x160', 'Simulasi', '-', 1, 'pcs', 2, '2026-11-24T14:00:00.000Z'),
  ('demo-sj-8-it-1', 'demo-sj-8', 'Stiker Vinyl Meteran', 'Simulasi', '1.5 × 4 m', 12, 'm²', 1, '2026-12-02T14:00:00.000Z'),
  ('demo-sj-9-it-1', 'demo-sj-9', 'Banner Flexi 280', 'Simulasi', '2 × 6 m', 12, 'm²', 1, '2026-12-06T14:00:00.000Z'),
  ('demo-sj-9-it-2', 'demo-sj-9', 'X-Banner 60x160', 'Simulasi', '-', 2, 'pcs', 2, '2026-12-06T14:00:00.000Z'),
  ('demo-sj-10-it-1', 'demo-sj-10', 'Poster Albatros', 'Simulasi', '1 × 3 m', 8, 'm²', 1, '2026-12-11T14:00:00.000Z'),
  ('demo-sj-10-it-2', 'demo-sj-10', 'Stand Roll-Up 60x160', 'Simulasi', '-', 1, 'pcs', 2, '2026-12-11T14:00:00.000Z'),
  ('demo-sj-11-it-1', 'demo-sj-11', 'Stiker Vinyl Meteran', 'Simulasi', '1.5 × 4 m', 12, 'm²', 1, '2026-12-17T14:00:00.000Z'),
  ('demo-sj-12-it-1', 'demo-sj-12', 'Banner Flexi 280', 'Simulasi', '2 × 6 m', 12, 'm²', 1, '2026-12-22T14:00:00.000Z'),
  ('demo-sj-12-it-2', 'demo-sj-12', 'X-Banner 60x160', 'Simulasi', '-', 2, 'pcs', 2, '2026-12-22T14:00:00.000Z'),
  ('demo-sj-13-it-1', 'demo-sj-13', 'Poster Albatros', 'Simulasi', '1 × 3 m', 8, 'm²', 1, '2026-12-27T14:00:00.000Z'),
  ('demo-sj-13-it-2', 'demo-sj-13', 'Stand Roll-Up 60x160', 'Simulasi', '-', 1, 'pcs', 2, '2026-12-27T14:00:00.000Z'),
  ('demo-sj-14-it-1', 'demo-sj-14', 'Neon Box Akrilik 100x50 cm', 'Simulasi', '-', 1, 'pcs', 1, '2026-10-16T14:00:00.000Z'),
  ('demo-sj-15-it-1', 'demo-sj-15', 'Totem Akrilik LED 40x150 cm', 'Simulasi', '-', 1, 'pcs', 1, '2026-12-16T14:00:00.000Z');

-- retur_penjualan (3 baris)
INSERT INTO "demo"."retur_penjualan" ("id", "nomor_retur", "penjualan_id", "tanggal", "status", "total_retur", "dpp_total", "ppn_total", "total_hpp", "receivable_reduction", "refund_amount", "reason", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-rpj-1', 'DEMO-RPJ-202610-001', 'demo-pj-12', '2026-10-14', 'POSTED', 60000, 60000, 0, 28400, 0, 60000, 'Cetakan 2 box buram di sudut (simulasi)', 'demo-usr-manager', '2026-10-14T10:00:00.000Z', '2026-10-14T10:00:00.000Z'),
  ('demo-rpj-2', 'DEMO-RPJ-202611-002', 'demo-pj-22', '2026-11-16', 'POSTED', 110000, 110000, 0, 56000, 0, 110000, 'Ukuran salah potong 2 pcs X-Banner', 'demo-usr-manager', '2026-11-16T10:00:00.000Z', '2026-11-16T10:00:00.000Z'),
  ('demo-rpj-3', 'DEMO-RPJ-202612-003', 'demo-pj-36', '2026-12-12', 'POSTED', 75000, 75000, 0, 33000, 0, 75000, 'Warna banner kurang sesuai proof', 'demo-usr-manager', '2026-12-12T10:00:00.000Z', '2026-12-12T10:00:00.000Z');

-- item_retur_penjualan (3 baris)
INSERT INTO "demo"."item_retur_penjualan" ("id", "retur_penjualan_id", "item_penjualan_id", "barang_id", "qty", "qty_base", "nama_satuan", "faktor_konversi", "harga_satuan", "subtotal", "hpp_satuan", "hpp_total", "dpp_total", "ppn_total", "movement_id", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-rpji-1', 'demo-rpj-1', 'demo-pj-12-it-1', 'demo-brg-kartunama', 2, 2, 'box', 1, 30000, 60000, 14200, 28400, 60000, 0, 'demo-mov-rpj-1', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rpji-2', 'demo-rpj-2', 'demo-pj-22-it-1', 'demo-brg-xbanner', 2, 2, 'pcs', 1, 55000, 110000, 28000, 56000, 110000, 0, 'demo-mov-rpj-2', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rpji-3', 'demo-rpj-3', 'demo-pj-36-it-1', 'demo-brg-flexi280', 3, 3, 'm²', 1, 25000, 75000, 11000, 33000, 75000, 0, 'demo-mov-rpj-3', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- retur_pembelian (2 baris)
INSERT INTO "demo"."retur_pembelian" ("id", "nomor_retur", "pembelian_id", "tanggal", "status", "total_retur", "dpp_total", "ppn_total", "debt_reduction", "refund_amount", "reason", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-rpb-1', 'DEMO-RPB-202611-001', 'demo-pb-8', '2026-11-10', 'POSTED', 115000, 115000, 0, 0, 115000, '1 rangka penyok saat pengiriman', 'demo-usr-manager', '2026-11-10T10:00:00.000Z', '2026-11-10T10:00:00.000Z'),
  ('demo-rpb-2', 'DEMO-RPB-202612-002', 'demo-pb-6', '2026-12-08', 'POSTED', 141180, 141180, 0, 0, 141180, '10 box kartu nama lembab di tepi', 'demo-usr-manager', '2026-12-08T10:00:00.000Z', '2026-12-08T10:00:00.000Z');

-- item_retur_pembelian (2 baris)
INSERT INTO "demo"."item_retur_pembelian" ("id", "retur_pembelian_id", "item_pembelian_id", "barang_id", "qty", "qty_base", "nama_satuan", "faktor_konversi", "harga_satuan", "subtotal", "dpp_total", "ppn_total", "movement_id", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-rpbi-1', 'demo-rpb-1', 'demo-pb-8-it-1', 'demo-brg-standrollup', 1, 1, 'pcs', 1, 115000, 115000, 115000, 0, 'demo-mov-rpb-1', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-rpbi-2', 'demo-rpb-2', 'demo-pb-6-it-2', 'demo-brg-kartunama', 10, 10, 'box', 1, 14118, 141180, 141180, 0, 'demo-mov-rpb-2', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- stock_opnames (3 baris)
INSERT INTO "demo"."stock_opnames" ("id", "nomor_opname", "tanggal", "status", "catatan", "dibuat_oleh", "posted_at", "posted_by", "total_items", "total_delta_qty", "total_delta_value", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-opn-1', 'DEMO-OPN-202610-001', '2026-10-25', 'POSTED', 'Opname bulanan Oktober 2026', 'demo-usr-manager', '2026-10-25T16:30:00.000Z', 'demo-usr-admin', 2, 20, 36000, '2026-10-25T14:00:00.000Z', '2026-10-25T16:30:00.000Z'),
  ('demo-opn-2', 'DEMO-OPN-202611-002', '2026-11-28', 'POSTED', 'Opname display & kertas November 2026', 'demo-usr-manager', '2026-11-28T16:30:00.000Z', 'demo-usr-admin', 2, -2, -56000, '2026-11-28T14:00:00.000Z', '2026-11-28T16:30:00.000Z'),
  ('demo-opn-3', 'DEMO-OPN-202612-003', '2026-12-27', 'DRAFT', 'Draf opname tutup tahun (belum diposting)', 'demo-usr-manager', NULL, NULL, 1, 0, 0, '2026-12-27T14:00:00.000Z', '2026-12-27T14:00:00.000Z');

-- stock_opname_items (5 baris)
INSERT INTO "demo"."stock_opname_items" ("id", "stock_opname_id", "barang_id", "system_qty", "counted_qty", "delta_qty", "unit_cost", "delta_value", "catatan", "movement_id", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-opni-1', 'demo-opn-1', 'demo-brg-artpaper', 1200, 1220, 20, 1800, 36000, 'Satu pak cadangan belum tercatat', 'demo-mov-adj-1', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-opni-2', 'demo-opn-1', 'demo-brg-kartunama', 80, 80, 0, 14118, 0, 'Sesuai fisik', NULL, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-opni-3', 'demo-opn-2', 'demo-brg-xbanner', 30, 28, -2, 28000, -56000, '2 unit patah kaki', 'demo-mov-adj-2', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-opni-4', 'demo-opn-2', 'demo-brg-standrollup', 18, 18, 0, 115000, 0, 'Sesuai fisik', NULL, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-opni-5', 'demo-opn-3', 'demo-brg-flexi280', 200, 200, 0, 11100, 0, 'Menunggu verifikasi gudang', NULL, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- inventory_movements (104 baris)
INSERT INTO "demo"."inventory_movements" ("id", "barang_id", "tanggal", "movement_type", "qty_delta", "unit_cost", "value_delta", "qty_before", "qty_after", "avg_cost_before", "avg_cost_after", "source_type", "source_id", "source_line_id", "reversal_of_id", "catatan", "dibuat_oleh", "roll_variant_id", "roll_width_m", "linear_delta_m", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-mov-demo-pb-1-it-1', 'demo-brg-flexi280', '2026-09-02', 'PURCHASE_RECEIPT', 500, 11000, 5500000, 0, 500, 11000, 11000, 'PURCHASE', 'demo-pb-1', 'demo-pb-1-it-1', NULL, 'Penerimaan DEMO-PB-202609-001', 'demo-usr-admin', 'demo-rv-f280-22', 2.2, 227, '2026-09-02T09:00:00.000Z', '2026-09-02T09:00:00.000Z'),
  ('demo-mov-demo-pb-1-it-2', 'demo-brg-flexi340', '2026-09-02', 'PURCHASE_RECEIPT', 154, 17532, 2699928, 0, 154, 17500, 17532, 'PURCHASE', 'demo-pb-1', 'demo-pb-1-it-2', NULL, 'Penerimaan DEMO-PB-202609-001', 'demo-usr-admin', 'demo-rv-f340-22', 2.2, 70, '2026-09-02T09:00:00.000Z', '2026-09-02T09:00:00.000Z'),
  ('demo-mov-demo-pb-2-it-1', 'demo-brg-vinyl', '2026-09-03', 'PURCHASE_RECEIPT', 120, 28000, 3360000, 0, 120, 28000, 28000, 'PURCHASE', 'demo-pb-2', 'demo-pb-2-it-1', NULL, 'Penerimaan DEMO-PB-202609-002', 'demo-usr-admin', 'demo-rv-vin-107', 1.07, 112, '2026-09-03T09:00:00.000Z', '2026-09-03T09:00:00.000Z'),
  ('demo-mov-demo-pb-2-it-2', 'demo-brg-albatros', '2026-09-03', 'PURCHASE_RECEIPT', 100, 22800, 2280000, 0, 100, 22000, 22800, 'PURCHASE', 'demo-pb-2', 'demo-pb-2-it-2', NULL, 'Penerimaan DEMO-PB-202609-002', 'demo-usr-admin', 'demo-rv-alb-107', 1.07, 93, '2026-09-03T09:00:00.000Z', '2026-09-03T09:00:00.000Z'),
  ('demo-mov-demo-pb-3-it-1', 'demo-brg-artpaper', '2026-09-04', 'PURCHASE_RECEIPT', 1200, 1800, 2160000, 0, 1200, 1800, 1800, 'PURCHASE', 'demo-pb-3', 'demo-pb-3-it-1', NULL, 'Penerimaan DEMO-PB-202609-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-09-04T09:00:00.000Z', '2026-09-04T09:00:00.000Z'),
  ('demo-mov-demo-pb-3-it-2', 'demo-brg-kartunama', '2026-09-04', 'PURCHASE_RECEIPT', 80, 14500, 1160000, 0, 80, 14000, 14500, 'PURCHASE', 'demo-pb-3', 'demo-pb-3-it-2', NULL, 'Penerimaan DEMO-PB-202609-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-09-04T09:00:00.000Z', '2026-09-04T09:00:00.000Z'),
  ('demo-mov-demo-pb-4-it-1', 'demo-brg-standrollup', '2026-09-05', 'PURCHASE_RECEIPT', 24, 115000, 2760000, 0, 24, 115000, 115000, 'PURCHASE', 'demo-pb-4', 'demo-pb-4-it-1', NULL, 'Penerimaan DEMO-PB-202609-004', 'demo-usr-admin', NULL, NULL, NULL, '2026-09-05T09:00:00.000Z', '2026-09-05T09:00:00.000Z'),
  ('demo-mov-demo-pb-4-it-2', 'demo-brg-xbanner', '2026-09-05', 'PURCHASE_RECEIPT', 43, 27907, 1200001, 0, 43, 28000, 27907, 'PURCHASE', 'demo-pb-4', 'demo-pb-4-it-2', NULL, 'Penerimaan DEMO-PB-202609-004', 'demo-usr-admin', NULL, NULL, NULL, '2026-09-05T09:00:00.000Z', '2026-09-05T09:00:00.000Z'),
  ('demo-mov-demo-pb-5-it-1', 'demo-brg-tinta', '2026-09-10', 'PURCHASE_RECEIPT', 8, 165000, 1320000, 0, 8, 165000, 165000, 'PURCHASE', 'demo-pb-5', 'demo-pb-5-it-1', NULL, 'Penerimaan DEMO-PB-202609-005', 'demo-usr-admin', NULL, NULL, NULL, '2026-09-10T09:00:00.000Z', '2026-09-10T09:00:00.000Z'),
  ('demo-mov-demo-pb-6-it-1', 'demo-brg-artpaper', '2026-10-05', 'PURCHASE_RECEIPT', 1500, 1800, 2700000, 1200, 2700, 1800, 1800, 'PURCHASE', 'demo-pb-6', 'demo-pb-6-it-1', NULL, 'Penerimaan DEMO-PB-202610-006', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-05T09:00:00.000Z', '2026-10-05T09:00:00.000Z'),
  ('demo-mov-demo-pb-6-it-2', 'demo-brg-kartunama', '2026-10-05', 'PURCHASE_RECEIPT', 85, 14118, 1200030, 80, 165, 14500, 14303, 'PURCHASE', 'demo-pb-6', 'demo-pb-6-it-2', NULL, 'Penerimaan DEMO-PB-202610-006', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-05T09:00:00.000Z', '2026-10-05T09:00:00.000Z'),
  ('demo-mov-demo-pb-7-it-1', 'demo-brg-vinyl', '2026-11-05', 'PURCHASE_RECEIPT', 100, 28000, 2800000, 120, 220, 28000, 28000, 'PURCHASE', 'demo-pb-7', 'demo-pb-7-it-1', NULL, 'Penerimaan DEMO-PB-202611-007', 'demo-usr-admin', 'demo-rv-vin-152', 1.52, 66, '2026-11-05T09:00:00.000Z', '2026-11-05T09:00:00.000Z'),
  ('demo-mov-demo-pb-8-it-1', 'demo-brg-standrollup', '2026-11-08', 'PURCHASE_RECEIPT', 16, 115000, 1840000, 24, 40, 115000, 115000, 'PURCHASE', 'demo-pb-8', 'demo-pb-8-it-1', NULL, 'Penerimaan DEMO-PB-202611-008', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-08T09:00:00.000Z', '2026-11-08T09:00:00.000Z'),
  ('demo-mov-demo-pb-8-it-2', 'demo-brg-xbanner', '2026-11-08', 'PURCHASE_RECEIPT', 26, 28462, 740012, 43, 69, 27907, 28116, 'PURCHASE', 'demo-pb-8', 'demo-pb-8-it-2', NULL, 'Penerimaan DEMO-PB-202611-008', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-08T09:00:00.000Z', '2026-11-08T09:00:00.000Z'),
  ('demo-mov-demo-pb-9-it-1', 'demo-brg-flexi280', '2026-12-04', 'PURCHASE_RECEIPT', 220, 11200, 2464000, 500, 720, 11000, 11061, 'PURCHASE', 'demo-pb-9', 'demo-pb-9-it-1', NULL, 'Penerimaan DEMO-PB-202612-009', 'demo-usr-admin', 'demo-rv-f280-32', 3.2, 68.75, '2026-12-04T09:00:00.000Z', '2026-12-04T09:00:00.000Z'),
  ('demo-mov-demo-pb-9-it-2', 'demo-brg-flexi340', '2026-12-04', 'PURCHASE_RECEIPT', 110, 17600, 1936000, 154, 264, 17532, 17560, 'PURCHASE', 'demo-pb-9', 'demo-pb-9-it-2', NULL, 'Penerimaan DEMO-PB-202612-009', 'demo-usr-admin', 'demo-rv-f340-22', 2.2, 50, '2026-12-04T09:00:00.000Z', '2026-12-04T09:00:00.000Z'),
  ('demo-mov-demo-pb-10-it-1', 'demo-brg-tinta', '2026-12-12', 'PURCHASE_RECEIPT', 6, 165000, 990000, 8, 14, 165000, 165000, 'PURCHASE', 'demo-pb-10', 'demo-pb-10-it-1', NULL, 'Penerimaan DEMO-PB-202612-010', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-12T09:00:00.000Z', '2026-12-12T09:00:00.000Z'),
  ('demo-mov-demo-pj-1-it-1', 'demo-brg-flexi340', '2026-09-06', 'SALE_ISSUE', -15, 17560, -263400, 264, 249, 17560, 17560, 'SALE', 'demo-pj-1', 'demo-pj-1-it-1', NULL, 'Penjualan DEMO-INV-20260906-001', 'demo-usr-admin', 'demo-rv-f340-22', 2, -7.5, '2026-09-06T09:00:00.000Z', '2026-09-06T09:00:00.000Z'),
  ('demo-mov-demo-pj-2-it-1', 'demo-brg-vinyl', '2026-09-09', 'SALE_ISSUE', -12, 28000, -336000, 220, 208, 28000, 28000, 'SALE', 'demo-pj-2', 'demo-pj-2-it-1', NULL, 'Penjualan DEMO-INV-20260909-002', 'demo-usr-admin', 'demo-rv-vin-152', 1.5, -8, '2026-09-09T09:00:00.000Z', '2026-09-09T09:00:00.000Z'),
  ('demo-mov-demo-pj-3-it-1', 'demo-brg-artpaper', '2026-09-12', 'SALE_ISSUE', -250, 1800, -450000, 2700, 2450, 1800, 1800, 'SALE', 'demo-pj-3', 'demo-pj-3-it-1', NULL, 'Penjualan DEMO-INV-20260912-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-09-12T09:00:00.000Z', '2026-09-12T09:00:00.000Z'),
  ('demo-mov-demo-pj-3-it-2', 'demo-brg-kartunama', '2026-09-12', 'SALE_ISSUE', -4, 14303, -57212, 165, 161, 14303, 14303, 'SALE', 'demo-pj-3', 'demo-pj-3-it-2', NULL, 'Penjualan DEMO-INV-20260912-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-09-12T09:00:00.000Z', '2026-09-12T09:00:00.000Z'),
  ('demo-mov-demo-pj-4-it-1', 'demo-brg-albatros', '2026-09-15', 'SALE_ISSUE', -8, 22800, -182400, 100, 92, 22800, 22800, 'SALE', 'demo-pj-4', 'demo-pj-4-it-1', NULL, 'Penjualan DEMO-INV-20260915-004', 'demo-usr-admin', 'demo-rv-alb-107', 1, -8, '2026-09-15T09:00:00.000Z', '2026-09-15T09:00:00.000Z'),
  ('demo-mov-demo-pj-4-it-2', 'demo-brg-standrollup', '2026-09-15', 'SALE_ISSUE', -1, 115000, -115000, 40, 39, 115000, 115000, 'SALE', 'demo-pj-4', 'demo-pj-4-it-2', NULL, 'Penjualan DEMO-INV-20260915-004', 'demo-usr-admin', NULL, NULL, NULL, '2026-09-15T09:00:00.000Z', '2026-09-15T09:00:00.000Z'),
  ('demo-mov-demo-pj-5-it-2', 'demo-brg-kartunama', '2026-09-18', 'SALE_ISSUE', -5, 14303, -71515, 161, 156, 14303, 14303, 'SALE', 'demo-pj-5', 'demo-pj-5-it-2', NULL, 'Penjualan DEMO-INV-20260918-005', 'demo-usr-admin', NULL, NULL, NULL, '2026-09-18T09:00:00.000Z', '2026-09-18T09:00:00.000Z'),
  ('demo-mov-demo-pj-6-it-1', 'demo-brg-flexi280', '2026-09-21', 'SALE_ISSUE', -20, 11061, -221220, 720, 700, 11061, 11061, 'SALE', 'demo-pj-6', 'demo-pj-6-it-1', NULL, 'Penjualan DEMO-INV-20260921-006', 'demo-usr-admin', 'demo-rv-f280-22', 2, -10, '2026-09-21T09:00:00.000Z', '2026-09-21T09:00:00.000Z'),
  ('demo-mov-demo-pj-6-it-2', 'demo-brg-xbanner', '2026-09-21', 'SALE_ISSUE', -2, 28116, -56232, 69, 67, 28116, 28116, 'SALE', 'demo-pj-6', 'demo-pj-6-it-2', NULL, 'Penjualan DEMO-INV-20260921-006', 'demo-usr-admin', NULL, NULL, NULL, '2026-09-21T09:00:00.000Z', '2026-09-21T09:00:00.000Z'),
  ('demo-mov-demo-pj-7-it-1', 'demo-brg-flexi340', '2026-09-24', 'SALE_ISSUE', -15, 17560, -263400, 249, 234, 17560, 17560, 'SALE', 'demo-pj-7', 'demo-pj-7-it-1', NULL, 'Penjualan DEMO-INV-20260924-007', 'demo-usr-admin', 'demo-rv-f340-22', 2, -7.5, '2026-09-24T09:00:00.000Z', '2026-09-24T09:00:00.000Z'),
  ('demo-mov-demo-pj-8-it-1', 'demo-brg-vinyl', '2026-09-27', 'SALE_ISSUE', -12, 28000, -336000, 208, 196, 28000, 28000, 'SALE', 'demo-pj-8', 'demo-pj-8-it-1', NULL, 'Penjualan DEMO-INV-20260927-008', 'demo-usr-admin', 'demo-rv-vin-152', 1.5, -8, '2026-09-27T09:00:00.000Z', '2026-09-27T09:00:00.000Z'),
  ('demo-mov-demo-pj-9-it-1', 'demo-brg-artpaper', '2026-10-04', 'SALE_ISSUE', -150, 1800, -270000, 2450, 2300, 1800, 1800, 'SALE', 'demo-pj-9', 'demo-pj-9-it-1', NULL, 'Penjualan DEMO-INV-20261004-001', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-04T09:00:00.000Z', '2026-10-04T09:00:00.000Z'),
  ('demo-mov-demo-pj-9-it-2', 'demo-brg-kartunama', '2026-10-04', 'SALE_ISSUE', -4, 14303, -57212, 156, 152, 14303, 14303, 'SALE', 'demo-pj-9', 'demo-pj-9-it-2', NULL, 'Penjualan DEMO-INV-20261004-001', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-04T09:00:00.000Z', '2026-10-04T09:00:00.000Z'),
  ('demo-mov-demo-pj-10-it-1', 'demo-brg-albatros', '2026-10-07', 'SALE_ISSUE', -8, 22800, -182400, 92, 84, 22800, 22800, 'SALE', 'demo-pj-10', 'demo-pj-10-it-1', NULL, 'Penjualan DEMO-INV-20261007-002', 'demo-usr-admin', 'demo-rv-alb-107', 1, -8, '2026-10-07T09:00:00.000Z', '2026-10-07T09:00:00.000Z'),
  ('demo-mov-demo-pj-10-it-2', 'demo-brg-standrollup', '2026-10-07', 'SALE_ISSUE', -1, 115000, -115000, 39, 38, 115000, 115000, 'SALE', 'demo-pj-10', 'demo-pj-10-it-2', NULL, 'Penjualan DEMO-INV-20261007-002', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-07T09:00:00.000Z', '2026-10-07T09:00:00.000Z'),
  ('demo-mov-demo-pj-11-it-2', 'demo-brg-kartunama', '2026-10-09', 'SALE_ISSUE', -5, 14303, -71515, 152, 147, 14303, 14303, 'SALE', 'demo-pj-11', 'demo-pj-11-it-2', NULL, 'Penjualan DEMO-INV-20261009-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-09T09:00:00.000Z', '2026-10-09T09:00:00.000Z'),
  ('demo-mov-demo-pj-12-it-1', 'demo-brg-flexi280', '2026-10-12', 'SALE_ISSUE', -12, 11061, -132732, 700, 688, 11061, 11061, 'SALE', 'demo-pj-12', 'demo-pj-12-it-1', NULL, 'Penjualan DEMO-INV-20261012-004', 'demo-usr-admin', 'demo-rv-f280-22', 2, -6, '2026-10-12T09:00:00.000Z', '2026-10-12T09:00:00.000Z'),
  ('demo-mov-demo-pj-12-it-2', 'demo-brg-xbanner', '2026-10-12', 'SALE_ISSUE', -2, 28116, -56232, 67, 65, 28116, 28116, 'SALE', 'demo-pj-12', 'demo-pj-12-it-2', NULL, 'Penjualan DEMO-INV-20261012-004', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-12T09:00:00.000Z', '2026-10-12T09:00:00.000Z'),
  ('demo-mov-demo-pj-13-it-1', 'demo-brg-flexi340', '2026-10-15', 'SALE_ISSUE', -15, 17560, -263400, 234, 219, 17560, 17560, 'SALE', 'demo-pj-13', 'demo-pj-13-it-1', NULL, 'Penjualan DEMO-INV-20261015-005', 'demo-usr-admin', 'demo-rv-f340-22', 2, -7.5, '2026-10-15T09:00:00.000Z', '2026-10-15T09:00:00.000Z'),
  ('demo-mov-demo-pj-14-it-1', 'demo-brg-vinyl', '2026-10-18', 'SALE_ISSUE', -12, 28000, -336000, 196, 184, 28000, 28000, 'SALE', 'demo-pj-14', 'demo-pj-14-it-1', NULL, 'Penjualan DEMO-INV-20261018-006', 'demo-usr-admin', 'demo-rv-vin-152', 1.5, -8, '2026-10-18T09:00:00.000Z', '2026-10-18T09:00:00.000Z'),
  ('demo-mov-demo-pj-15-it-1', 'demo-brg-artpaper', '2026-10-20', 'SALE_ISSUE', -250, 1800, -450000, 2300, 2050, 1800, 1800, 'SALE', 'demo-pj-15', 'demo-pj-15-it-1', NULL, 'Penjualan DEMO-INV-20261020-007', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-20T09:00:00.000Z', '2026-10-20T09:00:00.000Z'),
  ('demo-mov-demo-pj-15-it-2', 'demo-brg-kartunama', '2026-10-20', 'SALE_ISSUE', -4, 14303, -57212, 147, 143, 14303, 14303, 'SALE', 'demo-pj-15', 'demo-pj-15-it-2', NULL, 'Penjualan DEMO-INV-20261020-007', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-20T09:00:00.000Z', '2026-10-20T09:00:00.000Z'),
  ('demo-mov-demo-pj-16-it-1', 'demo-brg-albatros', '2026-10-23', 'SALE_ISSUE', -8, 22800, -182400, 84, 76, 22800, 22800, 'SALE', 'demo-pj-16', 'demo-pj-16-it-1', NULL, 'Penjualan DEMO-INV-20261023-008', 'demo-usr-admin', 'demo-rv-alb-107', 1, -8, '2026-10-23T09:00:00.000Z', '2026-10-23T09:00:00.000Z'),
  ('demo-mov-demo-pj-16-it-2', 'demo-brg-standrollup', '2026-10-23', 'SALE_ISSUE', -1, 115000, -115000, 38, 37, 115000, 115000, 'SALE', 'demo-pj-16', 'demo-pj-16-it-2', NULL, 'Penjualan DEMO-INV-20261023-008', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-23T09:00:00.000Z', '2026-10-23T09:00:00.000Z'),
  ('demo-mov-demo-pj-17-it-2', 'demo-brg-kartunama', '2026-10-26', 'SALE_ISSUE', -5, 14303, -71515, 143, 138, 14303, 14303, 'SALE', 'demo-pj-17', 'demo-pj-17-it-2', NULL, 'Penjualan DEMO-INV-20261026-009', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-26T09:00:00.000Z', '2026-10-26T09:00:00.000Z'),
  ('demo-mov-demo-pj-18-it-1', 'demo-brg-flexi280', '2026-10-29', 'SALE_ISSUE', -20, 11061, -221220, 688, 668, 11061, 11061, 'SALE', 'demo-pj-18', 'demo-pj-18-it-1', NULL, 'Penjualan DEMO-INV-20261029-001', 'demo-usr-admin', 'demo-rv-f280-22', 2, -10, '2026-10-29T09:00:00.000Z', '2026-10-29T09:00:00.000Z'),
  ('demo-mov-demo-pj-18-it-2', 'demo-brg-xbanner', '2026-10-29', 'SALE_ISSUE', -2, 28116, -56232, 65, 63, 28116, 28116, 'SALE', 'demo-pj-18', 'demo-pj-18-it-2', NULL, 'Penjualan DEMO-INV-20261029-001', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-29T09:00:00.000Z', '2026-10-29T09:00:00.000Z'),
  ('demo-mov-demo-pj-19-it-1', 'demo-brg-flexi340', '2026-11-02', 'SALE_ISSUE', -15, 17560, -263400, 219, 204, 17560, 17560, 'SALE', 'demo-pj-19', 'demo-pj-19-it-1', NULL, 'Penjualan DEMO-INV-20261102-001', 'demo-usr-admin', 'demo-rv-f340-22', 2, -7.5, '2026-11-02T09:00:00.000Z', '2026-11-02T09:00:00.000Z'),
  ('demo-mov-demo-pj-20-it-1', 'demo-brg-vinyl', '2026-11-05', 'SALE_ISSUE', -12, 28000, -336000, 184, 172, 28000, 28000, 'SALE', 'demo-pj-20', 'demo-pj-20-it-1', NULL, 'Penjualan DEMO-INV-20261105-002', 'demo-usr-admin', 'demo-rv-vin-152', 1.5, -8, '2026-11-05T09:00:00.000Z', '2026-11-05T09:00:00.000Z'),
  ('demo-mov-demo-pj-21-it-1', 'demo-brg-artpaper', '2026-11-08', 'SALE_ISSUE', -150, 1800, -270000, 2050, 1900, 1800, 1800, 'SALE', 'demo-pj-21', 'demo-pj-21-it-1', NULL, 'Penjualan DEMO-INV-20261108-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-08T09:00:00.000Z', '2026-11-08T09:00:00.000Z'),
  ('demo-mov-demo-pj-21-it-2', 'demo-brg-kartunama', '2026-11-08', 'SALE_ISSUE', -4, 14303, -57212, 138, 134, 14303, 14303, 'SALE', 'demo-pj-21', 'demo-pj-21-it-2', NULL, 'Penjualan DEMO-INV-20261108-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-08T09:00:00.000Z', '2026-11-08T09:00:00.000Z'),
  ('demo-mov-demo-pj-22-it-1', 'demo-brg-albatros', '2026-11-10', 'SALE_ISSUE', -8, 22800, -182400, 76, 68, 22800, 22800, 'SALE', 'demo-pj-22', 'demo-pj-22-it-1', NULL, 'Penjualan DEMO-INV-20261110-004', 'demo-usr-admin', 'demo-rv-alb-107', 1, -8, '2026-11-10T09:00:00.000Z', '2026-11-10T09:00:00.000Z'),
  ('demo-mov-demo-pj-22-it-2', 'demo-brg-standrollup', '2026-11-10', 'SALE_ISSUE', -1, 115000, -115000, 37, 36, 115000, 115000, 'SALE', 'demo-pj-22', 'demo-pj-22-it-2', NULL, 'Penjualan DEMO-INV-20261110-004', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-10T09:00:00.000Z', '2026-11-10T09:00:00.000Z'),
  ('demo-mov-demo-pj-23-it-2', 'demo-brg-kartunama', '2026-11-13', 'SALE_ISSUE', -5, 14303, -71515, 134, 129, 14303, 14303, 'SALE', 'demo-pj-23', 'demo-pj-23-it-2', NULL, 'Penjualan DEMO-INV-20261113-005', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-13T09:00:00.000Z', '2026-11-13T09:00:00.000Z'),
  ('demo-mov-demo-pj-24-it-1', 'demo-brg-flexi280', '2026-11-15', 'SALE_ISSUE', -12, 11061, -132732, 668, 656, 11061, 11061, 'SALE', 'demo-pj-24', 'demo-pj-24-it-1', NULL, 'Penjualan DEMO-INV-20261115-006', 'demo-usr-admin', 'demo-rv-f280-22', 2, -6, '2026-11-15T09:00:00.000Z', '2026-11-15T09:00:00.000Z'),
  ('demo-mov-demo-pj-24-it-2', 'demo-brg-xbanner', '2026-11-15', 'SALE_ISSUE', -2, 28116, -56232, 63, 61, 28116, 28116, 'SALE', 'demo-pj-24', 'demo-pj-24-it-2', NULL, 'Penjualan DEMO-INV-20261115-006', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-15T09:00:00.000Z', '2026-11-15T09:00:00.000Z'),
  ('demo-mov-demo-pj-25-it-1', 'demo-brg-flexi340', '2026-11-18', 'SALE_ISSUE', -15, 17560, -263400, 204, 189, 17560, 17560, 'SALE', 'demo-pj-25', 'demo-pj-25-it-1', NULL, 'Penjualan DEMO-INV-20261118-007', 'demo-usr-admin', 'demo-rv-f340-22', 2, -7.5, '2026-11-18T09:00:00.000Z', '2026-11-18T09:00:00.000Z'),
  ('demo-mov-demo-pj-26-it-1', 'demo-brg-vinyl', '2026-11-20', 'SALE_ISSUE', -12, 28000, -336000, 172, 160, 28000, 28000, 'SALE', 'demo-pj-26', 'demo-pj-26-it-1', NULL, 'Penjualan DEMO-INV-20261120-008', 'demo-usr-admin', 'demo-rv-vin-152', 1.5, -8, '2026-11-20T09:00:00.000Z', '2026-11-20T09:00:00.000Z'),
  ('demo-mov-demo-pj-27-it-1', 'demo-brg-artpaper', '2026-11-22', 'SALE_ISSUE', -250, 1800, -450000, 1900, 1650, 1800, 1800, 'SALE', 'demo-pj-27', 'demo-pj-27-it-1', NULL, 'Penjualan DEMO-INV-20261122-009', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-22T09:00:00.000Z', '2026-11-22T09:00:00.000Z'),
  ('demo-mov-demo-pj-27-it-2', 'demo-brg-kartunama', '2026-11-22', 'SALE_ISSUE', -4, 14303, -57212, 129, 125, 14303, 14303, 'SALE', 'demo-pj-27', 'demo-pj-27-it-2', NULL, 'Penjualan DEMO-INV-20261122-009', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-22T09:00:00.000Z', '2026-11-22T09:00:00.000Z'),
  ('demo-mov-demo-pj-28-it-1', 'demo-brg-albatros', '2026-11-24', 'SALE_ISSUE', -8, 22800, -182400, 68, 60, 22800, 22800, 'SALE', 'demo-pj-28', 'demo-pj-28-it-1', NULL, 'Penjualan DEMO-INV-20261124-001', 'demo-usr-admin', 'demo-rv-alb-107', 1, -8, '2026-11-24T09:00:00.000Z', '2026-11-24T09:00:00.000Z'),
  ('demo-mov-demo-pj-28-it-2', 'demo-brg-standrollup', '2026-11-24', 'SALE_ISSUE', -1, 115000, -115000, 36, 35, 115000, 115000, 'SALE', 'demo-pj-28', 'demo-pj-28-it-2', NULL, 'Penjualan DEMO-INV-20261124-001', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-24T09:00:00.000Z', '2026-11-24T09:00:00.000Z'),
  ('demo-mov-demo-pj-29-it-2', 'demo-brg-kartunama', '2026-11-26', 'SALE_ISSUE', -5, 14303, -71515, 125, 120, 14303, 14303, 'SALE', 'demo-pj-29', 'demo-pj-29-it-2', NULL, 'Penjualan DEMO-INV-20261126-002', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-26T09:00:00.000Z', '2026-11-26T09:00:00.000Z'),
  ('demo-mov-demo-pj-30-it-1', 'demo-brg-flexi280', '2026-11-28', 'SALE_ISSUE', -20, 11061, -221220, 656, 636, 11061, 11061, 'SALE', 'demo-pj-30', 'demo-pj-30-it-1', NULL, 'Penjualan DEMO-INV-20261128-003', 'demo-usr-admin', 'demo-rv-f280-22', 2, -10, '2026-11-28T09:00:00.000Z', '2026-11-28T09:00:00.000Z'),
  ('demo-mov-demo-pj-30-it-2', 'demo-brg-xbanner', '2026-11-28', 'SALE_ISSUE', -2, 28116, -56232, 61, 59, 28116, 28116, 'SALE', 'demo-pj-30', 'demo-pj-30-it-2', NULL, 'Penjualan DEMO-INV-20261128-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-28T09:00:00.000Z', '2026-11-28T09:00:00.000Z'),
  ('demo-mov-demo-pj-31-it-1', 'demo-brg-flexi340', '2026-12-01', 'SALE_ISSUE', -15, 17560, -263400, 189, 174, 17560, 17560, 'SALE', 'demo-pj-31', 'demo-pj-31-it-1', NULL, 'Penjualan DEMO-INV-20261201-001', 'demo-usr-admin', 'demo-rv-f340-22', 2, -7.5, '2026-12-01T09:00:00.000Z', '2026-12-01T09:00:00.000Z'),
  ('demo-mov-demo-pj-32-it-1', 'demo-brg-vinyl', '2026-12-02', 'SALE_ISSUE', -12, 28000, -336000, 160, 148, 28000, 28000, 'SALE', 'demo-pj-32', 'demo-pj-32-it-1', NULL, 'Penjualan DEMO-INV-20261202-002', 'demo-usr-admin', 'demo-rv-vin-152', 1.5, -8, '2026-12-02T09:00:00.000Z', '2026-12-02T09:00:00.000Z'),
  ('demo-mov-demo-pj-33-it-1', 'demo-brg-artpaper', '2026-12-03', 'SALE_ISSUE', -150, 1800, -270000, 1650, 1500, 1800, 1800, 'SALE', 'demo-pj-33', 'demo-pj-33-it-1', NULL, 'Penjualan DEMO-INV-20261203-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-03T09:00:00.000Z', '2026-12-03T09:00:00.000Z'),
  ('demo-mov-demo-pj-33-it-2', 'demo-brg-kartunama', '2026-12-03', 'SALE_ISSUE', -4, 14303, -57212, 120, 116, 14303, 14303, 'SALE', 'demo-pj-33', 'demo-pj-33-it-2', NULL, 'Penjualan DEMO-INV-20261203-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-03T09:00:00.000Z', '2026-12-03T09:00:00.000Z'),
  ('demo-mov-demo-pj-34-it-1', 'demo-brg-albatros', '2026-12-04', 'SALE_ISSUE', -8, 22800, -182400, 60, 52, 22800, 22800, 'SALE', 'demo-pj-34', 'demo-pj-34-it-1', NULL, 'Penjualan DEMO-INV-20261204-004', 'demo-usr-admin', 'demo-rv-alb-107', 1, -8, '2026-12-04T09:00:00.000Z', '2026-12-04T09:00:00.000Z'),
  ('demo-mov-demo-pj-34-it-2', 'demo-brg-standrollup', '2026-12-04', 'SALE_ISSUE', -1, 115000, -115000, 35, 34, 115000, 115000, 'SALE', 'demo-pj-34', 'demo-pj-34-it-2', NULL, 'Penjualan DEMO-INV-20261204-004', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-04T09:00:00.000Z', '2026-12-04T09:00:00.000Z'),
  ('demo-mov-demo-pj-35-it-2', 'demo-brg-kartunama', '2026-12-05', 'SALE_ISSUE', -5, 14303, -71515, 116, 111, 14303, 14303, 'SALE', 'demo-pj-35', 'demo-pj-35-it-2', NULL, 'Penjualan DEMO-INV-20261205-005', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-05T09:00:00.000Z', '2026-12-05T09:00:00.000Z'),
  ('demo-mov-demo-pj-36-it-1', 'demo-brg-flexi280', '2026-12-06', 'SALE_ISSUE', -12, 11061, -132732, 636, 624, 11061, 11061, 'SALE', 'demo-pj-36', 'demo-pj-36-it-1', NULL, 'Penjualan DEMO-INV-20261206-006', 'demo-usr-admin', 'demo-rv-f280-22', 2, -6, '2026-12-06T09:00:00.000Z', '2026-12-06T09:00:00.000Z'),
  ('demo-mov-demo-pj-36-it-2', 'demo-brg-xbanner', '2026-12-06', 'SALE_ISSUE', -2, 28116, -56232, 59, 57, 28116, 28116, 'SALE', 'demo-pj-36', 'demo-pj-36-it-2', NULL, 'Penjualan DEMO-INV-20261206-006', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-06T09:00:00.000Z', '2026-12-06T09:00:00.000Z'),
  ('demo-mov-demo-pj-37-it-1', 'demo-brg-flexi340', '2026-12-08', 'SALE_ISSUE', -15, 17560, -263400, 174, 159, 17560, 17560, 'SALE', 'demo-pj-37', 'demo-pj-37-it-1', NULL, 'Penjualan DEMO-INV-20261208-007', 'demo-usr-admin', 'demo-rv-f340-22', 2, -7.5, '2026-12-08T09:00:00.000Z', '2026-12-08T09:00:00.000Z'),
  ('demo-mov-demo-pj-38-it-1', 'demo-brg-vinyl', '2026-12-09', 'SALE_ISSUE', -12, 28000, -336000, 148, 136, 28000, 28000, 'SALE', 'demo-pj-38', 'demo-pj-38-it-1', NULL, 'Penjualan DEMO-INV-20261209-008', 'demo-usr-admin', 'demo-rv-vin-152', 1.5, -8, '2026-12-09T09:00:00.000Z', '2026-12-09T09:00:00.000Z'),
  ('demo-mov-demo-pj-39-it-1', 'demo-brg-artpaper', '2026-12-10', 'SALE_ISSUE', -250, 1800, -450000, 1500, 1250, 1800, 1800, 'SALE', 'demo-pj-39', 'demo-pj-39-it-1', NULL, 'Penjualan DEMO-INV-20261210-009', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-10T09:00:00.000Z', '2026-12-10T09:00:00.000Z'),
  ('demo-mov-demo-pj-39-it-2', 'demo-brg-kartunama', '2026-12-10', 'SALE_ISSUE', -4, 14303, -57212, 111, 107, 14303, 14303, 'SALE', 'demo-pj-39', 'demo-pj-39-it-2', NULL, 'Penjualan DEMO-INV-20261210-009', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-10T09:00:00.000Z', '2026-12-10T09:00:00.000Z'),
  ('demo-mov-demo-pj-40-it-1', 'demo-brg-albatros', '2026-12-11', 'SALE_ISSUE', -8, 22800, -182400, 52, 44, 22800, 22800, 'SALE', 'demo-pj-40', 'demo-pj-40-it-1', NULL, 'Penjualan DEMO-INV-20261211-001', 'demo-usr-admin', 'demo-rv-alb-107', 1, -8, '2026-12-11T09:00:00.000Z', '2026-12-11T09:00:00.000Z'),
  ('demo-mov-demo-pj-40-it-2', 'demo-brg-standrollup', '2026-12-11', 'SALE_ISSUE', -1, 115000, -115000, 34, 33, 115000, 115000, 'SALE', 'demo-pj-40', 'demo-pj-40-it-2', NULL, 'Penjualan DEMO-INV-20261211-001', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-11T09:00:00.000Z', '2026-12-11T09:00:00.000Z'),
  ('demo-mov-demo-pj-41-it-2', 'demo-brg-kartunama', '2026-12-13', 'SALE_ISSUE', -5, 14303, -71515, 107, 102, 14303, 14303, 'SALE', 'demo-pj-41', 'demo-pj-41-it-2', NULL, 'Penjualan DEMO-INV-20261213-002', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-13T09:00:00.000Z', '2026-12-13T09:00:00.000Z'),
  ('demo-mov-demo-pj-42-it-1', 'demo-brg-flexi280', '2026-12-14', 'SALE_ISSUE', -20, 11061, -221220, 624, 604, 11061, 11061, 'SALE', 'demo-pj-42', 'demo-pj-42-it-1', NULL, 'Penjualan DEMO-INV-20261214-003', 'demo-usr-admin', 'demo-rv-f280-22', 2, -10, '2026-12-14T09:00:00.000Z', '2026-12-14T09:00:00.000Z'),
  ('demo-mov-demo-pj-42-it-2', 'demo-brg-xbanner', '2026-12-14', 'SALE_ISSUE', -2, 28116, -56232, 57, 55, 28116, 28116, 'SALE', 'demo-pj-42', 'demo-pj-42-it-2', NULL, 'Penjualan DEMO-INV-20261214-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-14T09:00:00.000Z', '2026-12-14T09:00:00.000Z'),
  ('demo-mov-demo-pj-43-it-1', 'demo-brg-flexi340', '2026-12-15', 'SALE_ISSUE', -15, 17560, -263400, 159, 144, 17560, 17560, 'SALE', 'demo-pj-43', 'demo-pj-43-it-1', NULL, 'Penjualan DEMO-INV-20261215-004', 'demo-usr-admin', 'demo-rv-f340-22', 2, -7.5, '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'),
  ('demo-mov-demo-pj-44-it-1', 'demo-brg-vinyl', '2026-12-17', 'SALE_ISSUE', -12, 28000, -336000, 136, 124, 28000, 28000, 'SALE', 'demo-pj-44', 'demo-pj-44-it-1', NULL, 'Penjualan DEMO-INV-20261217-005', 'demo-usr-admin', 'demo-rv-vin-152', 1.5, -8, '2026-12-17T09:00:00.000Z', '2026-12-17T09:00:00.000Z'),
  ('demo-mov-demo-pj-45-it-1', 'demo-brg-artpaper', '2026-12-18', 'SALE_ISSUE', -150, 1800, -270000, 1250, 1100, 1800, 1800, 'SALE', 'demo-pj-45', 'demo-pj-45-it-1', NULL, 'Penjualan DEMO-INV-20261218-006', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-18T09:00:00.000Z', '2026-12-18T09:00:00.000Z'),
  ('demo-mov-demo-pj-45-it-2', 'demo-brg-kartunama', '2026-12-18', 'SALE_ISSUE', -4, 14303, -57212, 102, 98, 14303, 14303, 'SALE', 'demo-pj-45', 'demo-pj-45-it-2', NULL, 'Penjualan DEMO-INV-20261218-006', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-18T09:00:00.000Z', '2026-12-18T09:00:00.000Z'),
  ('demo-mov-demo-pj-46-it-1', 'demo-brg-albatros', '2026-12-19', 'SALE_ISSUE', -8, 22800, -182400, 44, 36, 22800, 22800, 'SALE', 'demo-pj-46', 'demo-pj-46-it-1', NULL, 'Penjualan DEMO-INV-20261219-007', 'demo-usr-admin', 'demo-rv-alb-107', 1, -8, '2026-12-19T09:00:00.000Z', '2026-12-19T09:00:00.000Z'),
  ('demo-mov-demo-pj-46-it-2', 'demo-brg-standrollup', '2026-12-19', 'SALE_ISSUE', -1, 115000, -115000, 33, 32, 115000, 115000, 'SALE', 'demo-pj-46', 'demo-pj-46-it-2', NULL, 'Penjualan DEMO-INV-20261219-007', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-19T09:00:00.000Z', '2026-12-19T09:00:00.000Z'),
  ('demo-mov-demo-pj-47-it-2', 'demo-brg-kartunama', '2026-12-21', 'SALE_ISSUE', -5, 14303, -71515, 98, 93, 14303, 14303, 'SALE', 'demo-pj-47', 'demo-pj-47-it-2', NULL, 'Penjualan DEMO-INV-20261221-008', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-21T09:00:00.000Z', '2026-12-21T09:00:00.000Z'),
  ('demo-mov-demo-pj-48-it-1', 'demo-brg-flexi280', '2026-12-22', 'SALE_ISSUE', -12, 11061, -132732, 604, 592, 11061, 11061, 'SALE', 'demo-pj-48', 'demo-pj-48-it-1', NULL, 'Penjualan DEMO-INV-20261222-009', 'demo-usr-admin', 'demo-rv-f280-22', 2, -6, '2026-12-22T09:00:00.000Z', '2026-12-22T09:00:00.000Z'),
  ('demo-mov-demo-pj-48-it-2', 'demo-brg-xbanner', '2026-12-22', 'SALE_ISSUE', -2, 28116, -56232, 55, 53, 28116, 28116, 'SALE', 'demo-pj-48', 'demo-pj-48-it-2', NULL, 'Penjualan DEMO-INV-20261222-009', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-22T09:00:00.000Z', '2026-12-22T09:00:00.000Z'),
  ('demo-mov-demo-pj-49-it-1', 'demo-brg-flexi340', '2026-12-23', 'SALE_ISSUE', -15, 17560, -263400, 144, 129, 17560, 17560, 'SALE', 'demo-pj-49', 'demo-pj-49-it-1', NULL, 'Penjualan DEMO-INV-20261223-001', 'demo-usr-admin', 'demo-rv-f340-22', 2, -7.5, '2026-12-23T09:00:00.000Z', '2026-12-23T09:00:00.000Z'),
  ('demo-mov-demo-pj-50-it-1', 'demo-brg-vinyl', '2026-12-24', 'SALE_ISSUE', -12, 28000, -336000, 124, 112, 28000, 28000, 'SALE', 'demo-pj-50', 'demo-pj-50-it-1', NULL, 'Penjualan DEMO-INV-20261224-002', 'demo-usr-admin', 'demo-rv-vin-152', 1.5, -8, '2026-12-24T09:00:00.000Z', '2026-12-24T09:00:00.000Z'),
  ('demo-mov-demo-pj-51-it-1', 'demo-brg-artpaper', '2026-12-26', 'SALE_ISSUE', -250, 1800, -450000, 1100, 850, 1800, 1800, 'SALE', 'demo-pj-51', 'demo-pj-51-it-1', NULL, 'Penjualan DEMO-INV-20261226-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-26T09:00:00.000Z', '2026-12-26T09:00:00.000Z'),
  ('demo-mov-demo-pj-51-it-2', 'demo-brg-kartunama', '2026-12-26', 'SALE_ISSUE', -4, 14303, -57212, 93, 89, 14303, 14303, 'SALE', 'demo-pj-51', 'demo-pj-51-it-2', NULL, 'Penjualan DEMO-INV-20261226-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-26T09:00:00.000Z', '2026-12-26T09:00:00.000Z'),
  ('demo-mov-demo-pj-52-it-1', 'demo-brg-albatros', '2026-12-27', 'SALE_ISSUE', -8, 22800, -182400, 36, 28, 22800, 22800, 'SALE', 'demo-pj-52', 'demo-pj-52-it-1', NULL, 'Penjualan DEMO-INV-20261227-004', 'demo-usr-admin', 'demo-rv-alb-107', 1, -8, '2026-12-27T09:00:00.000Z', '2026-12-27T09:00:00.000Z'),
  ('demo-mov-demo-pj-52-it-2', 'demo-brg-standrollup', '2026-12-27', 'SALE_ISSUE', -1, 115000, -115000, 32, 31, 115000, 115000, 'SALE', 'demo-pj-52', 'demo-pj-52-it-2', NULL, 'Penjualan DEMO-INV-20261227-004', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-27T09:00:00.000Z', '2026-12-27T09:00:00.000Z'),
  ('demo-mov-adj-1', 'demo-brg-artpaper', '2026-10-25', 'ADJUSTMENT', 20, 1800, 36000, 850, 870, 1800, 1800, 'STOCK_OPNAME', 'demo-opn-1', NULL, NULL, 'Selisih lebih hasil opname Oktober 2026', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-25T09:00:00.000Z', '2026-10-25T09:00:00.000Z'),
  ('demo-mov-adj-2', 'demo-brg-xbanner', '2026-11-28', 'ADJUSTMENT', -2, 28000, -56000, 53, 51, 28116, 28116, 'STOCK_OPNAME', 'demo-opn-2', NULL, NULL, '2 rangka rusak saat penyimpanan', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-28T09:00:00.000Z', '2026-11-28T09:00:00.000Z'),
  ('demo-mov-waste-1', 'demo-brg-flexi280', '2026-11-14', 'WASTE', -6.6, 11000, -72600, 592, 585.4, 11061, 11061, 'WASTE', 'demo-wst-1', NULL, NULL, 'Tepi roll terlipat saat pemuatan', 'demo-usr-admin', 'demo-rv-f280-22', 2.2, -3, '2026-11-14T09:00:00.000Z', '2026-11-14T09:00:00.000Z'),
  ('demo-mov-waste-2', 'demo-brg-vinyl', '2026-12-16', 'WASTE', -3.2, 28000, -89600, 112, 108.8, 28000, 28000, 'WASTE', 'demo-wst-2', NULL, NULL, 'Uji warna & kalibrasi head cetak', 'demo-usr-admin', 'demo-rv-vin-107', 1.07, -3, '2026-12-16T09:00:00.000Z', '2026-12-16T09:00:00.000Z'),
  ('demo-mov-rpj-1', 'demo-brg-kartunama', '2026-10-14', 'SALE_RETURN', 2, 14200, 28400, 89, 91, 14303, 14301, 'SALE_RETURN', 'demo-rpj-1', 'demo-rpji-1', NULL, 'Retur penjualan DEMO-RPJ-202610-001', 'demo-usr-admin', NULL, NULL, NULL, '2026-10-14T09:00:00.000Z', '2026-10-14T09:00:00.000Z'),
  ('demo-mov-rpj-2', 'demo-brg-xbanner', '2026-11-16', 'SALE_RETURN', 2, 28000, 56000, 51, 53, 28116, 28112, 'SALE_RETURN', 'demo-rpj-2', 'demo-rpji-2', NULL, 'Retur penjualan DEMO-RPJ-202611-002', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-16T09:00:00.000Z', '2026-11-16T09:00:00.000Z'),
  ('demo-mov-rpj-3', 'demo-brg-flexi280', '2026-12-12', 'SALE_RETURN', 3, 11000, 33000, 585.4, 588.4, 11061, 11061, 'SALE_RETURN', 'demo-rpj-3', 'demo-rpji-3', NULL, 'Retur penjualan DEMO-RPJ-202612-003', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-12T09:00:00.000Z', '2026-12-12T09:00:00.000Z'),
  ('demo-mov-rpb-1', 'demo-brg-standrollup', '2026-11-10', 'PURCHASE_RETURN', -1, 115000, -115000, 31, 30, 115000, 115000, 'PURCHASE_RETURN', 'demo-rpb-1', 'demo-rpbi-1', NULL, 'Retur pembelian DEMO-RPB-202611-001', 'demo-usr-admin', NULL, NULL, NULL, '2026-11-10T09:00:00.000Z', '2026-11-10T09:00:00.000Z'),
  ('demo-mov-rpb-2', 'demo-brg-kartunama', '2026-12-08', 'PURCHASE_RETURN', -10, 14118, -141180, 91, 81, 14301, 14301, 'PURCHASE_RETURN', 'demo-rpb-2', 'demo-rpbi-2', NULL, 'Retur pembelian DEMO-RPB-202612-002', 'demo-usr-admin', NULL, NULL, NULL, '2026-12-08T09:00:00.000Z', '2026-12-08T09:00:00.000Z');

-- pinjaman_karyawan (6 baris)
INSERT INTO "demo"."pinjaman_karyawan" ("id", "actor_id", "tanggal", "jumlah", "jenis", "keterangan", "keuangan_ref_id", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pinj-1', 'demo-act-budi', '2026-09-14', 600000, 'TARIK', 'Kasbon kebutuhan keluarga (simulasi)', 'demo-kas-pinj-1', 'demo-usr-manager', '2026-09-14T10:00:00.000Z', '2026-09-14T10:00:00.000Z'),
  ('demo-pinj-3', 'demo-act-budi', '2026-10-20', 300000, 'BAYAR_TUNAI', 'Pelunasan tunai kasbon September', 'demo-kas-pinj-3', 'demo-usr-manager', '2026-10-20T14:00:00.000Z', '2026-10-20T14:00:00.000Z'),
  ('demo-pinj-4', 'demo-act-dina', '2026-11-12', 400000, 'TARIK', 'Kasbon servis motor (simulasi)', 'demo-kas-pinj-4', 'demo-usr-manager', '2026-11-12T10:00:00.000Z', '2026-11-12T10:00:00.000Z'),
  ('demo-pinj-6', 'demo-act-agung', '2026-12-08', 500000, 'TARIK', 'Kasbon operasional pribadi (simulasi)', 'demo-kas-pinj-6', 'demo-usr-manager', '2026-12-08T10:00:00.000Z', '2026-12-08T10:00:00.000Z');
INSERT INTO "demo"."pinjaman_karyawan" ("id", "actor_id", "tanggal", "jumlah", "jenis", "keterangan", "keuangan_ref_id", "proses_gaji_id", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pinj-2', 'demo-act-budi', '2026-09-30', 300000, 'POTONG_GAJI', 'Potong gaji September 2026', 'demo-kas-pgaji-202609-pot', 'demo-pgaji-202609', 'demo-usr-admin', '2026-09-30T15:00:00.000Z', '2026-09-30T15:00:00.000Z'),
  ('demo-pinj-5', 'demo-act-dina', '2026-11-30', 200000, 'POTONG_GAJI', 'Potong gaji November 2026', 'demo-kas-pgaji-202611-pot', 'demo-pgaji-202611', 'demo-usr-admin', '2026-11-30T15:00:00.000Z', '2026-11-30T15:00:00.000Z');

-- proses_gaji (3 baris)
INSERT INTO "demo"."proses_gaji" ("id", "periode", "tanggal_bayar", "status", "metode_bayar", "total_bruto", "total_potongan_kasbon", "total_neto", "catatan", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-pgaji-202609', '2026-09', '2026-09-30', 'DIBAYAR', 'TRANSFER', 8050000, 300000, 7750000, 'Payroll simulasi 2026-09', 'demo-usr-admin', '2026-09-30T15:00:00.000Z', '2026-09-30T15:00:00.000Z'),
  ('demo-pgaji-202610', '2026-10', '2026-10-31', 'DIBAYAR', 'TRANSFER', 8050000, 0, 8050000, 'Payroll simulasi 2026-10', 'demo-usr-admin', '2026-10-31T15:00:00.000Z', '2026-10-31T15:00:00.000Z'),
  ('demo-pgaji-202611', '2026-11', '2026-11-30', 'DIBAYAR', 'TRANSFER', 8050000, 200000, 7850000, 'Payroll simulasi 2026-11', 'demo-usr-admin', '2026-11-30T15:00:00.000Z', '2026-11-30T15:00:00.000Z');

-- slip_gaji (6 baris)
INSERT INTO "demo"."slip_gaji" ("id", "proses_gaji_id", "actor_id", "bruto", "potongan_kasbon", "neto", "status", "metode_bayar", "keuangan_ref_id", "komponen_snapshot", "catatan", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-slip-2026-09-dina', 'demo-pgaji-202609', 'demo-act-dina', 3900000, 0, 3900000, 'DIBAYAR', 'TRANSFER', 'demo-kas-demo-pgaji-202609', '{"items":[{"nama":"Gaji Pokok","nominal":3500000},{"nama":"Tunjangan Kehadiran","nominal":400000}]}'::jsonb, 'Simulasi', '2026-09-30T15:00:00.000Z', '2026-09-30T15:00:00.000Z'),
  ('demo-slip-2026-09-budi', 'demo-pgaji-202609', 'demo-act-budi', 4150000, 300000, 3850000, 'DIBAYAR', 'TRANSFER', 'demo-kas-demo-pgaji-202609', '{"items":[{"nama":"Gaji Pokok","nominal":3800000},{"nama":"Bonus Target Produksi","nominal":350000}]}'::jsonb, 'Simulasi', '2026-09-30T15:00:00.000Z', '2026-09-30T15:00:00.000Z'),
  ('demo-slip-2026-10-dina', 'demo-pgaji-202610', 'demo-act-dina', 3900000, 0, 3900000, 'DIBAYAR', 'TRANSFER', 'demo-kas-demo-pgaji-202610', '{"items":[{"nama":"Gaji Pokok","nominal":3500000},{"nama":"Tunjangan Kehadiran","nominal":400000}]}'::jsonb, 'Simulasi', '2026-10-31T15:00:00.000Z', '2026-10-31T15:00:00.000Z'),
  ('demo-slip-2026-10-budi', 'demo-pgaji-202610', 'demo-act-budi', 4150000, 0, 4150000, 'DIBAYAR', 'TRANSFER', 'demo-kas-demo-pgaji-202610', '{"items":[{"nama":"Gaji Pokok","nominal":3800000},{"nama":"Bonus Target Produksi","nominal":350000}]}'::jsonb, 'Simulasi', '2026-10-31T15:00:00.000Z', '2026-10-31T15:00:00.000Z'),
  ('demo-slip-2026-11-dina', 'demo-pgaji-202611', 'demo-act-dina', 3900000, 200000, 3700000, 'DIBAYAR', 'TRANSFER', 'demo-kas-demo-pgaji-202611', '{"items":[{"nama":"Gaji Pokok","nominal":3500000},{"nama":"Tunjangan Kehadiran","nominal":400000}]}'::jsonb, 'Simulasi', '2026-11-30T15:00:00.000Z', '2026-11-30T15:00:00.000Z'),
  ('demo-slip-2026-11-budi', 'demo-pgaji-202611', 'demo-act-budi', 4150000, 0, 4150000, 'DIBAYAR', 'TRANSFER', 'demo-kas-demo-pgaji-202611', '{"items":[{"nama":"Gaji Pokok","nominal":3800000},{"nama":"Bonus Target Produksi","nominal":350000}]}'::jsonb, 'Simulasi', '2026-11-30T15:00:00.000Z', '2026-11-30T15:00:00.000Z');

-- keuangan (82 baris)
INSERT INTO "demo"."keuangan" ("id", "tanggal", "periode_id", "kategori_transaksi", "debit", "kredit", "keperluan", "catatan", "saldo", "omzet", "biaya_operasional", "biaya_bahan", "laba_bersih", "urutan_tampilan", "dibuat_oleh", "status_transaksi", "reference_type", "reference_id", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-kas-modal', '2026-09-01', 'demo-per-202609', 'MODAL', 45000000, 0, 'Setoran modal awal usaha simulasi [REF:demo-modal-01]', 'Saldo pembukaan periode September 2026', 45000000, 0, 0, 0, 0, 1, 'demo-usr-admin', 'POSTED', 'MANUAL', 'demo-modal-01', '2026-09-01T10:00:00.000Z', '2026-09-01T10:00:00.000Z'),
  ('demo-kas-demo-pb-2', '2026-09-03', 'demo-per-202609', 'HPP', 0, 6260400, 'Pembelian bahan DEMO-PB-202609-002 [REF:demo-pb-2]', '', 38739600, 0, 0, 6260400, -6260400, 2, 'demo-usr-admin', 'POSTED', 'PURCHASE', 'demo-pb-2', '2026-09-03T10:00:00.000Z', '2026-09-03T10:00:00.000Z'),
  ('demo-kas-demo-pb-3', '2026-09-04', 'demo-per-202609', 'HPP', 0, 3320000, 'Pembelian bahan DEMO-PB-202609-003 [REF:demo-pb-3]', '', 35419600, 0, 0, 9580400, -9580400, 3, 'demo-usr-admin', 'POSTED', 'PURCHASE', 'demo-pb-3', '2026-09-04T10:00:00.000Z', '2026-09-04T10:00:00.000Z'),
  ('demo-kas-demo-pb-4', '2026-09-05', 'demo-per-202609', 'HPP', 0, 3960001, 'Pembelian bahan DEMO-PB-202609-004 [REF:demo-pb-4]', '', 31459599, 0, 0, 13540401, -13540401, 4, 'demo-usr-admin', 'POSTED', 'PURCHASE', 'demo-pb-4', '2026-09-05T10:00:00.000Z', '2026-09-05T10:00:00.000Z'),
  ('demo-kas-demo-pj-1', '2026-09-06', 'demo-per-202609', 'OMZET', 638250, 0, 'Penjualan DEMO-INV-20260906-001 - CV Nusantara Kreatif [REF:demo-pj-1]', '', 32097849, 638250, 0, 13540401, -12902151, 5, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-1', '2026-09-06T10:00:00.000Z', '2026-09-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-2', '2026-09-09', 'demo-per-202609', 'OMZET', 811410, 0, 'Penjualan DEMO-INV-20260909-002 - PT Sentosa Properti [REF:demo-pj-2]', '', 32909259, 1449660, 0, 13540401, -12090741, 6, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-2', '2026-09-09T10:00:00.000Z', '2026-09-09T10:00:00.000Z'),
  ('demo-kas-demo-pb-5', '2026-09-10', 'demo-per-202609', 'HPP', 0, 1320000, 'Pembelian bahan DEMO-PB-202609-005 [REF:demo-pb-5]', '', 31589259, 1449660, 0, 14860401, -13410741, 7, 'demo-usr-admin', 'POSTED', 'PURCHASE', 'demo-pb-5', '2026-09-10T10:00:00.000Z', '2026-09-10T10:00:00.000Z'),
  ('demo-kas-demo-pj-3', '2026-09-12', 'demo-per-202609', 'OMZET', 1120000, 0, 'Penjualan DEMO-INV-20260912-003 - Kopi Senja Bersama [REF:demo-pj-3]', '', 32709259, 2569660, 0, 14860401, -12290741, 8, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-3', '2026-09-12T10:00:00.000Z', '2026-09-12T10:00:00.000Z'),
  ('demo-kas-pinj-1', '2026-09-14', 'demo-per-202609', 'KASBON', 0, 600000, 'Kasbon karyawan - Kasbon kebutuhan keluarga (simulasi) [REF:demo-pinj-1]', '', 32109259, 2569660, 0, 14860401, -12290741, 9, 'demo-usr-admin', 'POSTED', 'PINJAMAN_KARYAWAN', 'demo-pinj-1', '2026-09-14T10:00:00.000Z', '2026-09-14T10:00:00.000Z'),
  ('demo-kas-demo-pj-4', '2026-09-15', 'demo-per-202609', 'OMZET', 625000, 0, 'Penjualan DEMO-INV-20260915-004 - Andi Wijaya [REF:demo-pj-4]', '', 32734259, 3194660, 0, 14860401, -11665741, 10, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-4', '2026-09-15T10:00:00.000Z', '2026-09-15T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-1', '2026-09-18', 'demo-per-202609', 'HPP', 0, 9101920, 'Pembayaran hutang DEMO-PB-202609-001 [REF:demo-pb-1]', '', 23632339, 3194660, 0, 23962321, -20767661, 11, 'demo-usr-admin', 'POSTED', 'DEBT_PAYMENT', 'demo-pb-1', '2026-09-18T10:00:00.000Z', '2026-09-18T10:00:00.000Z'),
  ('demo-kas-demo-pj-6', '2026-09-21', 'demo-per-202609', 'OMZET', 536000, 0, 'Penjualan DEMO-INV-20260921-006 - EO Gemilang Acara [REF:demo-pj-6]', '', 24168339, 3730660, 0, 23962321, -20231661, 12, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-6', '2026-09-21T10:00:00.000Z', '2026-09-21T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-5', '2026-09-24', 'demo-per-202609', 'PIUTANG', 438450, 0, 'Pembayaran piutang DEMO-INV-20260918-005 - Klinik Sehat Prima [REF:demo-pj-5]', '', 24606789, 4169110, 0, 23962321, -19793211, 13, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-5', '2026-09-24T10:00:00.000Z', '2026-09-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-7', '2026-09-24', 'demo-per-202609', 'PIUTANG', 258000, 0, 'Pembayaran piutang DEMO-INV-20260924-007 - Rina Lestari [REF:demo-pj-7]', '', 24864789, 4427110, 0, 23962321, -19535211, 14, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-7', '2026-09-24T10:00:00.000Z', '2026-09-24T10:00:00.000Z'),
  ('demo-kas-demo-pj-8', '2026-09-27', 'demo-per-202609', 'OMZET', 811410, 0, 'Penjualan DEMO-INV-20260927-008 - Universitas Harapan Demo [REF:demo-pj-8]', '', 25676199, 5238520, 0, 23962321, -18723801, 15, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-8', '2026-09-27T10:00:00.000Z', '2026-09-27T10:00:00.000Z'),
  ('demo-kas-util-202609', '2026-09-28', 'demo-per-202609', 'BIAYA', 0, 950000, 'Listrik & internet studio September 2026', '', 24726199, 5238520, 950000, 23962321, -19673801, 16, 'demo-usr-admin', 'POSTED', 'MANUAL', NULL, '2026-09-28T10:00:00.000Z', '2026-09-28T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609', '2026-09-30', 'demo-per-202609', 'GAJI', 0, 7750000, 'Pembayaran gaji karyawan periode 2026-09 [REF:demo-pgaji-202609]', '', 16976199, 5238520, 8700000, 23962321, -27423801, 17, 'demo-usr-admin', 'POSTED', 'PAYROLL', 'demo-pgaji-202609', '2026-09-30T10:00:00.000Z', '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609-pot', '2026-09-30', 'demo-per-202609', 'KASBON', 300000, 0, 'Potongan kasbon lewat gaji periode 2026-09 [REF:demo-pgaji-202609]', '', 17276199, 5238520, 8700000, 23962321, -27423801, 18, 'demo-usr-admin', 'POSTED', 'PAYROLL', 'demo-pgaji-202609', '2026-09-30T10:00:00.000Z', '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pj-9', '2026-10-04', 'demo-per-202610', 'OMZET', 720000, 0, 'Penjualan DEMO-INV-20261004-001 - Toko Roti Harmoni [REF:demo-pj-9]', '', 17996199, 5958520, 8700000, 23962321, -26703801, 19, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-9', '2026-10-04T10:00:00.000Z', '2026-10-04T10:00:00.000Z'),
  ('demo-kas-demo-pb-6', '2026-10-05', 'demo-per-202610', 'HPP', 0, 4329033, 'Pembelian bahan DEMO-PB-202610-006 [REF:demo-pb-6]', '', 13667166, 5958520, 8700000, 28291354, -31032834, 20, 'demo-usr-admin', 'POSTED', 'PURCHASE', 'demo-pb-6', '2026-10-05T10:00:00.000Z', '2026-10-05T10:00:00.000Z'),
  ('demo-kas-demo-pj-11', '2026-10-09', 'demo-per-202610', 'OMZET', 440000, 0, 'Penjualan DEMO-INV-20261009-003 - Bima Saputra [REF:demo-pj-11]', '', 14107166, 6398520, 8700000, 28291354, -30592834, 21, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-11', '2026-10-09T10:00:00.000Z', '2026-10-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-12', '2026-10-12', 'demo-per-202610', 'OMZET', 360000, 0, 'Penjualan DEMO-INV-20261012-004 - Studio Arsitek Ruang [REF:demo-pj-12]', '', 14467166, 6758520, 8700000, 28291354, -30232834, 22, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-12', '2026-10-12T10:00:00.000Z', '2026-10-12T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-10', '2026-10-13', 'demo-per-202610', 'PIUTANG', 632700, 0, 'Pembayaran piutang DEMO-INV-20261007-002 - Hotel Puncak Indah [REF:demo-pj-10]', '', 15099866, 7391220, 8700000, 28291354, -29600134, 23, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-10', '2026-10-13T10:00:00.000Z', '2026-10-13T10:00:00.000Z'),
  ('demo-kas-demo-rpj-1', '2026-10-14', 'demo-per-202610', 'RETUR_PENJUALAN', 0, 60000, 'Refund retur penjualan DEMO-RPJ-202610-001 [REF:demo-rpj-1]', '', 15039866, 7331220, 8700000, 28291354, -29660134, 24, 'demo-usr-admin', 'POSTED', 'SALE_RETURN', 'demo-rpj-1', '2026-10-14T10:00:00.000Z', '2026-10-14T10:00:00.000Z'),
  ('demo-kas-demo-pj-13', '2026-10-15', 'demo-per-202610', 'OMZET', 645000, 0, 'Penjualan DEMO-INV-20261015-005 - Pelanggan Umum [REF:demo-pj-13]', '', 15684866, 7976220, 8700000, 28291354, -29015134, 25, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-13', '2026-10-15T10:00:00.000Z', '2026-10-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-maklon-1', '2026-10-16', 'demo-per-202610', 'OMZET', 1850000, 0, 'Penjualan DEMO-INV-20261016-091 - Kopi Senja Bersama [REF:demo-pj-maklon-1]', '', 17534866, 9826220, 8700000, 28291354, -27165134, 26, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-maklon-1', '2026-10-16T10:00:00.000Z', '2026-10-16T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-14', '2026-10-18', 'demo-per-202610', 'PIUTANG', 324564, 0, 'Pembayaran piutang DEMO-INV-20261018-006 - CV Nusantara Kreatif [REF:demo-pj-14]', '', 17859430, 10150784, 8700000, 28291354, -26840570, 27, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-14', '2026-10-18T10:00:00.000Z', '2026-10-18T10:00:00.000Z'),
  ('demo-kas-pinj-3', '2026-10-20', 'demo-per-202610', 'KASBON', 300000, 0, 'Pengembalian kasbon - Pelunasan tunai kasbon September [REF:demo-pinj-3]', '', 18159430, 10150784, 8700000, 28291354, -26840570, 28, 'demo-usr-admin', 'POSTED', 'PINJAMAN_KARYAWAN', 'demo-pinj-3', '2026-10-20T10:00:00.000Z', '2026-10-20T10:00:00.000Z'),
  ('demo-kas-demo-pj-16', '2026-10-23', 'demo-per-202610', 'OMZET', 570000, 0, 'Penjualan DEMO-INV-20261023-008 - Kopi Senja Bersama [REF:demo-pj-16]', '', 18729430, 10720784, 8700000, 28291354, -26270570, 29, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-16', '2026-10-23T10:00:00.000Z', '2026-10-23T10:00:00.000Z'),
  ('demo-kas-demo-pj-17', '2026-10-26', 'demo-per-202610', 'OMZET', 440000, 0, 'Penjualan DEMO-INV-20261026-009 - Andi Wijaya [REF:demo-pj-17]', '', 19169430, 11160784, 8700000, 28291354, -25830570, 30, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-17', '2026-10-26T10:00:00.000Z', '2026-10-26T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-15', '2026-10-26', 'demo-per-202610', 'PIUTANG', 1243200, 0, 'Pembayaran piutang DEMO-INV-20261020-007 - PT Sentosa Properti [REF:demo-pj-15]', '', 20412630, 12403984, 8700000, 28291354, -24587370, 31, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-15', '2026-10-26T10:00:00.000Z', '2026-10-26T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-maklon-1', '2026-10-28', 'demo-per-202610', 'HPP', 0, 1250000, 'Pembayaran hutang MK-00001 [REF:demo-pb-maklon-1]', '', 19162630, 12403984, 8700000, 29541354, -25837370, 32, 'demo-usr-admin', 'POSTED', 'DEBT_PAYMENT', 'demo-pb-maklon-1', '2026-10-28T10:00:00.000Z', '2026-10-28T10:00:00.000Z'),
  ('demo-kas-demo-pj-18', '2026-10-29', 'demo-per-202610', 'OMZET', 594960, 0, 'Penjualan DEMO-INV-20261029-001 - Klinik Sehat Prima [REF:demo-pj-18]', '', 19757590, 12998944, 8700000, 29541354, -25242410, 33, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-18', '2026-10-29T10:00:00.000Z', '2026-10-29T10:00:00.000Z'),
  ('demo-kas-util-202610', '2026-10-29', 'demo-per-202610', 'BIAYA', 0, 1150000, 'Listrik, internet & kurir Oktober 2026', '', 18607590, 12998944, 9850000, 29541354, -26392410, 34, 'demo-usr-admin', 'POSTED', 'MANUAL', NULL, '2026-10-29T10:00:00.000Z', '2026-10-29T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202610', '2026-10-31', 'demo-per-202610', 'GAJI', 0, 8050000, 'Pembayaran gaji karyawan periode 2026-10 [REF:demo-pgaji-202610]', '', 10557590, 12998944, 17900000, 29541354, -34442410, 35, 'demo-usr-admin', 'POSTED', 'PAYROLL', 'demo-pgaji-202610', '2026-10-31T10:00:00.000Z', '2026-10-31T10:00:00.000Z'),
  ('demo-kas-demo-pj-19', '2026-11-02', 'demo-per-202611', 'OMZET', 575000, 0, 'Penjualan DEMO-INV-20261102-001 - EO Gemilang Acara [REF:demo-pj-19]', '', 11132590, 13573944, 17900000, 29541354, -33867410, 36, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-19', '2026-11-02T10:00:00.000Z', '2026-11-02T10:00:00.000Z'),
  ('demo-kas-demo-pb-8', '2026-11-08', 'demo-per-202611', 'HPP', 0, 2580012, 'Pembelian bahan DEMO-PB-202611-008 [REF:demo-pb-8]', '', 8552578, 13573944, 17900000, 32121366, -36447422, 37, 'demo-usr-admin', 'POSTED', 'PURCHASE', 'demo-pb-8', '2026-11-08T10:00:00.000Z', '2026-11-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-21', '2026-11-08', 'demo-per-202611', 'PIUTANG', 319680, 0, 'Pembayaran piutang DEMO-INV-20261108-003 - Universitas Harapan Demo [REF:demo-pj-21]', '', 8872258, 13893624, 17900000, 32121366, -36127742, 38, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-21', '2026-11-08T10:00:00.000Z', '2026-11-08T10:00:00.000Z'),
  ('demo-kas-demo-pj-22', '2026-11-10', 'demo-per-202611', 'OMZET', 570000, 0, 'Penjualan DEMO-INV-20261110-004 - Toko Roti Harmoni [REF:demo-pj-22]', '', 9442258, 14463624, 17900000, 32121366, -35557742, 39, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-22', '2026-11-10T10:00:00.000Z', '2026-11-10T10:00:00.000Z'),
  ('demo-kas-demo-rpb-1', '2026-11-10', 'demo-per-202611', 'RETUR_HPP', 115000, 0, 'Refund retur pembelian DEMO-RPB-202611-001 [REF:demo-rpb-1]', '', 9557258, 14463624, 17900000, 32006366, -35442742, 40, 'demo-usr-admin', 'POSTED', 'PURCHASE_RETURN', 'demo-rpb-1', '2026-11-10T10:00:00.000Z', '2026-11-10T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-20', '2026-11-11', 'demo-per-202611', 'PIUTANG', 815000, 0, 'Pembayaran piutang DEMO-INV-20261105-002 - Rina Lestari [REF:demo-pj-20]', '', 10372258, 15278624, 17900000, 32006366, -34627742, 41, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-20', '2026-11-11T10:00:00.000Z', '2026-11-11T10:00:00.000Z'),
  ('demo-kas-pinj-4', '2026-11-12', 'demo-per-202611', 'KASBON', 0, 400000, 'Kasbon karyawan - Kasbon servis motor (simulasi) [REF:demo-pinj-4]', '', 9972258, 15278624, 17900000, 32006366, -34627742, 42, 'demo-usr-admin', 'POSTED', 'PINJAMAN_KARYAWAN', 'demo-pinj-4', '2026-11-12T10:00:00.000Z', '2026-11-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-23', '2026-11-13', 'demo-per-202611', 'OMZET', 438450, 0, 'Penjualan DEMO-INV-20261113-005 - Hotel Puncak Indah [REF:demo-pj-23]', '', 10410708, 15717074, 17900000, 32006366, -34189292, 43, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-23', '2026-11-13T10:00:00.000Z', '2026-11-13T10:00:00.000Z'),
  ('demo-kas-demo-pj-24', '2026-11-15', 'demo-per-202611', 'OMZET', 410000, 0, 'Penjualan DEMO-INV-20261115-006 - Bima Saputra [REF:demo-pj-24]', '', 10820708, 16127074, 17900000, 32006366, -33779292, 44, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-24', '2026-11-15T10:00:00.000Z', '2026-11-15T10:00:00.000Z'),
  ('demo-kas-demo-rpj-2', '2026-11-16', 'demo-per-202611', 'RETUR_PENJUALAN', 0, 110000, 'Refund retur penjualan DEMO-RPJ-202611-002 [REF:demo-rpj-2]', '', 10710708, 16017074, 17900000, 32006366, -33889292, 45, 'demo-usr-admin', 'POSTED', 'SALE_RETURN', 'demo-rpj-2', '2026-11-16T10:00:00.000Z', '2026-11-16T10:00:00.000Z'),
  ('demo-kas-demo-pj-26', '2026-11-20', 'demo-per-202611', 'OMZET', 815000, 0, 'Penjualan DEMO-INV-20261120-008 - Pelanggan Umum [REF:demo-pj-26]', '', 11525708, 16832074, 17900000, 32006366, -33074292, 46, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-26', '2026-11-20T10:00:00.000Z', '2026-11-20T10:00:00.000Z'),
  ('demo-kas-demo-pj-27', '2026-11-22', 'demo-per-202611', 'OMZET', 1243200, 0, 'Penjualan DEMO-INV-20261122-009 - CV Nusantara Kreatif [REF:demo-pj-27]', '', 12768908, 18075274, 17900000, 32006366, -31831092, 47, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-27', '2026-11-22T10:00:00.000Z', '2026-11-22T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-25', '2026-11-24', 'demo-per-202611', 'PIUTANG', 575000, 0, 'Pembayaran piutang DEMO-INV-20261118-007 - Studio Arsitek Ruang [REF:demo-pj-25]', '', 13343908, 18650274, 17900000, 32006366, -31256092, 48, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-25', '2026-11-24T10:00:00.000Z', '2026-11-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-28', '2026-11-24', 'demo-per-202611', 'PIUTANG', 253080, 0, 'Pembayaran piutang DEMO-INV-20261124-001 - PT Sentosa Properti [REF:demo-pj-28]', '', 13596988, 18903354, 17900000, 32006366, -31003012, 49, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-28', '2026-11-24T10:00:00.000Z', '2026-11-24T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-7', '2026-11-25', 'demo-per-202611', 'HPP', 0, 3108000, 'Pembayaran hutang DEMO-PB-202611-007 [REF:demo-pb-7]', '', 10488988, 18903354, 17900000, 35114366, -34111012, 50, 'demo-usr-admin', 'POSTED', 'DEBT_PAYMENT', 'demo-pb-7', '2026-11-25T10:00:00.000Z', '2026-11-25T10:00:00.000Z'),
  ('demo-kas-demo-pj-29', '2026-11-26', 'demo-per-202611', 'OMZET', 395000, 0, 'Penjualan DEMO-INV-20261126-002 - Kopi Senja Bersama [REF:demo-pj-29]', '', 10883988, 19298354, 17900000, 35114366, -33716012, 51, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-29', '2026-11-26T10:00:00.000Z', '2026-11-26T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-30', '2026-11-28', 'demo-per-202611', 'PIUTANG', 610000, 0, 'Pembayaran piutang DEMO-INV-20261128-003 - Andi Wijaya [REF:demo-pj-30]', '', 11493988, 19908354, 17900000, 35114366, -33106012, 52, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-30', '2026-11-28T10:00:00.000Z', '2026-11-28T10:00:00.000Z'),
  ('demo-kas-util-202611', '2026-11-28', 'demo-per-202611', 'BIAYA', 0, 1200000, 'Sewa peralatan & listrik November 2026', '', 10293988, 19908354, 19100000, 35114366, -34306012, 53, 'demo-usr-admin', 'POSTED', 'MANUAL', NULL, '2026-11-28T10:00:00.000Z', '2026-11-28T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611', '2026-11-30', 'demo-per-202611', 'GAJI', 0, 7850000, 'Pembayaran gaji karyawan periode 2026-11 [REF:demo-pgaji-202611]', '', 2443988, 19908354, 26950000, 35114366, -42156012, 54, 'demo-usr-admin', 'POSTED', 'PAYROLL', 'demo-pgaji-202611', '2026-11-30T10:00:00.000Z', '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611-pot', '2026-11-30', 'demo-per-202611', 'KASBON', 200000, 0, 'Potongan kasbon lewat gaji periode 2026-11 [REF:demo-pgaji-202611]', '', 2643988, 19908354, 26950000, 35114366, -42156012, 55, 'demo-usr-admin', 'POSTED', 'PAYROLL', 'demo-pgaji-202611', '2026-11-30T10:00:00.000Z', '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pj-31', '2026-12-01', 'demo-per-202612', 'OMZET', 638250, 0, 'Penjualan DEMO-INV-20261201-001 - Klinik Sehat Prima [REF:demo-pj-31]', '', 3282238, 20546604, 26950000, 35114366, -41517762, 56, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-31', '2026-12-01T10:00:00.000Z', '2026-12-01T10:00:00.000Z'),
  ('demo-kas-demo-pj-32', '2026-12-02', 'demo-per-202612', 'OMZET', 731000, 0, 'Penjualan DEMO-INV-20261202-002 - EO Gemilang Acara [REF:demo-pj-32]', '', 4013238, 21277604, 26950000, 35114366, -40786762, 57, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-32', '2026-12-02T10:00:00.000Z', '2026-12-02T10:00:00.000Z'),
  ('demo-kas-demo-pj-33', '2026-12-03', 'demo-per-202612', 'OMZET', 815000, 0, 'Penjualan DEMO-INV-20261203-003 - Rina Lestari [REF:demo-pj-33]', '', 4828238, 22092604, 26950000, 35114366, -39971762, 58, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-33', '2026-12-03T10:00:00.000Z', '2026-12-03T10:00:00.000Z'),
  ('demo-kas-demo-pj-34', '2026-12-04', 'demo-per-202612', 'OMZET', 632700, 0, 'Penjualan DEMO-INV-20261204-004 - Universitas Harapan Demo [REF:demo-pj-34]', '', 5460938, 22725304, 26950000, 35114366, -39339062, 59, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-34', '2026-12-04T10:00:00.000Z', '2026-12-04T10:00:00.000Z'),
  ('demo-kas-demo-pj-36', '2026-12-06', 'demo-per-202612', 'OMZET', 399600, 0, 'Penjualan DEMO-INV-20261206-006 - Hotel Puncak Indah [REF:demo-pj-36]', '', 5860538, 23124904, 26950000, 35114366, -38939462, 60, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-36', '2026-12-06T10:00:00.000Z', '2026-12-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-37', '2026-12-08', 'demo-per-202612', 'OMZET', 645000, 0, 'Penjualan DEMO-INV-20261208-007 - Bima Saputra [REF:demo-pj-37]', '', 6505538, 23769904, 26950000, 35114366, -38294462, 61, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-37', '2026-12-08T10:00:00.000Z', '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-rpb-2', '2026-12-08', 'demo-per-202612', 'RETUR_HPP', 141180, 0, 'Refund retur pembelian DEMO-RPB-202612-002 [REF:demo-rpb-2]', '', 6646718, 23769904, 26950000, 34973186, -38153282, 62, 'demo-usr-admin', 'POSTED', 'PURCHASE_RETURN', 'demo-rpb-2', '2026-12-08T10:00:00.000Z', '2026-12-08T10:00:00.000Z'),
  ('demo-kas-pinj-6', '2026-12-08', 'demo-per-202612', 'KASBON', 0, 500000, 'Kasbon karyawan - Kasbon operasional pribadi (simulasi) [REF:demo-pinj-6]', '', 6146718, 23769904, 26950000, 34973186, -38153282, 63, 'demo-usr-admin', 'POSTED', 'PINJAMAN_KARYAWAN', 'demo-pinj-6', '2026-12-08T10:00:00.000Z', '2026-12-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-35', '2026-12-08', 'demo-per-202612', 'PIUTANG', 197500, 0, 'Pembayaran piutang DEMO-INV-20261205-005 - Toko Roti Harmoni [REF:demo-pj-35]', '', 6344218, 23967404, 26950000, 34973186, -37955782, 64, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-35', '2026-12-08T10:00:00.000Z', '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-pj-38', '2026-12-09', 'demo-per-202612', 'OMZET', 731000, 0, 'Penjualan DEMO-INV-20261209-008 - Studio Arsitek Ruang [REF:demo-pj-38]', '', 7075218, 24698404, 26950000, 34973186, -37224782, 65, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-38', '2026-12-09T10:00:00.000Z', '2026-12-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-39', '2026-12-10', 'demo-per-202612', 'OMZET', 1265000, 0, 'Penjualan DEMO-INV-20261210-009 - Pelanggan Umum [REF:demo-pj-39]', '', 8340218, 25963404, 26950000, 34973186, -35959782, 66, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-39', '2026-12-10T10:00:00.000Z', '2026-12-10T10:00:00.000Z'),
  ('demo-kas-demo-rpj-3', '2026-12-12', 'demo-per-202612', 'RETUR_PENJUALAN', 0, 75000, 'Refund retur penjualan DEMO-RPJ-202612-003 [REF:demo-rpj-3]', '', 8265218, 25888404, 26950000, 34973186, -36034782, 67, 'demo-usr-admin', 'POSTED', 'SALE_RETURN', 'demo-rpj-3', '2026-12-12T10:00:00.000Z', '2026-12-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-41', '2026-12-13', 'demo-per-202612', 'OMZET', 438450, 0, 'Penjualan DEMO-INV-20261213-002 - PT Sentosa Properti [REF:demo-pj-41]', '', 8703668, 26326854, 26950000, 34973186, -35596332, 68, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-41', '2026-12-13T10:00:00.000Z', '2026-12-13T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-40', '2026-12-14', 'demo-per-202612', 'PIUTANG', 316350, 0, 'Pembayaran piutang DEMO-INV-20261211-001 - CV Nusantara Kreatif [REF:demo-pj-40]', '', 9020018, 26643204, 26950000, 34973186, -35279982, 69, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-40', '2026-12-14T10:00:00.000Z', '2026-12-14T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-42', '2026-12-14', 'demo-per-202612', 'PIUTANG', 214400, 0, 'Pembayaran piutang DEMO-INV-20261214-003 - Kopi Senja Bersama [REF:demo-pj-42]', '', 9234418, 26857604, 26950000, 34973186, -35065582, 70, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-42', '2026-12-14T10:00:00.000Z', '2026-12-14T10:00:00.000Z'),
  ('demo-kas-demo-pj-43', '2026-12-15', 'demo-per-202612', 'OMZET', 645000, 0, 'Penjualan DEMO-INV-20261215-004 - Andi Wijaya [REF:demo-pj-43]', '', 9879418, 27502604, 26950000, 34973186, -34420582, 71, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-43', '2026-12-15T10:00:00.000Z', '2026-12-15T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-9', '2026-12-15', 'demo-per-202612', 'HPP', 0, 1500000, 'Pembayaran hutang DEMO-PB-202612-009 [REF:demo-pb-9]', '', 8379418, 27502604, 26950000, 36473186, -35920582, 72, 'demo-usr-admin', 'POSTED', 'DEBT_PAYMENT', 'demo-pb-9', '2026-12-15T10:00:00.000Z', '2026-12-15T10:00:00.000Z'),
  ('demo-kas-demo-pb-maklon-2', '2026-12-16', 'demo-per-202612', 'HPP', 0, 1750000, 'Pembelian maklon MK-00002 [REF:demo-pb-maklon-2]', '', 6629418, 27502604, 26950000, 38223186, -37670582, 73, 'demo-usr-admin', 'POSTED', 'PURCHASE_MAKLON', 'demo-pb-maklon-2', '2026-12-16T10:00:00.000Z', '2026-12-16T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-maklon-2', '2026-12-16', 'demo-per-202612', 'PIUTANG', 1300000, 0, 'Pembayaran piutang DEMO-INV-20261216-092 - Hotel Puncak Indah [REF:demo-pj-maklon-2]', '', 7929418, 28802604, 26950000, 38223186, -36370582, 74, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-maklon-2', '2026-12-16T10:00:00.000Z', '2026-12-16T10:00:00.000Z'),
  ('demo-kas-demo-pj-44', '2026-12-17', 'demo-per-202612', 'OMZET', 811410, 0, 'Penjualan DEMO-INV-20261217-005 - Klinik Sehat Prima [REF:demo-pj-44]', '', 8740828, 29614014, 26950000, 38223186, -35559172, 75, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-44', '2026-12-17T10:00:00.000Z', '2026-12-17T10:00:00.000Z'),
  ('demo-kas-demo-pj-46', '2026-12-19', 'demo-per-202612', 'OMZET', 625000, 0, 'Penjualan DEMO-INV-20261219-007 - Rina Lestari [REF:demo-pj-46]', '', 9365828, 30239014, 26950000, 38223186, -34934172, 76, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-46', '2026-12-19T10:00:00.000Z', '2026-12-19T10:00:00.000Z'),
  ('demo-kas-demo-pj-47', '2026-12-21', 'demo-per-202612', 'OMZET', 438450, 0, 'Penjualan DEMO-INV-20261221-008 - Universitas Harapan Demo [REF:demo-pj-47]', '', 9804278, 30677464, 26950000, 38223186, -34495722, 77, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-47', '2026-12-21T10:00:00.000Z', '2026-12-21T10:00:00.000Z'),
  ('demo-kas-demo-pj-48', '2026-12-22', 'demo-per-202612', 'OMZET', 360000, 0, 'Penjualan DEMO-INV-20261222-009 - Toko Roti Harmoni [REF:demo-pj-48]', '', 10164278, 31037464, 26950000, 38223186, -34135722, 78, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-48', '2026-12-22T10:00:00.000Z', '2026-12-22T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-49', '2026-12-23', 'demo-per-202612', 'PIUTANG', 255300, 0, 'Pembayaran piutang DEMO-INV-20261223-001 - Hotel Puncak Indah [REF:demo-pj-49]', '', 10419578, 31292764, 26950000, 38223186, -33880422, 79, 'demo-usr-admin', 'POSTED', 'RECEIVABLE_PAYMENT', 'demo-pj-49', '2026-12-23T10:00:00.000Z', '2026-12-23T10:00:00.000Z'),
  ('demo-kas-demo-pj-51', '2026-12-26', 'demo-per-202612', 'OMZET', 1120000, 0, 'Penjualan DEMO-INV-20261226-003 - Studio Arsitek Ruang [REF:demo-pj-51]', '', 11539578, 32412764, 26950000, 38223186, -32760422, 80, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-51', '2026-12-26T10:00:00.000Z', '2026-12-26T10:00:00.000Z'),
  ('demo-kas-util-202612', '2026-12-26', 'demo-per-202612', 'BIAYA', 0, 850000, 'Listrik & internet studio Desember 2026', '', 10689578, 32412764, 27800000, 38223186, -33610422, 81, 'demo-usr-admin', 'POSTED', 'MANUAL', NULL, '2026-12-26T10:00:00.000Z', '2026-12-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-52', '2026-12-27', 'demo-per-202612', 'OMZET', 625000, 0, 'Penjualan DEMO-INV-20261227-004 - Pelanggan Umum [REF:demo-pj-52]', '', 11314578, 33037764, 27800000, 38223186, -32985422, 82, 'demo-usr-admin', 'POSTED', 'SALE', 'demo-pj-52', '2026-12-27T10:00:00.000Z', '2026-12-27T10:00:00.000Z');

-- transaksi_terhitung (410 baris)
INSERT INTO "demo"."transaksi_terhitung" ("transaction_id", "formula_key", "value", "computed_at") VALUES
  ('demo-kas-modal', 'saldo', 45000000, '2026-09-01T10:00:00.000Z'),
  ('demo-kas-modal', 'omzet', 0, '2026-09-01T10:00:00.000Z'),
  ('demo-kas-modal', 'biaya_operasional', 0, '2026-09-01T10:00:00.000Z'),
  ('demo-kas-modal', 'biaya_bahan', 0, '2026-09-01T10:00:00.000Z'),
  ('demo-kas-modal', 'laba_bersih', 0, '2026-09-01T10:00:00.000Z'),
  ('demo-kas-demo-pb-2', 'saldo', 38739600, '2026-09-03T10:00:00.000Z'),
  ('demo-kas-demo-pb-2', 'omzet', 0, '2026-09-03T10:00:00.000Z'),
  ('demo-kas-demo-pb-2', 'biaya_operasional', 0, '2026-09-03T10:00:00.000Z'),
  ('demo-kas-demo-pb-2', 'biaya_bahan', 6260400, '2026-09-03T10:00:00.000Z'),
  ('demo-kas-demo-pb-2', 'laba_bersih', -6260400, '2026-09-03T10:00:00.000Z'),
  ('demo-kas-demo-pb-3', 'saldo', 35419600, '2026-09-04T10:00:00.000Z'),
  ('demo-kas-demo-pb-3', 'omzet', 0, '2026-09-04T10:00:00.000Z'),
  ('demo-kas-demo-pb-3', 'biaya_operasional', 0, '2026-09-04T10:00:00.000Z'),
  ('demo-kas-demo-pb-3', 'biaya_bahan', 9580400, '2026-09-04T10:00:00.000Z'),
  ('demo-kas-demo-pb-3', 'laba_bersih', -9580400, '2026-09-04T10:00:00.000Z'),
  ('demo-kas-demo-pb-4', 'saldo', 31459599, '2026-09-05T10:00:00.000Z'),
  ('demo-kas-demo-pb-4', 'omzet', 0, '2026-09-05T10:00:00.000Z'),
  ('demo-kas-demo-pb-4', 'biaya_operasional', 0, '2026-09-05T10:00:00.000Z'),
  ('demo-kas-demo-pb-4', 'biaya_bahan', 13540401, '2026-09-05T10:00:00.000Z'),
  ('demo-kas-demo-pb-4', 'laba_bersih', -13540401, '2026-09-05T10:00:00.000Z'),
  ('demo-kas-demo-pj-1', 'saldo', 32097849, '2026-09-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-1', 'omzet', 638250, '2026-09-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-1', 'biaya_operasional', 0, '2026-09-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-1', 'biaya_bahan', 13540401, '2026-09-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-1', 'laba_bersih', -12902151, '2026-09-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-2', 'saldo', 32909259, '2026-09-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-2', 'omzet', 1449660, '2026-09-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-2', 'biaya_operasional', 0, '2026-09-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-2', 'biaya_bahan', 13540401, '2026-09-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-2', 'laba_bersih', -12090741, '2026-09-09T10:00:00.000Z'),
  ('demo-kas-demo-pb-5', 'saldo', 31589259, '2026-09-10T10:00:00.000Z'),
  ('demo-kas-demo-pb-5', 'omzet', 1449660, '2026-09-10T10:00:00.000Z'),
  ('demo-kas-demo-pb-5', 'biaya_operasional', 0, '2026-09-10T10:00:00.000Z'),
  ('demo-kas-demo-pb-5', 'biaya_bahan', 14860401, '2026-09-10T10:00:00.000Z'),
  ('demo-kas-demo-pb-5', 'laba_bersih', -13410741, '2026-09-10T10:00:00.000Z'),
  ('demo-kas-demo-pj-3', 'saldo', 32709259, '2026-09-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-3', 'omzet', 2569660, '2026-09-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-3', 'biaya_operasional', 0, '2026-09-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-3', 'biaya_bahan', 14860401, '2026-09-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-3', 'laba_bersih', -12290741, '2026-09-12T10:00:00.000Z'),
  ('demo-kas-pinj-1', 'saldo', 32109259, '2026-09-14T10:00:00.000Z'),
  ('demo-kas-pinj-1', 'omzet', 2569660, '2026-09-14T10:00:00.000Z'),
  ('demo-kas-pinj-1', 'biaya_operasional', 0, '2026-09-14T10:00:00.000Z'),
  ('demo-kas-pinj-1', 'biaya_bahan', 14860401, '2026-09-14T10:00:00.000Z'),
  ('demo-kas-pinj-1', 'laba_bersih', -12290741, '2026-09-14T10:00:00.000Z'),
  ('demo-kas-demo-pj-4', 'saldo', 32734259, '2026-09-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-4', 'omzet', 3194660, '2026-09-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-4', 'biaya_operasional', 0, '2026-09-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-4', 'biaya_bahan', 14860401, '2026-09-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-4', 'laba_bersih', -11665741, '2026-09-15T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-1', 'saldo', 23632339, '2026-09-18T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-1', 'omzet', 3194660, '2026-09-18T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-1', 'biaya_operasional', 0, '2026-09-18T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-1', 'biaya_bahan', 23962321, '2026-09-18T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-1', 'laba_bersih', -20767661, '2026-09-18T10:00:00.000Z'),
  ('demo-kas-demo-pj-6', 'saldo', 24168339, '2026-09-21T10:00:00.000Z'),
  ('demo-kas-demo-pj-6', 'omzet', 3730660, '2026-09-21T10:00:00.000Z'),
  ('demo-kas-demo-pj-6', 'biaya_operasional', 0, '2026-09-21T10:00:00.000Z'),
  ('demo-kas-demo-pj-6', 'biaya_bahan', 23962321, '2026-09-21T10:00:00.000Z'),
  ('demo-kas-demo-pj-6', 'laba_bersih', -20231661, '2026-09-21T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-5', 'saldo', 24606789, '2026-09-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-5', 'omzet', 4169110, '2026-09-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-5', 'biaya_operasional', 0, '2026-09-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-5', 'biaya_bahan', 23962321, '2026-09-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-5', 'laba_bersih', -19793211, '2026-09-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-7', 'saldo', 24864789, '2026-09-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-7', 'omzet', 4427110, '2026-09-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-7', 'biaya_operasional', 0, '2026-09-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-7', 'biaya_bahan', 23962321, '2026-09-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-7', 'laba_bersih', -19535211, '2026-09-24T10:00:00.000Z'),
  ('demo-kas-demo-pj-8', 'saldo', 25676199, '2026-09-27T10:00:00.000Z'),
  ('demo-kas-demo-pj-8', 'omzet', 5238520, '2026-09-27T10:00:00.000Z'),
  ('demo-kas-demo-pj-8', 'biaya_operasional', 0, '2026-09-27T10:00:00.000Z'),
  ('demo-kas-demo-pj-8', 'biaya_bahan', 23962321, '2026-09-27T10:00:00.000Z'),
  ('demo-kas-demo-pj-8', 'laba_bersih', -18723801, '2026-09-27T10:00:00.000Z'),
  ('demo-kas-util-202609', 'saldo', 24726199, '2026-09-28T10:00:00.000Z'),
  ('demo-kas-util-202609', 'omzet', 5238520, '2026-09-28T10:00:00.000Z'),
  ('demo-kas-util-202609', 'biaya_operasional', 950000, '2026-09-28T10:00:00.000Z'),
  ('demo-kas-util-202609', 'biaya_bahan', 23962321, '2026-09-28T10:00:00.000Z'),
  ('demo-kas-util-202609', 'laba_bersih', -19673801, '2026-09-28T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609', 'saldo', 16976199, '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609', 'omzet', 5238520, '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609', 'biaya_operasional', 8700000, '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609', 'biaya_bahan', 23962321, '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609', 'laba_bersih', -27423801, '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609-pot', 'saldo', 17276199, '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609-pot', 'omzet', 5238520, '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609-pot', 'biaya_operasional', 8700000, '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609-pot', 'biaya_bahan', 23962321, '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202609-pot', 'laba_bersih', -27423801, '2026-09-30T10:00:00.000Z'),
  ('demo-kas-demo-pj-9', 'saldo', 17996199, '2026-10-04T10:00:00.000Z'),
  ('demo-kas-demo-pj-9', 'omzet', 5958520, '2026-10-04T10:00:00.000Z'),
  ('demo-kas-demo-pj-9', 'biaya_operasional', 8700000, '2026-10-04T10:00:00.000Z'),
  ('demo-kas-demo-pj-9', 'biaya_bahan', 23962321, '2026-10-04T10:00:00.000Z'),
  ('demo-kas-demo-pj-9', 'laba_bersih', -26703801, '2026-10-04T10:00:00.000Z'),
  ('demo-kas-demo-pb-6', 'saldo', 13667166, '2026-10-05T10:00:00.000Z'),
  ('demo-kas-demo-pb-6', 'omzet', 5958520, '2026-10-05T10:00:00.000Z'),
  ('demo-kas-demo-pb-6', 'biaya_operasional', 8700000, '2026-10-05T10:00:00.000Z'),
  ('demo-kas-demo-pb-6', 'biaya_bahan', 28291354, '2026-10-05T10:00:00.000Z'),
  ('demo-kas-demo-pb-6', 'laba_bersih', -31032834, '2026-10-05T10:00:00.000Z'),
  ('demo-kas-demo-pj-11', 'saldo', 14107166, '2026-10-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-11', 'omzet', 6398520, '2026-10-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-11', 'biaya_operasional', 8700000, '2026-10-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-11', 'biaya_bahan', 28291354, '2026-10-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-11', 'laba_bersih', -30592834, '2026-10-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-12', 'saldo', 14467166, '2026-10-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-12', 'omzet', 6758520, '2026-10-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-12', 'biaya_operasional', 8700000, '2026-10-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-12', 'biaya_bahan', 28291354, '2026-10-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-12', 'laba_bersih', -30232834, '2026-10-12T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-10', 'saldo', 15099866, '2026-10-13T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-10', 'omzet', 7391220, '2026-10-13T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-10', 'biaya_operasional', 8700000, '2026-10-13T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-10', 'biaya_bahan', 28291354, '2026-10-13T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-10', 'laba_bersih', -29600134, '2026-10-13T10:00:00.000Z'),
  ('demo-kas-demo-rpj-1', 'saldo', 15039866, '2026-10-14T10:00:00.000Z'),
  ('demo-kas-demo-rpj-1', 'omzet', 7331220, '2026-10-14T10:00:00.000Z'),
  ('demo-kas-demo-rpj-1', 'biaya_operasional', 8700000, '2026-10-14T10:00:00.000Z'),
  ('demo-kas-demo-rpj-1', 'biaya_bahan', 28291354, '2026-10-14T10:00:00.000Z'),
  ('demo-kas-demo-rpj-1', 'laba_bersih', -29660134, '2026-10-14T10:00:00.000Z'),
  ('demo-kas-demo-pj-13', 'saldo', 15684866, '2026-10-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-13', 'omzet', 7976220, '2026-10-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-13', 'biaya_operasional', 8700000, '2026-10-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-13', 'biaya_bahan', 28291354, '2026-10-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-13', 'laba_bersih', -29015134, '2026-10-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-maklon-1', 'saldo', 17534866, '2026-10-16T10:00:00.000Z'),
  ('demo-kas-demo-pj-maklon-1', 'omzet', 9826220, '2026-10-16T10:00:00.000Z'),
  ('demo-kas-demo-pj-maklon-1', 'biaya_operasional', 8700000, '2026-10-16T10:00:00.000Z'),
  ('demo-kas-demo-pj-maklon-1', 'biaya_bahan', 28291354, '2026-10-16T10:00:00.000Z'),
  ('demo-kas-demo-pj-maklon-1', 'laba_bersih', -27165134, '2026-10-16T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-14', 'saldo', 17859430, '2026-10-18T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-14', 'omzet', 10150784, '2026-10-18T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-14', 'biaya_operasional', 8700000, '2026-10-18T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-14', 'biaya_bahan', 28291354, '2026-10-18T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-14', 'laba_bersih', -26840570, '2026-10-18T10:00:00.000Z'),
  ('demo-kas-pinj-3', 'saldo', 18159430, '2026-10-20T10:00:00.000Z'),
  ('demo-kas-pinj-3', 'omzet', 10150784, '2026-10-20T10:00:00.000Z'),
  ('demo-kas-pinj-3', 'biaya_operasional', 8700000, '2026-10-20T10:00:00.000Z'),
  ('demo-kas-pinj-3', 'biaya_bahan', 28291354, '2026-10-20T10:00:00.000Z'),
  ('demo-kas-pinj-3', 'laba_bersih', -26840570, '2026-10-20T10:00:00.000Z'),
  ('demo-kas-demo-pj-16', 'saldo', 18729430, '2026-10-23T10:00:00.000Z'),
  ('demo-kas-demo-pj-16', 'omzet', 10720784, '2026-10-23T10:00:00.000Z'),
  ('demo-kas-demo-pj-16', 'biaya_operasional', 8700000, '2026-10-23T10:00:00.000Z'),
  ('demo-kas-demo-pj-16', 'biaya_bahan', 28291354, '2026-10-23T10:00:00.000Z'),
  ('demo-kas-demo-pj-16', 'laba_bersih', -26270570, '2026-10-23T10:00:00.000Z'),
  ('demo-kas-demo-pj-17', 'saldo', 19169430, '2026-10-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-17', 'omzet', 11160784, '2026-10-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-17', 'biaya_operasional', 8700000, '2026-10-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-17', 'biaya_bahan', 28291354, '2026-10-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-17', 'laba_bersih', -25830570, '2026-10-26T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-15', 'saldo', 20412630, '2026-10-26T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-15', 'omzet', 12403984, '2026-10-26T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-15', 'biaya_operasional', 8700000, '2026-10-26T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-15', 'biaya_bahan', 28291354, '2026-10-26T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-15', 'laba_bersih', -24587370, '2026-10-26T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-maklon-1', 'saldo', 19162630, '2026-10-28T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-maklon-1', 'omzet', 12403984, '2026-10-28T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-maklon-1', 'biaya_operasional', 8700000, '2026-10-28T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-maklon-1', 'biaya_bahan', 29541354, '2026-10-28T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-maklon-1', 'laba_bersih', -25837370, '2026-10-28T10:00:00.000Z'),
  ('demo-kas-demo-pj-18', 'saldo', 19757590, '2026-10-29T10:00:00.000Z'),
  ('demo-kas-demo-pj-18', 'omzet', 12998944, '2026-10-29T10:00:00.000Z'),
  ('demo-kas-demo-pj-18', 'biaya_operasional', 8700000, '2026-10-29T10:00:00.000Z'),
  ('demo-kas-demo-pj-18', 'biaya_bahan', 29541354, '2026-10-29T10:00:00.000Z'),
  ('demo-kas-demo-pj-18', 'laba_bersih', -25242410, '2026-10-29T10:00:00.000Z'),
  ('demo-kas-util-202610', 'saldo', 18607590, '2026-10-29T10:00:00.000Z'),
  ('demo-kas-util-202610', 'omzet', 12998944, '2026-10-29T10:00:00.000Z'),
  ('demo-kas-util-202610', 'biaya_operasional', 9850000, '2026-10-29T10:00:00.000Z'),
  ('demo-kas-util-202610', 'biaya_bahan', 29541354, '2026-10-29T10:00:00.000Z'),
  ('demo-kas-util-202610', 'laba_bersih', -26392410, '2026-10-29T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202610', 'saldo', 10557590, '2026-10-31T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202610', 'omzet', 12998944, '2026-10-31T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202610', 'biaya_operasional', 17900000, '2026-10-31T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202610', 'biaya_bahan', 29541354, '2026-10-31T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202610', 'laba_bersih', -34442410, '2026-10-31T10:00:00.000Z'),
  ('demo-kas-demo-pj-19', 'saldo', 11132590, '2026-11-02T10:00:00.000Z'),
  ('demo-kas-demo-pj-19', 'omzet', 13573944, '2026-11-02T10:00:00.000Z'),
  ('demo-kas-demo-pj-19', 'biaya_operasional', 17900000, '2026-11-02T10:00:00.000Z'),
  ('demo-kas-demo-pj-19', 'biaya_bahan', 29541354, '2026-11-02T10:00:00.000Z'),
  ('demo-kas-demo-pj-19', 'laba_bersih', -33867410, '2026-11-02T10:00:00.000Z'),
  ('demo-kas-demo-pb-8', 'saldo', 8552578, '2026-11-08T10:00:00.000Z'),
  ('demo-kas-demo-pb-8', 'omzet', 13573944, '2026-11-08T10:00:00.000Z'),
  ('demo-kas-demo-pb-8', 'biaya_operasional', 17900000, '2026-11-08T10:00:00.000Z'),
  ('demo-kas-demo-pb-8', 'biaya_bahan', 32121366, '2026-11-08T10:00:00.000Z'),
  ('demo-kas-demo-pb-8', 'laba_bersih', -36447422, '2026-11-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-21', 'saldo', 8872258, '2026-11-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-21', 'omzet', 13893624, '2026-11-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-21', 'biaya_operasional', 17900000, '2026-11-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-21', 'biaya_bahan', 32121366, '2026-11-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-21', 'laba_bersih', -36127742, '2026-11-08T10:00:00.000Z'),
  ('demo-kas-demo-pj-22', 'saldo', 9442258, '2026-11-10T10:00:00.000Z'),
  ('demo-kas-demo-pj-22', 'omzet', 14463624, '2026-11-10T10:00:00.000Z'),
  ('demo-kas-demo-pj-22', 'biaya_operasional', 17900000, '2026-11-10T10:00:00.000Z'),
  ('demo-kas-demo-pj-22', 'biaya_bahan', 32121366, '2026-11-10T10:00:00.000Z'),
  ('demo-kas-demo-pj-22', 'laba_bersih', -35557742, '2026-11-10T10:00:00.000Z'),
  ('demo-kas-demo-rpb-1', 'saldo', 9557258, '2026-11-10T10:00:00.000Z'),
  ('demo-kas-demo-rpb-1', 'omzet', 14463624, '2026-11-10T10:00:00.000Z'),
  ('demo-kas-demo-rpb-1', 'biaya_operasional', 17900000, '2026-11-10T10:00:00.000Z'),
  ('demo-kas-demo-rpb-1', 'biaya_bahan', 32006366, '2026-11-10T10:00:00.000Z'),
  ('demo-kas-demo-rpb-1', 'laba_bersih', -35442742, '2026-11-10T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-20', 'saldo', 10372258, '2026-11-11T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-20', 'omzet', 15278624, '2026-11-11T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-20', 'biaya_operasional', 17900000, '2026-11-11T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-20', 'biaya_bahan', 32006366, '2026-11-11T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-20', 'laba_bersih', -34627742, '2026-11-11T10:00:00.000Z'),
  ('demo-kas-pinj-4', 'saldo', 9972258, '2026-11-12T10:00:00.000Z'),
  ('demo-kas-pinj-4', 'omzet', 15278624, '2026-11-12T10:00:00.000Z'),
  ('demo-kas-pinj-4', 'biaya_operasional', 17900000, '2026-11-12T10:00:00.000Z'),
  ('demo-kas-pinj-4', 'biaya_bahan', 32006366, '2026-11-12T10:00:00.000Z'),
  ('demo-kas-pinj-4', 'laba_bersih', -34627742, '2026-11-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-23', 'saldo', 10410708, '2026-11-13T10:00:00.000Z'),
  ('demo-kas-demo-pj-23', 'omzet', 15717074, '2026-11-13T10:00:00.000Z'),
  ('demo-kas-demo-pj-23', 'biaya_operasional', 17900000, '2026-11-13T10:00:00.000Z'),
  ('demo-kas-demo-pj-23', 'biaya_bahan', 32006366, '2026-11-13T10:00:00.000Z'),
  ('demo-kas-demo-pj-23', 'laba_bersih', -34189292, '2026-11-13T10:00:00.000Z'),
  ('demo-kas-demo-pj-24', 'saldo', 10820708, '2026-11-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-24', 'omzet', 16127074, '2026-11-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-24', 'biaya_operasional', 17900000, '2026-11-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-24', 'biaya_bahan', 32006366, '2026-11-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-24', 'laba_bersih', -33779292, '2026-11-15T10:00:00.000Z'),
  ('demo-kas-demo-rpj-2', 'saldo', 10710708, '2026-11-16T10:00:00.000Z'),
  ('demo-kas-demo-rpj-2', 'omzet', 16017074, '2026-11-16T10:00:00.000Z'),
  ('demo-kas-demo-rpj-2', 'biaya_operasional', 17900000, '2026-11-16T10:00:00.000Z'),
  ('demo-kas-demo-rpj-2', 'biaya_bahan', 32006366, '2026-11-16T10:00:00.000Z'),
  ('demo-kas-demo-rpj-2', 'laba_bersih', -33889292, '2026-11-16T10:00:00.000Z'),
  ('demo-kas-demo-pj-26', 'saldo', 11525708, '2026-11-20T10:00:00.000Z'),
  ('demo-kas-demo-pj-26', 'omzet', 16832074, '2026-11-20T10:00:00.000Z'),
  ('demo-kas-demo-pj-26', 'biaya_operasional', 17900000, '2026-11-20T10:00:00.000Z'),
  ('demo-kas-demo-pj-26', 'biaya_bahan', 32006366, '2026-11-20T10:00:00.000Z'),
  ('demo-kas-demo-pj-26', 'laba_bersih', -33074292, '2026-11-20T10:00:00.000Z'),
  ('demo-kas-demo-pj-27', 'saldo', 12768908, '2026-11-22T10:00:00.000Z'),
  ('demo-kas-demo-pj-27', 'omzet', 18075274, '2026-11-22T10:00:00.000Z'),
  ('demo-kas-demo-pj-27', 'biaya_operasional', 17900000, '2026-11-22T10:00:00.000Z'),
  ('demo-kas-demo-pj-27', 'biaya_bahan', 32006366, '2026-11-22T10:00:00.000Z'),
  ('demo-kas-demo-pj-27', 'laba_bersih', -31831092, '2026-11-22T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-25', 'saldo', 13343908, '2026-11-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-25', 'omzet', 18650274, '2026-11-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-25', 'biaya_operasional', 17900000, '2026-11-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-25', 'biaya_bahan', 32006366, '2026-11-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-25', 'laba_bersih', -31256092, '2026-11-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-28', 'saldo', 13596988, '2026-11-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-28', 'omzet', 18903354, '2026-11-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-28', 'biaya_operasional', 17900000, '2026-11-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-28', 'biaya_bahan', 32006366, '2026-11-24T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-28', 'laba_bersih', -31003012, '2026-11-24T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-7', 'saldo', 10488988, '2026-11-25T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-7', 'omzet', 18903354, '2026-11-25T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-7', 'biaya_operasional', 17900000, '2026-11-25T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-7', 'biaya_bahan', 35114366, '2026-11-25T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-7', 'laba_bersih', -34111012, '2026-11-25T10:00:00.000Z'),
  ('demo-kas-demo-pj-29', 'saldo', 10883988, '2026-11-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-29', 'omzet', 19298354, '2026-11-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-29', 'biaya_operasional', 17900000, '2026-11-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-29', 'biaya_bahan', 35114366, '2026-11-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-29', 'laba_bersih', -33716012, '2026-11-26T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-30', 'saldo', 11493988, '2026-11-28T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-30', 'omzet', 19908354, '2026-11-28T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-30', 'biaya_operasional', 17900000, '2026-11-28T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-30', 'biaya_bahan', 35114366, '2026-11-28T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-30', 'laba_bersih', -33106012, '2026-11-28T10:00:00.000Z'),
  ('demo-kas-util-202611', 'saldo', 10293988, '2026-11-28T10:00:00.000Z'),
  ('demo-kas-util-202611', 'omzet', 19908354, '2026-11-28T10:00:00.000Z'),
  ('demo-kas-util-202611', 'biaya_operasional', 19100000, '2026-11-28T10:00:00.000Z'),
  ('demo-kas-util-202611', 'biaya_bahan', 35114366, '2026-11-28T10:00:00.000Z'),
  ('demo-kas-util-202611', 'laba_bersih', -34306012, '2026-11-28T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611', 'saldo', 2443988, '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611', 'omzet', 19908354, '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611', 'biaya_operasional', 26950000, '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611', 'biaya_bahan', 35114366, '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611', 'laba_bersih', -42156012, '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611-pot', 'saldo', 2643988, '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611-pot', 'omzet', 19908354, '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611-pot', 'biaya_operasional', 26950000, '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611-pot', 'biaya_bahan', 35114366, '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pgaji-202611-pot', 'laba_bersih', -42156012, '2026-11-30T10:00:00.000Z'),
  ('demo-kas-demo-pj-31', 'saldo', 3282238, '2026-12-01T10:00:00.000Z'),
  ('demo-kas-demo-pj-31', 'omzet', 20546604, '2026-12-01T10:00:00.000Z'),
  ('demo-kas-demo-pj-31', 'biaya_operasional', 26950000, '2026-12-01T10:00:00.000Z'),
  ('demo-kas-demo-pj-31', 'biaya_bahan', 35114366, '2026-12-01T10:00:00.000Z'),
  ('demo-kas-demo-pj-31', 'laba_bersih', -41517762, '2026-12-01T10:00:00.000Z'),
  ('demo-kas-demo-pj-32', 'saldo', 4013238, '2026-12-02T10:00:00.000Z'),
  ('demo-kas-demo-pj-32', 'omzet', 21277604, '2026-12-02T10:00:00.000Z'),
  ('demo-kas-demo-pj-32', 'biaya_operasional', 26950000, '2026-12-02T10:00:00.000Z'),
  ('demo-kas-demo-pj-32', 'biaya_bahan', 35114366, '2026-12-02T10:00:00.000Z'),
  ('demo-kas-demo-pj-32', 'laba_bersih', -40786762, '2026-12-02T10:00:00.000Z'),
  ('demo-kas-demo-pj-33', 'saldo', 4828238, '2026-12-03T10:00:00.000Z'),
  ('demo-kas-demo-pj-33', 'omzet', 22092604, '2026-12-03T10:00:00.000Z'),
  ('demo-kas-demo-pj-33', 'biaya_operasional', 26950000, '2026-12-03T10:00:00.000Z'),
  ('demo-kas-demo-pj-33', 'biaya_bahan', 35114366, '2026-12-03T10:00:00.000Z'),
  ('demo-kas-demo-pj-33', 'laba_bersih', -39971762, '2026-12-03T10:00:00.000Z'),
  ('demo-kas-demo-pj-34', 'saldo', 5460938, '2026-12-04T10:00:00.000Z'),
  ('demo-kas-demo-pj-34', 'omzet', 22725304, '2026-12-04T10:00:00.000Z'),
  ('demo-kas-demo-pj-34', 'biaya_operasional', 26950000, '2026-12-04T10:00:00.000Z'),
  ('demo-kas-demo-pj-34', 'biaya_bahan', 35114366, '2026-12-04T10:00:00.000Z'),
  ('demo-kas-demo-pj-34', 'laba_bersih', -39339062, '2026-12-04T10:00:00.000Z'),
  ('demo-kas-demo-pj-36', 'saldo', 5860538, '2026-12-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-36', 'omzet', 23124904, '2026-12-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-36', 'biaya_operasional', 26950000, '2026-12-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-36', 'biaya_bahan', 35114366, '2026-12-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-36', 'laba_bersih', -38939462, '2026-12-06T10:00:00.000Z'),
  ('demo-kas-demo-pj-37', 'saldo', 6505538, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-pj-37', 'omzet', 23769904, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-pj-37', 'biaya_operasional', 26950000, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-pj-37', 'biaya_bahan', 35114366, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-pj-37', 'laba_bersih', -38294462, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-rpb-2', 'saldo', 6646718, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-rpb-2', 'omzet', 23769904, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-rpb-2', 'biaya_operasional', 26950000, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-rpb-2', 'biaya_bahan', 34973186, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-rpb-2', 'laba_bersih', -38153282, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-pinj-6', 'saldo', 6146718, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-pinj-6', 'omzet', 23769904, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-pinj-6', 'biaya_operasional', 26950000, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-pinj-6', 'biaya_bahan', 34973186, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-pinj-6', 'laba_bersih', -38153282, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-35', 'saldo', 6344218, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-35', 'omzet', 23967404, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-35', 'biaya_operasional', 26950000, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-35', 'biaya_bahan', 34973186, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-35', 'laba_bersih', -37955782, '2026-12-08T10:00:00.000Z'),
  ('demo-kas-demo-pj-38', 'saldo', 7075218, '2026-12-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-38', 'omzet', 24698404, '2026-12-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-38', 'biaya_operasional', 26950000, '2026-12-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-38', 'biaya_bahan', 34973186, '2026-12-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-38', 'laba_bersih', -37224782, '2026-12-09T10:00:00.000Z'),
  ('demo-kas-demo-pj-39', 'saldo', 8340218, '2026-12-10T10:00:00.000Z'),
  ('demo-kas-demo-pj-39', 'omzet', 25963404, '2026-12-10T10:00:00.000Z'),
  ('demo-kas-demo-pj-39', 'biaya_operasional', 26950000, '2026-12-10T10:00:00.000Z'),
  ('demo-kas-demo-pj-39', 'biaya_bahan', 34973186, '2026-12-10T10:00:00.000Z'),
  ('demo-kas-demo-pj-39', 'laba_bersih', -35959782, '2026-12-10T10:00:00.000Z'),
  ('demo-kas-demo-rpj-3', 'saldo', 8265218, '2026-12-12T10:00:00.000Z'),
  ('demo-kas-demo-rpj-3', 'omzet', 25888404, '2026-12-12T10:00:00.000Z'),
  ('demo-kas-demo-rpj-3', 'biaya_operasional', 26950000, '2026-12-12T10:00:00.000Z'),
  ('demo-kas-demo-rpj-3', 'biaya_bahan', 34973186, '2026-12-12T10:00:00.000Z'),
  ('demo-kas-demo-rpj-3', 'laba_bersih', -36034782, '2026-12-12T10:00:00.000Z'),
  ('demo-kas-demo-pj-41', 'saldo', 8703668, '2026-12-13T10:00:00.000Z'),
  ('demo-kas-demo-pj-41', 'omzet', 26326854, '2026-12-13T10:00:00.000Z'),
  ('demo-kas-demo-pj-41', 'biaya_operasional', 26950000, '2026-12-13T10:00:00.000Z'),
  ('demo-kas-demo-pj-41', 'biaya_bahan', 34973186, '2026-12-13T10:00:00.000Z'),
  ('demo-kas-demo-pj-41', 'laba_bersih', -35596332, '2026-12-13T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-40', 'saldo', 9020018, '2026-12-14T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-40', 'omzet', 26643204, '2026-12-14T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-40', 'biaya_operasional', 26950000, '2026-12-14T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-40', 'biaya_bahan', 34973186, '2026-12-14T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-40', 'laba_bersih', -35279982, '2026-12-14T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-42', 'saldo', 9234418, '2026-12-14T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-42', 'omzet', 26857604, '2026-12-14T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-42', 'biaya_operasional', 26950000, '2026-12-14T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-42', 'biaya_bahan', 34973186, '2026-12-14T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-42', 'laba_bersih', -35065582, '2026-12-14T10:00:00.000Z'),
  ('demo-kas-demo-pj-43', 'saldo', 9879418, '2026-12-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-43', 'omzet', 27502604, '2026-12-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-43', 'biaya_operasional', 26950000, '2026-12-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-43', 'biaya_bahan', 34973186, '2026-12-15T10:00:00.000Z'),
  ('demo-kas-demo-pj-43', 'laba_bersih', -34420582, '2026-12-15T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-9', 'saldo', 8379418, '2026-12-15T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-9', 'omzet', 27502604, '2026-12-15T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-9', 'biaya_operasional', 26950000, '2026-12-15T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-9', 'biaya_bahan', 36473186, '2026-12-15T10:00:00.000Z'),
  ('demo-kas-phtg-demo-pb-9', 'laba_bersih', -35920582, '2026-12-15T10:00:00.000Z'),
  ('demo-kas-demo-pb-maklon-2', 'saldo', 6629418, '2026-12-16T10:00:00.000Z'),
  ('demo-kas-demo-pb-maklon-2', 'omzet', 27502604, '2026-12-16T10:00:00.000Z'),
  ('demo-kas-demo-pb-maklon-2', 'biaya_operasional', 26950000, '2026-12-16T10:00:00.000Z'),
  ('demo-kas-demo-pb-maklon-2', 'biaya_bahan', 38223186, '2026-12-16T10:00:00.000Z'),
  ('demo-kas-demo-pb-maklon-2', 'laba_bersih', -37670582, '2026-12-16T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-maklon-2', 'saldo', 7929418, '2026-12-16T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-maklon-2', 'omzet', 28802604, '2026-12-16T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-maklon-2', 'biaya_operasional', 26950000, '2026-12-16T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-maklon-2', 'biaya_bahan', 38223186, '2026-12-16T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-maklon-2', 'laba_bersih', -36370582, '2026-12-16T10:00:00.000Z'),
  ('demo-kas-demo-pj-44', 'saldo', 8740828, '2026-12-17T10:00:00.000Z'),
  ('demo-kas-demo-pj-44', 'omzet', 29614014, '2026-12-17T10:00:00.000Z'),
  ('demo-kas-demo-pj-44', 'biaya_operasional', 26950000, '2026-12-17T10:00:00.000Z'),
  ('demo-kas-demo-pj-44', 'biaya_bahan', 38223186, '2026-12-17T10:00:00.000Z'),
  ('demo-kas-demo-pj-44', 'laba_bersih', -35559172, '2026-12-17T10:00:00.000Z'),
  ('demo-kas-demo-pj-46', 'saldo', 9365828, '2026-12-19T10:00:00.000Z'),
  ('demo-kas-demo-pj-46', 'omzet', 30239014, '2026-12-19T10:00:00.000Z'),
  ('demo-kas-demo-pj-46', 'biaya_operasional', 26950000, '2026-12-19T10:00:00.000Z'),
  ('demo-kas-demo-pj-46', 'biaya_bahan', 38223186, '2026-12-19T10:00:00.000Z'),
  ('demo-kas-demo-pj-46', 'laba_bersih', -34934172, '2026-12-19T10:00:00.000Z'),
  ('demo-kas-demo-pj-47', 'saldo', 9804278, '2026-12-21T10:00:00.000Z'),
  ('demo-kas-demo-pj-47', 'omzet', 30677464, '2026-12-21T10:00:00.000Z'),
  ('demo-kas-demo-pj-47', 'biaya_operasional', 26950000, '2026-12-21T10:00:00.000Z'),
  ('demo-kas-demo-pj-47', 'biaya_bahan', 38223186, '2026-12-21T10:00:00.000Z'),
  ('demo-kas-demo-pj-47', 'laba_bersih', -34495722, '2026-12-21T10:00:00.000Z'),
  ('demo-kas-demo-pj-48', 'saldo', 10164278, '2026-12-22T10:00:00.000Z'),
  ('demo-kas-demo-pj-48', 'omzet', 31037464, '2026-12-22T10:00:00.000Z'),
  ('demo-kas-demo-pj-48', 'biaya_operasional', 26950000, '2026-12-22T10:00:00.000Z'),
  ('demo-kas-demo-pj-48', 'biaya_bahan', 38223186, '2026-12-22T10:00:00.000Z'),
  ('demo-kas-demo-pj-48', 'laba_bersih', -34135722, '2026-12-22T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-49', 'saldo', 10419578, '2026-12-23T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-49', 'omzet', 31292764, '2026-12-23T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-49', 'biaya_operasional', 26950000, '2026-12-23T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-49', 'biaya_bahan', 38223186, '2026-12-23T10:00:00.000Z'),
  ('demo-kas-ppiu-demo-pj-49', 'laba_bersih', -33880422, '2026-12-23T10:00:00.000Z'),
  ('demo-kas-demo-pj-51', 'saldo', 11539578, '2026-12-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-51', 'omzet', 32412764, '2026-12-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-51', 'biaya_operasional', 26950000, '2026-12-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-51', 'biaya_bahan', 38223186, '2026-12-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-51', 'laba_bersih', -32760422, '2026-12-26T10:00:00.000Z'),
  ('demo-kas-util-202612', 'saldo', 10689578, '2026-12-26T10:00:00.000Z'),
  ('demo-kas-util-202612', 'omzet', 32412764, '2026-12-26T10:00:00.000Z'),
  ('demo-kas-util-202612', 'biaya_operasional', 27800000, '2026-12-26T10:00:00.000Z'),
  ('demo-kas-util-202612', 'biaya_bahan', 38223186, '2026-12-26T10:00:00.000Z'),
  ('demo-kas-util-202612', 'laba_bersih', -33610422, '2026-12-26T10:00:00.000Z'),
  ('demo-kas-demo-pj-52', 'saldo', 11314578, '2026-12-27T10:00:00.000Z'),
  ('demo-kas-demo-pj-52', 'omzet', 33037764, '2026-12-27T10:00:00.000Z'),
  ('demo-kas-demo-pj-52', 'biaya_operasional', 27800000, '2026-12-27T10:00:00.000Z'),
  ('demo-kas-demo-pj-52', 'biaya_bahan', 38223186, '2026-12-27T10:00:00.000Z'),
  ('demo-kas-demo-pj-52', 'laba_bersih', -32985422, '2026-12-27T10:00:00.000Z');

-- laporan_bulanan (3 baris)
INSERT INTO "demo"."laporan_bulanan" ("id", "nomor_laporan", "accounting_period_id", "dibuat_oleh", "dibuat_pada", "kata_pembuka", "kata_penutup") VALUES
  ('demo-lpb-1', 'DEMO-LAP-202609', 'demo-per-202609', 'demo-usr-admin', '2026-10-02T17:10:00.000Z', 'Ringkasan kinerja September 2026 (data simulasi).', 'Fokus bulan depan: tingkatkan konversi penawaran.'),
  ('demo-lpb-2', 'DEMO-LAP-202610', 'demo-per-202610', 'demo-usr-admin', '2026-11-02T17:10:00.000Z', 'Ringkasan kinerja Oktober 2026 (data simulasi).', 'Stok kertas sudah disesuaikan melalui opname.'),
  ('demo-lpb-3', 'DEMO-LAP-202611', 'demo-per-202611', 'demo-usr-admin', '2026-12-02T17:10:00.000Z', 'Ringkasan kinerja November 2026 (data simulasi).', 'Pertumbuhan positif menjelang akhir tahun.');

-- notifikasi (3 baris)
INSERT INTO "demo"."notifikasi" ("id", "tipe", "kategori", "judul", "pesan", "sumber_path", "sumber_judul", "ref_tipe", "ref_id", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-ntf-1', 'info', 'sistem', 'Mode Demo Aktif', 'Seluruh angka dan transaksi adalah data simulasi Cipta Grafika.', '/beranda', 'Beranda', 'DEMO', 'demo-1', 'demo-usr-admin', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-ntf-2', 'warning', 'bank', 'Piutang Jatuh Tempo Simulasi', 'Ada beberapa faktur Desember dengan saldo piutang berjalan.', '/piutang', 'Piutang', 'SALE', 'demo-pj-50', 'demo-usr-manager', '2026-12-25T09:00:00.000Z', '2026-12-25T09:00:00.000Z'),
  ('demo-ntf-3', 'success', 'toast', 'SPK Siap Diambil', 'Beberapa SPK produksi minggu ini sudah siap diambil pelanggan.', '/produksi/pengambilan', 'Pengambilan', 'SPK', 'demo-spk-1', 'demo-usr-operator', '2026-12-27T11:00:00.000Z', '2026-12-27T11:00:00.000Z');

-- notifikasi_pengguna (3 baris)
INSERT INTO "demo"."notifikasi_pengguna" ("id", "notifikasi_id", "pengguna_id", "dibaca_status", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-ntfp-1', 'demo-ntf-1', 'demo-usr-viewer', FALSE, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z'),
  ('demo-ntfp-2', 'demo-ntf-2', 'demo-usr-viewer', FALSE, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');
INSERT INTO "demo"."notifikasi_pengguna" ("id", "notifikasi_id", "pengguna_id", "dibaca_status", "dibaca_pada", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-ntfp-3', 'demo-ntf-3', 'demo-usr-viewer', TRUE, '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z', '2026-12-28T09:00:00.000Z');

-- audit_log (3 baris)
INSERT INTO "demo"."audit_log" ("id", "user_id", "action", "resource_type", "resource_id", "details", "created_at") VALUES
  ('00000000-0000-4000-8000-000000000001', 'demo-usr-admin', 'close_period', 'accounting_periods', 'demo-per-202611', '{"periode":"2026-11","simulasi":true}'::jsonb, '2026-12-02T17:00:00.000Z'),
  ('00000000-0000-4000-8000-000000000002', 'demo-usr-manager', 'post_stock_opname', 'stock_opnames', 'demo-opn-2', '{"delta_qty":-2,"simulasi":true}'::jsonb, '2026-11-28T16:30:00.000Z'),
  ('00000000-0000-4000-8000-000000000003', 'demo-usr-admin', 'post_payroll', 'proses_gaji', 'demo-pgaji-202611', '{"periode":"2026-11","simulasi":true}'::jsonb, '2026-11-30T15:00:00.000Z');

-- senin_ruang (4 baris)
INSERT INTO "demo"."senin_ruang" ("id", "nama", "privat", "anggota_json", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-ruang-order', 'Order & CS', FALSE, '[]', 'demo-usr-admin', '2026-12-01T08:00:00.000Z', '2026-12-01T08:00:00.000Z'),
  ('demo-ruang-desain', 'Desain & Pracetak', FALSE, '[]', 'demo-usr-manager', '2026-12-01T08:05:00.000Z', '2026-12-01T08:05:00.000Z'),
  ('demo-ruang-produksi', 'Produksi & Finishing', FALSE, '[]', 'demo-usr-manager', '2026-12-01T08:10:00.000Z', '2026-12-01T08:10:00.000Z'),
  ('demo-ruang-manajemen', 'Evaluasi Manajemen', TRUE, '["demo-usr-admin","demo-usr-manager","demo-usr-viewer"]', 'demo-usr-admin', '2026-12-01T08:15:00.000Z', '2026-12-01T08:15:00.000Z');

-- senin_aktivitas (77 baris)
INSERT INTO "demo"."senin_aktivitas" ("id", "urutan", "ruang_id", "kiriman_id", "aksi", "muatan_json", "dibuat_oleh", "dibuat_pada", "diperbarui_pada") VALUES
  ('demo-senin-01-buat', 1, 'umum', 'demo-senin-01', 'buat', '{"aksi":"buat","ruang":"umum","bersama":false,"judul":"Pengumuman Libur Operasional Natal 25 Desember 2026","isi":"Studio tutup pada 25 Desember dan kembali buka normal tanggal 26 Desember pukul 08.30 WIB. Pastikan seluruh pesanan kilat sudah diserahkan sebelum pukul 17.00 tanggal 24.","warna":"putih","tenggat":"2026-12-24","tugas":["demo-usr-admin"],"daftar":[],"pilihan":[],"lampiran":[],"saluran":"internal","prioritas":"normal","kontakNama":"","kontakInfo":""}', 'demo-usr-admin', '2026-12-22T09:00:00.000Z', '2026-12-22T09:00:00.000Z'),
  ('demo-senin-akt-002', 2, 'umum', 'demo-senin-01', 'komentar', '{"aksi":"komentar","id":"demo-senin-01","isi":"Siap @admin.simulasi, jadwal serah terima pelanggan sudah diinformasikan lewat kasir.","lampiran":[]}', 'demo-usr-manager', '2026-12-22T09:20:00.000Z', '2026-12-22T09:20:00.000Z'),
  ('demo-senin-akt-003', 3, 'umum', 'demo-senin-01', 'arsip', '{"aksi":"atur","id":"demo-senin-01","status":"Selesai","arsip":true}', 'demo-usr-admin', '2026-12-26T08:30:00.000Z', '2026-12-26T08:30:00.000Z'),
  ('demo-senin-01-baca-demo', 4, 'umum', 'demo-senin-01', 'baca', '{"aksi":"baca","id":"demo-senin-01"}', 'demo-usr-viewer', '2026-12-28T16:00:00.000Z', '2026-12-28T16:00:00.000Z'),
  ('demo-senin-02-buat', 5, 'umum', 'demo-senin-02', 'buat', '{"aksi":"buat","ruang":"umum","bersama":true,"judul":"Rekap Stok Opname Kertas Art Carton 260g & Flexi 340g","isi":"Hasil hitung fisik gudang akhir bulan bersama @admin.simulasi sudah dicocokkan dengan kartu stok. Selisih 2 lembar Art Carton akibat uji cetak sudah dicatat di menu Opname Stok.","warna":"#14b8a6","tenggat":"2026-12-27","tugas":["demo-usr-manager","demo-usr-admin"],"daftar":["Hitung fisik rak kertas A3+ & Art Carton","Ukur sisa roll Flexi Korea 340g & Vinyl","Input penyesuaian di menu Opname Stok"],"pilihan":[],"lampiran":[],"saluran":"internal","prioritas":"normal","kontakNama":"","kontakInfo":""}', 'demo-usr-manager', '2026-12-24T10:15:00.000Z', '2026-12-24T10:15:00.000Z'),
  ('demo-senin-akt-006', 6, 'umum', 'demo-senin-02', 'centang', '{"aksi":"centang","id":"demo-senin-02","indeks":0,"nilai":true}', 'demo-usr-manager', '2026-12-24T13:00:00.000Z', '2026-12-24T13:00:00.000Z'),
  ('demo-senin-akt-007', 7, 'umum', 'demo-senin-02', 'centang', '{"aksi":"centang","id":"demo-senin-02","indeks":1,"nilai":true}', 'demo-usr-operator', '2026-12-24T14:10:00.000Z', '2026-12-24T14:10:00.000Z'),
  ('demo-senin-akt-008', 8, 'umum', 'demo-senin-02', 'centang', '{"aksi":"centang","id":"demo-senin-02","indeks":2,"nilai":true}', 'demo-usr-admin', '2026-12-26T10:30:00.000Z', '2026-12-26T10:30:00.000Z'),
  ('demo-senin-akt-009', 9, 'umum', 'demo-senin-02', 'komentar', '{"aksi":"komentar","id":"demo-senin-02","isi":"Data opname sudah diverifikasi. Stok aman untuk antrean minggu akhir tahun.","lampiran":[]}', 'demo-usr-admin', '2026-12-26T10:35:00.000Z', '2026-12-26T10:35:00.000Z'),
  ('demo-senin-akt-010', 10, 'umum', 'demo-senin-02', 'atur', '{"aksi":"atur","id":"demo-senin-02","status":"Selesai"}', 'demo-usr-manager', '2026-12-26T10:40:00.000Z', '2026-12-26T10:40:00.000Z'),
  ('demo-senin-02-baca-demo', 11, 'umum', 'demo-senin-02', 'baca', '{"aksi":"baca","id":"demo-senin-02"}', 'demo-usr-viewer', '2026-12-28T16:00:00.000Z', '2026-12-28T16:00:00.000Z'),
  ('demo-senin-03-buat', 12, 'demo-ruang-order', 'demo-senin-03', 'buat', '{"aksi":"buat","ruang":"demo-ruang-order","bersama":false,"judul":"Stiker Label Botol Vinyl Tahan Air 1.000 pcs — Jus Segar","isi":"Repeat order stiker vinyl glossy cutting kiss-cut ukuran 6×8 cm untuk botol 250 ml. Pelanggan minta warna hijau daun sedikit lebih cerah dari cetakan bulan lalu.","warna":"hijau","tenggat":"2026-12-27","tugas":["demo-usr-kasir","demo-usr-operator"],"daftar":["Cek ulang file repeat order & ukuran 6×8 cm","Cetak & kiss-cut vinyl glossy 1.000 pcs","Kabari pelanggan & serahkan pesanan"],"pilihan":[],"lampiran":[],"saluran":"whatsapp","prioritas":"normal","kontakNama":"Mbak Nita (Jus Segar)","kontakInfo":"0819-0000-4452 (WA)"}', 'demo-usr-kasir', '2026-12-26T09:10:00.000Z', '2026-12-26T09:10:00.000Z'),
  ('demo-senin-akt-013', 13, 'demo-ruang-order', 'demo-senin-03', 'centang', '{"aksi":"centang","id":"demo-senin-03","indeks":0,"nilai":true}', 'demo-usr-kasir', '2026-12-26T09:30:00.000Z', '2026-12-26T09:30:00.000Z'),
  ('demo-senin-akt-014', 14, 'demo-ruang-order', 'demo-senin-03', 'centang', '{"aksi":"centang","id":"demo-senin-03","indeks":1,"nilai":true}', 'demo-usr-operator', '2026-12-26T15:20:00.000Z', '2026-12-26T15:20:00.000Z'),
  ('demo-senin-akt-015', 15, 'demo-ruang-order', 'demo-senin-03', 'centang', '{"aksi":"centang","id":"demo-senin-03","indeks":2,"nilai":true}', 'demo-usr-kasir', '2026-12-27T11:05:00.000Z', '2026-12-27T11:05:00.000Z'),
  ('demo-senin-akt-016', 16, 'demo-ruang-order', 'demo-senin-03', 'komentar', '{"aksi":"komentar","id":"demo-senin-03","isi":"Pesanan sudah diambil kurir pelanggan dan lunas lewat transfer.","lampiran":[]}', 'demo-usr-kasir', '2026-12-27T11:10:00.000Z', '2026-12-27T11:10:00.000Z'),
  ('demo-senin-akt-017', 17, 'demo-ruang-order', 'demo-senin-03', 'atur', '{"aksi":"atur","id":"demo-senin-03","status":"Selesai"}', 'demo-usr-kasir', '2026-12-27T11:12:00.000Z', '2026-12-27T11:12:00.000Z'),
  ('demo-senin-03-baca-demo', 18, 'demo-ruang-order', 'demo-senin-03', 'baca', '{"aksi":"baca","id":"demo-senin-03"}', 'demo-usr-viewer', '2026-12-28T16:00:00.000Z', '2026-12-28T16:00:00.000Z'),
  ('demo-senin-04-buat', 19, 'demo-ruang-produksi', 'demo-senin-04', 'buat', '{"aksi":"buat","ruang":"demo-ruang-produksi","bersama":false,"judul":"Roll-Up Banner 80×200 cm (4 Unit) — Seminar Kampus","isi":"Cetak bahan Albatros laminasi doff + pasang ke rangka aluminium 80×200 cm. Pastikan tas kanvas tiap rangka lengkap sebelum diserahkan ke panitia.","warna":"kuning","tenggat":"2026-12-28","tugas":["demo-usr-operator","demo-usr-kasir"],"daftar":["Cetak Albatros 80×200 cm (4 desain berbeda)","Laminasi dingin doff anti silau","Pasang rangka roll-up & uji tarik pegas","Serah terima di meja kasir"],"pilihan":[],"lampiran":[],"saluran":"datang_langsung","prioritas":"normal","kontakNama":"Panitia BEM Informatika","kontakInfo":"0821-0000-6610"}', 'demo-usr-operator', '2026-12-26T13:00:00.000Z', '2026-12-26T13:00:00.000Z'),
  ('demo-senin-akt-020', 20, 'demo-ruang-produksi', 'demo-senin-04', 'centang', '{"aksi":"centang","id":"demo-senin-04","indeks":0,"nilai":true}', 'demo-usr-operator', '2026-12-26T15:00:00.000Z', '2026-12-26T15:00:00.000Z'),
  ('demo-senin-akt-021', 21, 'demo-ruang-produksi', 'demo-senin-04', 'centang', '{"aksi":"centang","id":"demo-senin-04","indeks":1,"nilai":true}', 'demo-usr-operator', '2026-12-26T16:15:00.000Z', '2026-12-26T16:15:00.000Z'),
  ('demo-senin-akt-022', 22, 'demo-ruang-produksi', 'demo-senin-04', 'centang', '{"aksi":"centang","id":"demo-senin-04","indeks":2,"nilai":true}', 'demo-usr-operator', '2026-12-27T09:30:00.000Z', '2026-12-27T09:30:00.000Z'),
  ('demo-senin-akt-023', 23, 'demo-ruang-produksi', 'demo-senin-04', 'komentar', '{"aksi":"komentar","id":"demo-senin-04","isi":"@kasir.simulasi 4 unit sudah siap di rak pengambilan depan.","lampiran":[]}', 'demo-usr-operator', '2026-12-27T09:40:00.000Z', '2026-12-27T09:40:00.000Z'),
  ('demo-senin-akt-024', 24, 'demo-ruang-produksi', 'demo-senin-04', 'centang', '{"aksi":"centang","id":"demo-senin-04","indeks":3,"nilai":true}', 'demo-usr-kasir', '2026-12-27T14:20:00.000Z', '2026-12-27T14:20:00.000Z'),
  ('demo-senin-akt-025', 25, 'demo-ruang-produksi', 'demo-senin-04', 'komentar', '{"aksi":"komentar","id":"demo-senin-04","isi":"Sudah diambil panitia jam 14.15 WIB, hasil cetak cocok semua.","lampiran":[]}', 'demo-usr-kasir', '2026-12-27T14:25:00.000Z', '2026-12-27T14:25:00.000Z'),
  ('demo-senin-akt-026', 26, 'demo-ruang-produksi', 'demo-senin-04', 'atur', '{"aksi":"atur","id":"demo-senin-04","status":"Selesai"}', 'demo-usr-kasir', '2026-12-27T14:26:00.000Z', '2026-12-27T14:26:00.000Z'),
  ('demo-senin-04-baca-demo', 27, 'demo-ruang-produksi', 'demo-senin-04', 'baca', '{"aksi":"baca","id":"demo-senin-04"}', 'demo-usr-viewer', '2026-12-28T16:00:00.000Z', '2026-12-28T16:00:00.000Z'),
  ('demo-senin-05-buat', 28, 'demo-ruang-manajemen', 'demo-senin-05', 'buat', '{"aksi":"buat","ruang":"demo-ruang-manajemen","bersama":true,"judul":"Evaluasi Promo Paket UMKM Januari 2027","isi":"Halo @manajer.simulasi dan @demo.pengunjung, mohon bantu pilih skema promo awal tahun yang paling menarik untuk pelanggan UMKM sebelum materi promosi kita cetak minggu depan.","warna":"#6366f1","tenggat":"2027-01-02","tugas":["demo-usr-admin","demo-usr-manager"],"daftar":[],"pilihan":["Diskon 10% cetak spanduk di atas 10 m²","Gratis jasa layout untuk order brosur 1 rim","Paket bundling X-Banner + 500 kartu nama"],"lampiran":[],"saluran":"internal","prioritas":"segera","kontakNama":"","kontakInfo":""}', 'demo-usr-admin', '2026-12-27T10:00:00.000Z', '2026-12-27T10:00:00.000Z'),
  ('demo-senin-akt-029', 29, 'demo-ruang-manajemen', 'demo-senin-05', 'pilih', '{"aksi":"pilih","id":"demo-senin-05","indeks":2}', 'demo-usr-admin', '2026-12-27T10:05:00.000Z', '2026-12-27T10:05:00.000Z'),
  ('demo-senin-akt-030', 30, 'demo-ruang-manajemen', 'demo-senin-05', 'pilih', '{"aksi":"pilih","id":"demo-senin-05","indeks":2}', 'demo-usr-manager', '2026-12-27T11:30:00.000Z', '2026-12-27T11:30:00.000Z'),
  ('demo-senin-akt-031', 31, 'demo-ruang-manajemen', 'demo-senin-05', 'komentar', '{"aksi":"komentar","id":"demo-senin-05","isi":"Paket bundling margin-nya paling sehat dan mudah ditawarkan kasir ke pelanggan baru.","lampiran":[]}', 'demo-usr-manager', '2026-12-27T11:35:00.000Z', '2026-12-27T11:35:00.000Z'),
  ('demo-senin-akt-032', 32, 'demo-ruang-manajemen', 'demo-senin-05', 'atur', '{"aksi":"atur","id":"demo-senin-05","status":"Dikerjakan"}', 'demo-usr-admin', '2026-12-27T11:40:00.000Z', '2026-12-27T11:40:00.000Z'),
  ('demo-senin-05-baca-demo', 33, 'demo-ruang-manajemen', 'demo-senin-05', 'baca', '{"aksi":"baca","id":"demo-senin-05"}', 'demo-usr-viewer', '2026-12-28T16:00:00.000Z', '2026-12-28T16:00:00.000Z'),
  ('demo-senin-06-buat', 34, 'demo-ruang-desain', 'demo-senin-06', 'buat', '{"aksi":"buat","ruang":"demo-ruang-desain","bersama":false,"judul":"Desain Ulang Daftar Menu A3 Laminasi Doff — Warung Nusantara","isi":"Pelanggan menelepon ingin merapikan daftar menu lama dengan penambahan 6 menu minuman baru serta pembaruan harga. Cetak 12 lembar Art Carton 310g bolak-balik laminasi doff.","warna":"ungu","tenggat":"2027-01-03","tugas":[],"daftar":["Ketik ulang daftar menu & harga baru","Kirim pratinjau layout untuk ACC pelanggan","Cetak A3+ bolak-balik & laminasi doff"],"pilihan":[],"lampiran":[],"saluran":"telepon","prioritas":"normal","kontakNama":"Pak Dedi (Warung Nusantara)","kontakInfo":"022-0000-9102"}', 'demo-usr-kasir', '2026-12-27T13:20:00.000Z', '2026-12-27T13:20:00.000Z'),
  ('demo-senin-07-buat', 35, 'demo-ruang-desain', 'demo-senin-07', 'buat', '{"aksi":"buat","ruang":"demo-ruang-desain","bersama":false,"judul":"Revisi Warna Logo Kartu Nama — PT Sinar Abadi (5 Box)","isi":"File CMYK terbaru sudah dikirim balik ke klien karena biru navy di desain awal terlalu gelap saat uji cetak. Mohon @kasir.simulasi bantu follow-up ACC warna hari ini sebelum masuk antrean potong.","warna":"merah","tenggat":"2026-12-31","tugas":["demo-usr-kasir","demo-usr-viewer"],"daftar":["Sesuaikan profil warna CMYK biru navy","Cetak dummy 1 lembar untuk foto konfirmasi","Tunggu balasan ACC email dari klien","Cetak 5 box & potong sudut rounded"],"pilihan":[],"lampiran":[],"saluran":"email","prioritas":"normal","kontakNama":"Bapak Teguh (PT Sinar Abadi)","kontakInfo":"teguh@sinarabadi.example"}', 'demo-usr-manager', '2026-12-27T15:10:00.000Z', '2026-12-27T15:10:00.000Z'),
  ('demo-senin-akt-036', 36, 'demo-ruang-desain', 'demo-senin-07', 'centang', '{"aksi":"centang","id":"demo-senin-07","indeks":0,"nilai":true}', 'demo-usr-manager', '2026-12-27T15:40:00.000Z', '2026-12-27T15:40:00.000Z'),
  ('demo-senin-akt-037', 37, 'demo-ruang-desain', 'demo-senin-07', 'centang', '{"aksi":"centang","id":"demo-senin-07","indeks":1,"nilai":true}', 'demo-usr-operator', '2026-12-27T16:05:00.000Z', '2026-12-27T16:05:00.000Z'),
  ('demo-senin-akt-038', 38, 'demo-ruang-desain', 'demo-senin-07', 'komentar', '{"aksi":"komentar","id":"demo-senin-07","isi":"Foto hasil dummy sudah dibalas lewat email, menunggu konfirmasi dari bagian marketing klien.","lampiran":[]}', 'demo-usr-kasir', '2026-12-27T16:25:00.000Z', '2026-12-27T16:25:00.000Z'),
  ('demo-senin-akt-039', 39, 'demo-ruang-desain', 'demo-senin-07', 'atur', '{"aksi":"atur","id":"demo-senin-07","status":"Menunggu"}', 'demo-usr-manager', '2026-12-27T16:30:00.000Z', '2026-12-27T16:30:00.000Z'),
  ('demo-senin-07-baca-demo', 40, 'demo-ruang-desain', 'demo-senin-07', 'baca', '{"aksi":"baca","id":"demo-senin-07"}', 'demo-usr-viewer', '2026-12-28T16:00:00.000Z', '2026-12-28T16:00:00.000Z'),
  ('demo-senin-08-buat', 41, 'demo-ruang-produksi', 'demo-senin-08', 'buat', '{"aksi":"buat","ruang":"demo-ruang-produksi","bersama":true,"judul":"Perawatan Printhead Mesin Indoor & Kalibrasi Warna","isi":"Pembersihan rutin sebelum batch cetak poster pameran minggu ini. @operator.simulasi catat sisa tinta Cyan dan Magenta di catatan harian setelah kalibrasi selesai.","warna":"putih","tenggat":"2026-12-29","tugas":["demo-usr-operator"],"daftar":["Nozzle check semua saluran CMYK","Bersihkan wiper & capping station","Cek stok tinta botol cadangan","Uji cetak gradasi warna kulit","Catat hasil pemeliharaan di log mesin"],"pilihan":[],"lampiran":[],"saluran":"internal","prioritas":"segera","kontakNama":"","kontakInfo":""}', 'demo-usr-operator', '2026-12-28T07:45:00.000Z', '2026-12-28T07:45:00.000Z'),
  ('demo-senin-akt-042', 42, 'demo-ruang-produksi', 'demo-senin-08', 'centang', '{"aksi":"centang","id":"demo-senin-08","indeks":0,"nilai":true}', 'demo-usr-operator', '2026-12-28T08:05:00.000Z', '2026-12-28T08:05:00.000Z'),
  ('demo-senin-akt-043', 43, 'demo-ruang-produksi', 'demo-senin-08', 'centang', '{"aksi":"centang","id":"demo-senin-08","indeks":1,"nilai":true}', 'demo-usr-operator', '2026-12-28T08:25:00.000Z', '2026-12-28T08:25:00.000Z'),
  ('demo-senin-akt-044', 44, 'demo-ruang-produksi', 'demo-senin-08', 'atur', '{"aksi":"atur","id":"demo-senin-08","status":"Dikerjakan"}', 'demo-usr-operator', '2026-12-28T08:30:00.000Z', '2026-12-28T08:30:00.000Z'),
  ('demo-senin-akt-045', 45, 'demo-ruang-produksi', 'demo-senin-08', 'komentar', '{"aksi":"komentar","id":"demo-senin-08","isi":"Nozzle check sudah rapat 100%, tinta Magenta tinggal 35% — mohon @manajer.simulasi siapkan PO isi ulang.","lampiran":[]}', 'demo-usr-operator', '2026-12-28T08:35:00.000Z', '2026-12-28T08:35:00.000Z'),
  ('demo-senin-08-baca-demo', 46, 'demo-ruang-produksi', 'demo-senin-08', 'baca', '{"aksi":"baca","id":"demo-senin-08"}', 'demo-usr-viewer', '2026-12-28T16:00:00.000Z', '2026-12-28T16:00:00.000Z'),
  ('demo-senin-09-buat', 47, 'demo-ruang-order', 'demo-senin-09', 'buat', '{"aksi":"buat","ruang":"demo-ruang-order","bersama":false,"judul":"Tanya Harga & Sampel Kertas Undangan Hardcover 300 pcs","isi":"Calon pelanggan menanyakan perbandingan harga kertas Jasmine vs Linen untuk undangan hardcover + foil emas. Rencana mau mampir lihat sampel bahan besok siang.","warna":"hijau","tenggat":"2027-01-04","tugas":[],"daftar":["Hitung estimasi harga Jasmine & Linen (300 pcs)","Siapkan buku sampel kertas di meja depan","Kirim penawaran resmi via menu Penawaran"],"pilihan":[],"lampiran":[],"saluran":"whatsapp","prioritas":"normal","kontakNama":"Rani & Dimas","kontakInfo":"0857-0000-1920 (WA)"}', 'demo-usr-kasir', '2026-12-28T08:50:00.000Z', '2026-12-28T08:50:00.000Z'),
  ('demo-senin-akt-048', 48, 'demo-ruang-order', 'demo-senin-09', 'komentar', '{"aksi":"komentar","id":"demo-senin-09","isi":"Sudah dibalas kisaran harga awal, menunggu konfirmasi jam kunjungan besok.","lampiran":[]}', 'demo-usr-kasir', '2026-12-28T09:05:00.000Z', '2026-12-28T09:05:00.000Z'),
  ('demo-senin-09-baca-demo', 49, 'demo-ruang-order', 'demo-senin-09', 'baca', '{"aksi":"baca","id":"demo-senin-09"}', 'demo-usr-viewer', '2026-12-28T16:00:00.000Z', '2026-12-28T16:00:00.000Z'),
  ('demo-senin-10-buat', 50, 'demo-ruang-order', 'demo-senin-10', 'buat', '{"aksi":"buat","ruang":"demo-ruang-order","bersama":false,"judul":"Neon Box Akrilik 120×60 cm + Pemasangan — Apotek Nusantara","isi":"Permintaan paket maklon rangka besi hollow + akrilik susu 3 mm + stiker backlit UV + lampu LED modul. Saat ini menunggu konfirmasi DP 50% dan izin titik pasang di ruko.","warna":"ungu","tenggat":"2027-01-05","tugas":["demo-usr-manager","demo-usr-kasir"],"daftar":["Survey ukuran & foto titik pasang ruko","Kirim penawaran harga + mockup ukuran 120×60 cm","Konfirmasi DP 50% sebelum produksi rangka","Koordinasi vendor maklon & jadwal pasang"],"pilihan":[],"lampiran":[],"saluran":"telepon","prioritas":"segera","kontakNama":"Pak Hendra (Apotek Nusantara)","kontakInfo":"022-0000-7744"}', 'demo-usr-manager', '2026-12-28T09:30:00.000Z', '2026-12-28T09:30:00.000Z'),
  ('demo-senin-akt-051', 51, 'demo-ruang-order', 'demo-senin-10', 'centang', '{"aksi":"centang","id":"demo-senin-10","indeks":0,"nilai":true}', 'demo-usr-manager', '2026-12-28T09:45:00.000Z', '2026-12-28T09:45:00.000Z'),
  ('demo-senin-akt-052', 52, 'demo-ruang-order', 'demo-senin-10', 'centang', '{"aksi":"centang","id":"demo-senin-10","indeks":1,"nilai":true}', 'demo-usr-kasir', '2026-12-28T10:10:00.000Z', '2026-12-28T10:10:00.000Z'),
  ('demo-senin-akt-053', 53, 'demo-ruang-order', 'demo-senin-10', 'komentar', '{"aksi":"komentar","id":"demo-senin-10","isi":"Pak Hendra sedang diskusi dengan pengelola ruko, kabar final dijanjikan besok pagi.","lampiran":[]}', 'demo-usr-manager', '2026-12-28T10:20:00.000Z', '2026-12-28T10:20:00.000Z'),
  ('demo-senin-akt-054', 54, 'demo-ruang-order', 'demo-senin-10', 'atur', '{"aksi":"atur","id":"demo-senin-10","status":"Menunggu"}', 'demo-usr-manager', '2026-12-28T10:22:00.000Z', '2026-12-28T10:22:00.000Z'),
  ('demo-senin-11-buat', 55, 'umum', 'demo-senin-11', 'buat', '{"aksi":"buat","ruang":"umum","bersama":true,"judul":"Voting Jadwal Lembur Persiapan Pesanan Tahun Baru","isi":"Halo tim @manajer.simulasi @kasir.simulasi @operator.simulasi, antrean cetak kalender & spanduk akhir tahun cukup padat. Pilih jadwal tambahan yang paling nyaman supaya beban kerja tetap seimbang.","warna":"putih","tenggat":"2026-12-30","tugas":["demo-usr-admin","demo-usr-manager"],"daftar":[],"pilihan":["Rabu 30 Des (17.00–20.00 WIB)","Kamis 31 Des (08.00–13.00 WIB)","Bagi 2 shift pendek (pagi & sore)"],"lampiran":[],"saluran":"internal","prioritas":"segera","kontakNama":"","kontakInfo":""}', 'demo-usr-admin', '2026-12-28T10:30:00.000Z', '2026-12-28T10:30:00.000Z'),
  ('demo-senin-akt-056', 56, 'umum', 'demo-senin-11', 'atur', '{"aksi":"atur","id":"demo-senin-11","semat":true}', 'demo-usr-admin', '2026-12-28T10:32:00.000Z', '2026-12-28T10:32:00.000Z'),
  ('demo-senin-akt-057', 57, 'umum', 'demo-senin-11', 'pilih', '{"aksi":"pilih","id":"demo-senin-11","indeks":0}', 'demo-usr-admin', '2026-12-28T10:35:00.000Z', '2026-12-28T10:35:00.000Z'),
  ('demo-senin-akt-058', 58, 'umum', 'demo-senin-11', 'pilih', '{"aksi":"pilih","id":"demo-senin-11","indeks":2}', 'demo-usr-manager', '2026-12-28T10:42:00.000Z', '2026-12-28T10:42:00.000Z'),
  ('demo-senin-akt-059', 59, 'umum', 'demo-senin-11', 'pilih', '{"aksi":"pilih","id":"demo-senin-11","indeks":2}', 'demo-usr-kasir', '2026-12-28T10:50:00.000Z', '2026-12-28T10:50:00.000Z'),
  ('demo-senin-akt-060', 60, 'umum', 'demo-senin-11', 'pilih', '{"aksi":"pilih","id":"demo-senin-11","indeks":0}', 'demo-usr-operator', '2026-12-28T11:05:00.000Z', '2026-12-28T11:05:00.000Z'),
  ('demo-senin-akt-061', 61, 'umum', 'demo-senin-11', 'komentar', '{"aksi":"komentar","id":"demo-senin-11","isi":"Kalau dibagi 2 shift, meja kasir bisa tetap melayani pengambilan sampai sore tanpa terlalu capek.","lampiran":[]}', 'demo-usr-kasir', '2026-12-28T10:55:00.000Z', '2026-12-28T10:55:00.000Z'),
  ('demo-senin-11-baca-demo', 62, 'umum', 'demo-senin-11', 'baca', '{"aksi":"baca","id":"demo-senin-11"}', 'demo-usr-viewer', '2026-12-28T16:00:00.000Z', '2026-12-28T16:00:00.000Z'),
  ('demo-senin-12-buat', 63, 'demo-ruang-produksi', 'demo-senin-12', 'buat', '{"aksi":"buat","ruang":"demo-ruang-produksi","bersama":false,"judul":"X-Banner + Stiker Kemasan 500 pcs — Toko Roti Harmoni","isi":"Pesanan langsung untuk bazar akhir tahun. 2 unit X-Banner 60×160 cm bahan Albatros + 500 stiker bulat diameter 5 cm. Pelanggan berencana ambil pukul 16.00 WIB.","warna":"kuning","tenggat":"2026-12-29","tugas":["demo-usr-operator"],"daftar":["Cetak 2 lembar X-Banner 60×160 cm","Pasang mata ayam & rangka fiber X-Banner","Cetak & die-cut stiker bulat 500 pcs","Kemas rapi & hubungi pelanggan siap ambil"],"pilihan":[],"lampiran":[],"saluran":"datang_langsung","prioritas":"mendesak","kontakNama":"Ibu Lilis (Toko Roti Harmoni)","kontakInfo":"0813-0000-8821"}', 'demo-usr-kasir', '2026-12-28T11:15:00.000Z', '2026-12-28T11:15:00.000Z'),
  ('demo-senin-akt-064', 64, 'demo-ruang-produksi', 'demo-senin-12', 'atur', '{"aksi":"atur","id":"demo-senin-12","status":"Dikerjakan"}', 'demo-usr-operator', '2026-12-28T11:25:00.000Z', '2026-12-28T11:25:00.000Z'),
  ('demo-senin-akt-065', 65, 'demo-ruang-produksi', 'demo-senin-12', 'centang', '{"aksi":"centang","id":"demo-senin-12","indeks":0,"nilai":true}', 'demo-usr-operator', '2026-12-28T12:10:00.000Z', '2026-12-28T12:10:00.000Z'),
  ('demo-senin-akt-066', 66, 'demo-ruang-produksi', 'demo-senin-12', 'centang', '{"aksi":"centang","id":"demo-senin-12","indeks":1,"nilai":true}', 'demo-usr-operator', '2026-12-28T12:40:00.000Z', '2026-12-28T12:40:00.000Z'),
  ('demo-senin-akt-067', 67, 'demo-ruang-produksi', 'demo-senin-12', 'centang', '{"aksi":"centang","id":"demo-senin-12","indeks":2,"nilai":true}', 'demo-usr-operator', '2026-12-28T13:30:00.000Z', '2026-12-28T13:30:00.000Z'),
  ('demo-senin-akt-068', 68, 'demo-ruang-produksi', 'demo-senin-12', 'komentar', '{"aksi":"komentar","id":"demo-senin-12","isi":"X-Banner dan stiker selesai dipotong, tinggal dikemas plastik bening lalu diserahkan ke @kasir.simulasi.","lampiran":[]}', 'demo-usr-operator', '2026-12-28T13:35:00.000Z', '2026-12-28T13:35:00.000Z'),
  ('demo-senin-12-baca-demo', 69, 'demo-ruang-produksi', 'demo-senin-12', 'baca', '{"aksi":"baca","id":"demo-senin-12"}', 'demo-usr-viewer', '2026-12-28T16:00:00.000Z', '2026-12-28T16:00:00.000Z'),
  ('demo-senin-13-buat', 70, 'demo-ruang-desain', 'demo-senin-13', 'buat', '{"aksi":"buat","ruang":"demo-ruang-desain","bersama":false,"judul":"Brosur A5 Lipat 3 — Klinik Sehat Mandiri (2.000 lbr)","isi":"Klien mengirim naskah promo pemeriksaan kesehatan awal tahun via email. Bahan Art Paper 150g cetak 2 sisi full color, finishing lipat 3 rapi. Butuh cek bleed 3 mm sebelum masuk plat.","warna":"biru","tenggat":"2027-01-02","tugas":[],"daftar":["Periksa resolusi gambar & margin bleed 3 mm","Balas email konfirmasi harga & estimasi selesai","Cetak 2.000 lembar Art Paper 150g bolak-balik","Finishing lipat 3 & kemas per 250 lembar"],"pilihan":[],"lampiran":[],"saluran":"email","prioritas":"segera","kontakNama":"Klinik Sehat Mandiri","kontakInfo":"procurement@kliniksehat.example"}', 'demo-usr-kasir', '2026-12-28T13:45:00.000Z', '2026-12-28T13:45:00.000Z'),
  ('demo-senin-akt-071', 71, 'demo-ruang-desain', 'demo-senin-13', 'komentar', '{"aksi":"komentar","id":"demo-senin-13","isi":"Siapa yang senggang di tim pracetak boleh langsung klik Ambil & Kerjakan ya.","lampiran":[]}', 'demo-usr-manager', '2026-12-28T14:05:00.000Z', '2026-12-28T14:05:00.000Z'),
  ('demo-senin-14-buat', 72, 'demo-ruang-order', 'demo-senin-14', 'buat', '{"aksi":"buat","ruang":"demo-ruang-order","bersama":true,"judul":"Cetak Kilat Spanduk Grand Opening Kopi Senja (3×1 m, 4 pcs)","isi":"Order masuk via WhatsApp untuk pembukaan cabang baru besok pagi! Bahan Flexi Korea 340g, finishing lipat keliling + mata ayam tiap 50 cm. @operator.simulasi & @demo.pengunjung mohon prioritaskan setelah batch stiker selesai.","warna":"hijau","tenggat":"2026-12-30","tugas":["demo-usr-operator","demo-usr-viewer"],"daftar":["Periksa ukuran 3×1 m & teks promo tidak terpotong","Konfirmasi harga & DP transfer dari Kopi Senja","Cetak Flexi Korea 340g (4 lembar) + mata ayam","Kabari pelanggan & kirim foto hasil cetak via WA"],"pilihan":[],"lampiran":[],"saluran":"whatsapp","prioritas":"mendesak","kontakNama":"Kopi Senja Bersama","kontakInfo":"0812-0000-3411 (WA)"}', 'demo-usr-kasir', '2026-12-28T14:30:00.000Z', '2026-12-28T14:30:00.000Z'),
  ('demo-senin-akt-073', 73, 'demo-ruang-order', 'demo-senin-14', 'atur', '{"aksi":"atur","id":"demo-senin-14","semat":true,"status":"Dikerjakan"}', 'demo-usr-kasir', '2026-12-28T14:32:00.000Z', '2026-12-28T14:32:00.000Z'),
  ('demo-senin-akt-074', 74, 'demo-ruang-order', 'demo-senin-14', 'centang', '{"aksi":"centang","id":"demo-senin-14","indeks":0,"nilai":true}', 'demo-usr-kasir', '2026-12-28T14:40:00.000Z', '2026-12-28T14:40:00.000Z'),
  ('demo-senin-akt-075', 75, 'demo-ruang-order', 'demo-senin-14', 'centang', '{"aksi":"centang","id":"demo-senin-14","indeks":1,"nilai":true}', 'demo-usr-kasir', '2026-12-28T14:55:00.000Z', '2026-12-28T14:55:00.000Z'),
  ('demo-senin-akt-076', 76, 'demo-ruang-order', 'demo-senin-14', 'komentar', '{"aksi":"komentar","id":"demo-senin-14","isi":"DP 50% sudah masuk via transfer, bisa langsung masuk antrean cetak mesin outdoor.","lampiran":[]}', 'demo-usr-kasir', '2026-12-28T15:00:00.000Z', '2026-12-28T15:00:00.000Z'),
  ('demo-senin-akt-077', 77, 'demo-ruang-order', 'demo-senin-14', 'komentar', '{"aksi":"komentar","id":"demo-senin-14","isi":"Siap @kasir.simulasi, roll Flexi 340g sudah terpasang, estimasi selesai cetak dan mata ayam jam 16.45 WIB.","lampiran":[]}', 'demo-usr-operator', '2026-12-28T15:10:00.000Z', '2026-12-28T15:10:00.000Z');

COMMIT;
