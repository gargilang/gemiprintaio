#!/usr/bin/env node
/**
 * Generator & pengisi dataset demo fiktif (`demo.*`) untuk gemiprint.
 *
 * Keamanan:
 * - Target skema terkunci keras ke `demo`. Tidak pernah menyentuh `public`.
 * - Operasi penulisan (`--apply`) wajib menyertakan `--confirm-demo-only`.
 * - Seluruh identitas, bank, kontak, NPWP, pengguna, pelanggan, dan vendor bersifat fiktif.
 * - Baris `demo.profil` hanya untuk tampilan halaman Pengguna (bukan sumber login).
 * - Seluruh entri buku keuangan (`keuangan`) diturunkan langsung dari transaksi sumber:
 *   POS (`SALE`), pelunasan piutang (`RECEIVABLE_PAYMENT`), pembelian bahan (`PURCHASE`),
 *   pembelian maklon (`PURCHASE_MAKLON`), pelunasan hutang (`DEBT_PAYMENT`), retur penjualan
 *   (`SALE_RETURN`), retur pembelian (`PURCHASE_RETURN`), kasbon karyawan (`PINJAMAN_KARYAWAN`),
 *   dan penggajian (`PAYROLL`). Hanya modal awal & utilitas rutin studio yang bertipe `MANUAL`.
 *
 * Pemakaian:
 *   node scripts/seed-demo-dataset.mjs --write-sql
 *   DEMO_DATABASE_URL=postgres://... node scripts/seed-demo-dataset.mjs --apply --confirm-demo-only
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const DEMO_SCHEMA = "demo";
const NOW = "2026-12-28T09:00:00.000Z";
const DISPLAY_ONLY_HASH = "!DEMO_DISPLAY_ONLY!";

function assertDemoSchemaOnly(schema) {
  if (schema !== "demo") {
    throw new Error(
      `Pengaman aktif: skrip seed demo hanya boleh menargetkan skema "demo", bukan "${schema}".`,
    );
  }
}

function sqlLiteral(value) {
  if (value === null || typeof value === "undefined") return "NULL";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "0";
    return String(value);
  }
  if (typeof value === "object") {
    return `'${JSON.stringify(value).replace(/'/g, "''")}'::jsonb`;
  }
  return `'${String(value).replace(/'/g, "''")}'`;
}

function roundMoney(v) {
  return Math.round(Number(v) || 0);
}

function calcPpnEksklusif(dpp, persen = 11) {
  const dppRounded = roundMoney(dpp);
  const ppn = roundMoney((dppRounded * persen) / 100);
  return { dpp: dppRounded, ppn, total: dppRounded + ppn };
}

function dayIso(ym, day) {
  return `${ym}-${String(day).padStart(2, "0")}`;
}

/**
 * Bangun AST ringkas untuk 5 rumus sistem buku kas agar selaras dengan engine AST.
 */
function buildSystemRumusBukuKas() {
  const lit = (value) => ({ type: "literal", value });
  const col = (column) => ({ type: "columnRef", column });
  const prev = (column) => ({ type: "prevOutput", column });
  const cur = (column) => ({ type: "outputRef", column });
  const row = () => ({ type: "row" });
  const op = (o, left, right) => ({ type: "binaryOp", op: o, left, right });
  const iff = (cond, thenBranch, elseBranch) => ({
    type: "if",
    cond,
    then: thenBranch,
    else: elseBranch,
  });
  const isFirst = () => op("=", row(), lit(2));

  return [
    {
      id: "demo-rm-omzet",
      name: "Omzet",
      column_key: "G",
      db_column: "omzet",
      formula_key: "omzet",
      formula_group: "summary",
      is_system: true,
      enabled: true,
      is_visible_in_summary: true,
      display_order: 1,
      description: "Akumulasi OMZET dan PIUTANG dikurangi retur penjualan.",
      ast: iff(
        {
          type: "or",
          left: op("=", col("C"), lit("OMZET")),
          right: op("=", col("C"), lit("PIUTANG")),
        },
        iff(isFirst(), col("D"), op("+", prev("G"), col("D"))),
        iff(
          {
            type: "or",
            left: op("=", col("C"), lit("RETUR_PENJUALAN")),
            right: op("=", col("C"), lit("RETUR_PENJUALAN_NONCASH")),
          },
          iff(isFirst(), op("-", lit(0), col("E")), op("-", prev("G"), col("E"))),
          iff(isFirst(), lit(0), prev("G")),
        ),
      ),
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: "demo-rm-biaya-ops",
      name: "Biaya Operasional",
      column_key: "H",
      db_column: "biaya_operasional",
      formula_key: "biaya_operasional",
      formula_group: "summary",
      is_system: true,
      enabled: true,
      is_visible_in_summary: true,
      display_order: 2,
      description: "Akumulasi biaya operasional, gaji, dan tabungan.",
      ast: iff(
        {
          type: "or",
          left: {
            type: "or",
            left: op("=", col("C"), lit("BIAYA")),
            right: op("=", col("C"), lit("GAJI")),
          },
          right: op("=", col("C"), lit("TABUNGAN")),
        },
        iff(isFirst(), col("E"), op("+", prev("H"), col("E"))),
        iff(isFirst(), lit(0), prev("H")),
      ),
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: "demo-rm-biaya-bahan",
      name: "Biaya Bahan",
      column_key: "I",
      db_column: "biaya_bahan",
      formula_key: "biaya_bahan",
      formula_group: "summary",
      is_system: true,
      enabled: true,
      is_visible_in_summary: true,
      display_order: 3,
      description: "Akumulasi pembelian bahan/maklon dikurangi retur pembelian.",
      ast: iff(
        op("=", col("C"), lit("HPP")),
        iff(isFirst(), col("E"), op("+", prev("I"), col("E"))),
        iff(
          op("=", col("C"), lit("RETUR_HPP")),
          iff(isFirst(), op("-", lit(0), col("D")), op("-", prev("I"), col("D"))),
          iff(isFirst(), lit(0), prev("I")),
        ),
      ),
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: "demo-rm-saldo",
      name: "Saldo Kas",
      column_key: "J",
      db_column: "saldo",
      formula_key: "saldo",
      formula_group: "summary",
      is_system: true,
      enabled: true,
      is_visible_in_summary: true,
      display_order: 4,
      description: "Saldo kas berjalan kumulatif (debit - kredit).",
      ast: iff(
        isFirst(),
        op("-", col("D"), col("E")),
        op("-", op("+", prev("J"), col("D")), col("E")),
      ),
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: "demo-rm-laba",
      name: "Laba Bersih",
      column_key: "K",
      db_column: "laba_bersih",
      formula_key: "laba_bersih",
      formula_group: "summary",
      is_system: true,
      enabled: true,
      is_visible_in_summary: true,
      display_order: 5,
      description: "Omzet dikurangi biaya operasional dan biaya bahan.",
      ast: op("-", cur("G"), op("+", cur("H"), cur("I"))),
      created_at: NOW,
      updated_at: NOW,
    },
  ];
}

/**
 * Bangun seluruh dataset demo deterministik dan saling terhubung.
 */
export function buildDemoDataset() {
  const pengaturan_toko = [
    {
      id: "default",
      nama_toko: "Cipta Grafika Simulasi",
      slogan: "Digital Printing & Advertising (Mode Demo)",
      alamat: "Jl. Contoh Merdeka No. 45, Bandung",
      telepon: "022-0001-2345",
      email: "halo@ciptagrafika.example",
      website: "https://ciptagrafika.example",
      bank_nama: "Bank Demo Nusantara",
      bank_nomor: "0001234567",
      bank_atas_nama: "PT Cipta Grafika Simulasi",
      catatan_faktur:
        "Dokumen simulasi untuk demonstrasi dan pelatihan karyawan.",
      catatan_struk: "Struk simulasi — bukan bukti transaksi asli.",
      npwp: "00.000.000.0-000.000",
      alamat_npwp: "Jl. Contoh Merdeka No. 45, Bandung",
      status_pkp: 1,
      ppn_persen_default: 11,
      ppn_metode_default: "EKSKLUSIF",
      ppn_default_aktif: 1,
      nsfp_kode_transaksi_default: "01",
      nsfp_tahun_aktif: "2026",
      nsfp_seri_terakhir: "00000015",
      inv_prefix: "DEMO-INV",
      inv_format: "PREFIX-DATE-SEQ",
      inv_date_format: "YYYYMMDD",
      inv_reset: "daily",
      inv_padding: 3,
      inv_start_seq: 1,
      spk_prefix: "DEMO-SPK",
      spk_format: "PREFIX-SEQ",
      spk_reset: "never",
      spk_padding: 4,
      spk_start_seq: 1,
      dibuat_pada: NOW,
      diperbarui_pada: NOW,
    },
  ];

  // Pengguna tampilan saja (tidak pernah dipakai untuk autentikasi).
  const profil = [
    { id: "demo-usr-admin", nama_pengguna: "admin.simulasi", email: "admin@ciptagrafika.example", nama_lengkap: "Raka Pratama (Simulasi)", password_hash: DISPLAY_ONLY_HASH, role: "admin", aktif_status: 1, dibuat_pada: "2026-08-01T08:00:00.000Z", diperbarui_pada: NOW },
    { id: "demo-usr-manager", nama_pengguna: "manajer.simulasi", email: "manajer@ciptagrafika.example", nama_lengkap: "Sinta Maharani (Simulasi)", password_hash: DISPLAY_ONLY_HASH, role: "manager", aktif_status: 1, dibuat_pada: "2026-08-01T08:05:00.000Z", diperbarui_pada: NOW },
    { id: "demo-usr-kasir", nama_pengguna: "kasir.simulasi", email: "kasir@ciptagrafika.example", nama_lengkap: "Dina Kartika (Simulasi)", password_hash: DISPLAY_ONLY_HASH, role: "kasir", aktif_status: 1, dibuat_pada: "2026-08-02T08:00:00.000Z", diperbarui_pada: NOW },
    { id: "demo-usr-operator", nama_pengguna: "operator.simulasi", email: "operator@ciptagrafika.example", nama_lengkap: "Budi Santoso (Simulasi)", password_hash: DISPLAY_ONLY_HASH, role: "operator", aktif_status: 1, dibuat_pada: "2026-08-03T08:00:00.000Z", diperbarui_pada: NOW },
    { id: "demo-usr-viewer", nama_pengguna: "demo.pengunjung", email: "demo@ciptagrafika.example", nama_lengkap: "Pengunjung Mode Demo", password_hash: DISPLAY_ONLY_HASH, role: "demo", aktif_status: 1, dibuat_pada: "2026-09-01T08:00:00.000Z", diperbarui_pada: NOW },
  ];

  // Placeholder non-rahasia (tidak pernah didekripsi).
  const kredensial = [
    { id: "demo-cred-1", pemilik_id: "demo-usr-admin", nama_layanan: "Portal Supplier Contoh", nama_pengguna_akun: "contoh.procurement@ciptagrafika.example", password_terenkripsi: "DEMO_NON_SECRET_PLACEHOLDER", catatan: "Contoh entri kredensial publik untuk demonstrasi UI.", privat_status: 0, dibuat_pada: "2026-09-10T08:00:00.000Z", diperbarui_pada: "2026-09-10T08:00:00.000Z" },
    { id: "demo-cred-2", pemilik_id: "demo-usr-manager", nama_layanan: "Aplikasi Desain Simulasi", nama_pengguna_akun: "desain.demo@ciptagrafika.example", password_terenkripsi: "DEMO_NON_SECRET_PLACEHOLDER", catatan: "Contoh entri kredensial — tidak berisi rahasia nyata.", privat_status: 0, dibuat_pada: "2026-09-15T08:00:00.000Z", diperbarui_pada: "2026-09-15T08:00:00.000Z" },
  ];

  const peran_pegawai = [
    { id: "demo-role-pemilik", role_code: "PEMILIK", role_label: "Pemilik", role_group: "owner", description: "Mitra pemilik usaha (simulasi)", display_order: 1, created_at: NOW, updated_at: NOW },
    { id: "demo-role-manajer", role_code: "MANAJER", role_label: "Manajer Operasional", role_group: "management", description: "Pengelolaan operasional harian", display_order: 2, created_at: NOW, updated_at: NOW },
    { id: "demo-role-kasir", role_code: "KASIR", role_label: "Kasir & CS", role_group: "sales", description: "Layanan pesanan dan pembayaran", display_order: 3, created_at: NOW, updated_at: NOW },
    { id: "demo-role-op", role_code: "OPERATOR", role_label: "Operator Cetak", role_group: "staff", description: "Produksi large format dan finishing", display_order: 4, created_at: NOW, updated_at: NOW },
  ];

  const pegawai = [
    { id: "demo-act-raka", display_name: "Raka Pratama", role_code: "PEMILIK", is_active: 1, display_order: 1, notes: "Pengurus utama simulasi", profit_share_percent: 60, bonus_percent: 0, created_at: NOW, updated_at: NOW },
    { id: "demo-act-sinta", display_name: "Sinta Maharani", role_code: "MANAJER", is_active: 1, display_order: 2, notes: "Mitra operasional simulasi", profit_share_percent: 40, bonus_percent: 0, created_at: NOW, updated_at: NOW },
    { id: "demo-act-dina", display_name: "Dina Kartika", role_code: "KASIR", is_active: 1, display_order: 3, notes: "Kasir dan penawaran", profit_share_percent: null, bonus_percent: 0, created_at: NOW, updated_at: NOW },
    { id: "demo-act-budi", display_name: "Budi Santoso", role_code: "OPERATOR", is_active: 1, display_order: 4, notes: "Operator indoor/outdoor", profit_share_percent: null, bonus_percent: 0, created_at: NOW, updated_at: NOW },
    { id: "demo-act-agung", display_name: "Agung Wijaksono", role_code: "OPERATOR", is_active: 1, display_order: 5, notes: "Operator finishing & potong", profit_share_percent: null, bonus_percent: 0, created_at: NOW, updated_at: NOW },
  ];

  const komponen_kompensasi = [
    { id: "demo-komp-1", actor_id: "demo-act-dina", tipe: "GAJI_POKOK", nama: "Gaji Pokok", metode: "TETAP", nominal: 3500000, persen: 0, aktif_status: 1, urutan_tampilan: 1, catatan: "Gaji bulanan simulasi", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-komp-2", actor_id: "demo-act-dina", tipe: "TUNJANGAN", nama: "Tunjangan Kehadiran", metode: "TETAP", nominal: 400000, persen: 0, aktif_status: 1, urutan_tampilan: 2, catatan: "Simulasi", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-komp-3", actor_id: "demo-act-budi", tipe: "GAJI_POKOK", nama: "Gaji Pokok", metode: "TETAP", nominal: 3800000, persen: 0, aktif_status: 1, urutan_tampilan: 1, catatan: "Gaji bulanan simulasi", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-komp-4", actor_id: "demo-act-budi", tipe: "BONUS", nama: "Bonus Target Produksi", metode: "TETAP", nominal: 350000, persen: 0, aktif_status: 1, urutan_tampilan: 2, catatan: "Simulasi", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-komp-5", actor_id: "demo-act-agung", tipe: "GAJI_POKOK", nama: "Gaji Pokok", metode: "TETAP", nominal: 3400000, persen: 0, aktif_status: 1, urutan_tampilan: 1, catatan: "Gaji bulanan simulasi", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-komp-6", actor_id: "demo-act-agung", tipe: "TUNJANGAN", nama: "Uang Makan & Transport", metode: "TETAP", nominal: 350000, persen: 0, aktif_status: 1, urutan_tampilan: 2, catatan: "Simulasi", dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  const finance_category_definitions = [
    { id: "demo-fcat-omzet", category_code: "OMZET", display_name: "Omzet Penjualan", color_bg: "#dcfce7", color_text: "#166534", color_border: "#86efac", direction: "debit", is_active: 1, display_order: 1, created_at: NOW, updated_at: NOW },
    { id: "demo-fcat-piutang", category_code: "PIUTANG", display_name: "Pelunasan Piutang", color_bg: "#dbeafe", color_text: "#1e40af", color_border: "#93c5fd", direction: "debit", is_active: 1, display_order: 2, created_at: NOW, updated_at: NOW },
    { id: "demo-fcat-hpp", category_code: "HPP", display_name: "Pembelian Bahan & Maklon", color_bg: "#fee2e2", color_text: "#991b1b", color_border: "#fca5a5", direction: "kredit", is_active: 1, display_order: 3, created_at: NOW, updated_at: NOW },
    { id: "demo-fcat-biaya", category_code: "BIAYA", display_name: "Biaya Operasional", color_bg: "#fef3c7", color_text: "#92400e", color_border: "#fcd34d", direction: "kredit", is_active: 1, display_order: 4, created_at: NOW, updated_at: NOW },
    { id: "demo-fcat-gaji", category_code: "GAJI", display_name: "Gaji Karyawan", color_bg: "#ede9fe", color_text: "#5b21b6", color_border: "#c4b5fd", direction: "kredit", is_active: 1, display_order: 5, created_at: NOW, updated_at: NOW },
    { id: "demo-fcat-kasbon", category_code: "KASBON", display_name: "Kasbon / Utang Karyawan", color_bg: "#ffedd5", color_text: "#9a3412", color_border: "#fdba74", direction: "both", is_active: 1, display_order: 6, created_at: NOW, updated_at: NOW },
    { id: "demo-fcat-retur-pj", category_code: "RETUR_PENJUALAN", display_name: "Retur Penjualan", color_bg: "#ffe4e6", color_text: "#9f1239", color_border: "#fda4af", direction: "kredit", is_active: 1, display_order: 7, created_at: NOW, updated_at: NOW },
    { id: "demo-fcat-retur-hpp", category_code: "RETUR_HPP", display_name: "Retur Pembelian Bahan", color_bg: "#ccfbf1", color_text: "#115e59", color_border: "#5eead4", direction: "debit", is_active: 1, display_order: 8, created_at: NOW, updated_at: NOW },
    { id: "demo-fcat-modal", category_code: "MODAL", display_name: "Setoran Modal", color_bg: "#e0e7ff", color_text: "#3730a3", color_border: "#a5b4fc", direction: "debit", is_active: 1, display_order: 9, created_at: NOW, updated_at: NOW },
  ];

  const rumus_buku_kas = buildSystemRumusBukuKas();

  const accounting_periods = [
    { id: "demo-per-202609", period_key: "2026-09", start_date: "2026-09-01", end_date: "2026-09-30", status: "CLOSED", closed_at: "2026-10-02T17:00:00.000Z", closed_by: "demo-usr-admin", catatan: "Penutupan periode September 2026 (simulasi)", dibuat_pada: "2026-09-01T00:00:00.000Z", diperbarui_pada: "2026-10-02T17:00:00.000Z" },
    { id: "demo-per-202610", period_key: "2026-10", start_date: "2026-10-01", end_date: "2026-10-31", status: "CLOSED", closed_at: "2026-11-02T17:00:00.000Z", closed_by: "demo-usr-admin", catatan: "Penutupan periode Oktober 2026 (simulasi)", dibuat_pada: "2026-10-01T00:00:00.000Z", diperbarui_pada: "2026-11-02T17:00:00.000Z" },
    { id: "demo-per-202611", period_key: "2026-11", start_date: "2026-11-01", end_date: "2026-11-30", status: "CLOSED", closed_at: "2026-12-02T17:00:00.000Z", closed_by: "demo-usr-admin", catatan: "Penutupan periode November 2026 (simulasi)", dibuat_pada: "2026-11-01T00:00:00.000Z", diperbarui_pada: "2026-12-02T17:00:00.000Z" },
    { id: "demo-per-202612", period_key: "2026-12", start_date: "2026-12-01", end_date: "2026-12-31", status: "OPEN", closed_at: null, closed_by: null, catatan: "Periode berjalan Desember 2026 (simulasi)", dibuat_pada: "2026-12-01T00:00:00.000Z", diperbarui_pada: NOW },
  ];

  // Master data
  const kategori_barang = [
    { id: "demo-cat-outdoor", nama: "Banner & Outdoor", butuh_spesifikasi_status: 1, urutan_tampilan: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cat-stiker", nama: "Stiker & Vinyl", butuh_spesifikasi_status: 1, urutan_tampilan: 2, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cat-kertas", nama: "Kertas & Offset", butuh_spesifikasi_status: 1, urutan_tampilan: 3, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cat-display", nama: "Display & Rangka", butuh_spesifikasi_status: 0, urutan_tampilan: 4, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cat-jasa", nama: "Jasa & Finishing", butuh_spesifikasi_status: 0, urutan_tampilan: 5, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cat-maklon", nama: "Maklon / Subkontrak", butuh_spesifikasi_status: 0, urutan_tampilan: 6, dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  const subkategori_barang = [
    { id: "demo-sub-flexi", kategori_id: "demo-cat-outdoor", nama: "Flexi China & Korea", urutan_tampilan: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-sub-albatros", kategori_id: "demo-cat-outdoor", nama: "Albatros & Luster", urutan_tampilan: 2, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-sub-vinyl", kategori_id: "demo-cat-stiker", nama: "Vinyl Glossy/Matte", urutan_tampilan: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-sub-artpaper", kategori_id: "demo-cat-kertas", nama: "Art Paper & Art Carton", urutan_tampilan: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-sub-rollup", kategori_id: "demo-cat-display", nama: "Stand & Roll-Up", urutan_tampilan: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-sub-fin", kategori_id: "demo-cat-jasa", nama: "Laminasi & Potong", urutan_tampilan: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  const satuan_barang = [
    { id: "demo-sat-m2", nama: "m²", urutan_tampilan: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-sat-pcs", nama: "pcs", urutan_tampilan: 2, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-sat-lbr", nama: "lembar", urutan_tampilan: 3, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-sat-set", nama: "set", urutan_tampilan: 4, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-sat-jam", nama: "jam", urutan_tampilan: 5, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-sat-box", nama: "box", urutan_tampilan: 6, dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  const spesifikasi_cepat_barang = [
    { id: "demo-spec-1", kategori_id: "demo-cat-outdoor", tipe_spesifikasi: "gramasi", nilai_spesifikasi: "280 gsm", urutan_tampilan: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-spec-2", kategori_id: "demo-cat-outdoor", tipe_spesifikasi: "gramasi", nilai_spesifikasi: "340 gsm", urutan_tampilan: 2, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-spec-3", kategori_id: "demo-cat-kertas", tipe_spesifikasi: "gramasi", nilai_spesifikasi: "150 gsm", urutan_tampilan: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-spec-4", kategori_id: "demo-cat-kertas", tipe_spesifikasi: "gramasi", nilai_spesifikasi: "260 gsm", urutan_tampilan: 2, dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  const opsi_finishing = [
    { id: "demo-fin-1", nama: "Mata Ayam (4 Sudut)", urutan_tampilan: 1, aktif_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-fin-2", nama: "Lipat Keliling + Lem", urutan_tampilan: 2, aktif_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-fin-3", nama: "Laminasi Doff", urutan_tampilan: 3, aktif_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-fin-4", nama: "Laminasi Glossy", urutan_tampilan: 4, aktif_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-fin-5", nama: "Kiss Cut / Die Cut", urutan_tampilan: 5, aktif_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-fin-6", nama: "Pasang Selongsong", urutan_tampilan: 6, aktif_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  // Pelanggan & Vendor fiktif
  const pelanggan = [
    { id: "demo-cust-umum", tipe_pelanggan: "UMUM", nama: "Pelanggan Umum", nama_perusahaan: null, email: null, telepon: null, alamat: null, member_status: 0, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-1", tipe_pelanggan: "PERUSAHAAN", nama: "CV Nusantara Kreatif", nama_perusahaan: "CV Nusantara Kreatif", npwp: "01.111.222.3-444.000", alamat_npwp: "Jl. Contoh Asia Afrika No. 12, Bandung", nama_di_npwp: "CV Nusantara Kreatif", email: "order@nusantarakreatif.example", telepon: "0812-0001-1001", alamat: "Jl. Contoh Asia Afrika No. 12, Bandung", member_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-2", tipe_pelanggan: "PERUSAHAAN", nama: "PT Sentosa Properti", nama_perusahaan: "PT Sentosa Properti", npwp: "02.222.333.4-555.000", alamat_npwp: "Jl. Contoh Dago No. 88, Bandung", nama_di_npwp: "PT Sentosa Properti", email: "marketing@sentosaproperti.example", telepon: "0812-0001-1002", alamat: "Jl. Contoh Dago No. 88, Bandung", member_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-3", tipe_pelanggan: "PERUSAHAAN", nama: "Kopi Senja Bersama", nama_perusahaan: "PT Kopi Senja Bersama", email: "brand@kopisenja.example", telepon: "0812-0001-1003", alamat: "Jl. Contoh Riau No. 21, Bandung", member_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-4", tipe_pelanggan: "PERORANGAN", nama: "Andi Wijaya", nama_perusahaan: null, email: "andi.wijaya@example.com", telepon: "0813-0001-1004", alamat: "Jl. Contoh Buahbatu No. 7, Bandung", member_status: 0, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-5", tipe_pelanggan: "PERUSAHAAN", nama: "Klinik Sehat Prima", nama_perusahaan: "Klinik Sehat Prima", npwp: "03.333.444.5-666.000", alamat_npwp: "Jl. Contoh Setiabudi No. 50, Bandung", nama_di_npwp: "Klinik Sehat Prima", email: "humas@sehatprima.example", telepon: "0812-0001-1005", alamat: "Jl. Contoh Setiabudi No. 50, Bandung", member_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-6", tipe_pelanggan: "PERUSAHAAN", nama: "EO Gemilang Acara", nama_perusahaan: "CV Gemilang Acara", email: "produksi@gemilangacara.example", telepon: "0812-0001-1006", alamat: "Jl. Contoh Pasteur No. 19, Bandung", member_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-7", tipe_pelanggan: "PERORANGAN", nama: "Rina Lestari", nama_perusahaan: null, email: "rina.lestari@example.com", telepon: "0813-0001-1007", alamat: "Jl. Contoh Antapani No. 3, Bandung", member_status: 0, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-8", tipe_pelanggan: "PERUSAHAAN", nama: "Universitas Harapan Demo", nama_perusahaan: "Yayasan Harapan Demo", npwp: "04.444.555.6-777.000", alamat_npwp: "Jl. Contoh Sukajadi No. 100, Bandung", nama_di_npwp: "Yayasan Harapan Demo", email: "pengadaan@harapandemo.example", telepon: "022-0002-1008", alamat: "Jl. Contoh Sukajadi No. 100, Bandung", member_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-9", tipe_pelanggan: "PERUSAHAAN", nama: "Toko Roti Harmoni", nama_perusahaan: "CV Harmoni Bakery", email: "promo@harmonibakery.example", telepon: "0812-0001-1009", alamat: "Jl. Contoh Braga No. 33, Bandung", member_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-10", tipe_pelanggan: "PERUSAHAAN", nama: "Hotel Puncak Indah", nama_perusahaan: "PT Puncak Indah Hospitality", npwp: "07.777.888.9-111.000", alamat_npwp: "Jl. Contoh Lembang No. 18, Bandung", nama_di_npwp: "PT Puncak Indah Hospitality", email: "purchasing@puncakindah.example", telepon: "022-0002-1010", alamat: "Jl. Contoh Lembang No. 18, Bandung", member_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-11", tipe_pelanggan: "PERORANGAN", nama: "Bima Saputra", nama_perusahaan: null, email: "bima.saputra@example.com", telepon: "0813-0001-1011", alamat: "Jl. Contoh Cimahi No. 25, Cimahi", member_status: 0, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-cust-12", tipe_pelanggan: "PERUSAHAAN", nama: "Studio Arsitek Ruang", nama_perusahaan: "PT Ruang Desain Simulasi", email: "admin@ruangdesain.example", telepon: "0812-0001-1012", alamat: "Jl. Contoh Ciumbuleuit No. 40, Bandung", member_status: 1, dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  const vendor = [
    { id: "demo-ven-1", nama_perusahaan: "PT Sinar Media Bahan", email: "sales@sinarmedia.example", telepon: "022-0003-2001", alamat: "Jl. Contoh Industri No. 10, Cimahi", kontak_person: "Hendra Gunawan", ketentuan_bayar: "NET30", aktif_status: 1, npwp: "05.555.666.7-888.000", alamat_npwp: "Jl. Contoh Industri No. 10, Cimahi", nama_di_npwp: "PT Sinar Media Bahan", tipe_vendor: "SUPPLIER", catatan: "Pemasok utama flexi & vinyl (simulasi)", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-ven-2", nama_perusahaan: "CV Kertas Mandiri Jaya", email: "info@kertasmandiri.example", telepon: "022-0003-2002", alamat: "Jl. Contoh Soekarno Hatta No. 77, Bandung", kontak_person: "Dewi Purnama", ketentuan_bayar: "NET30", aktif_status: 1, npwp: "06.666.777.8-999.000", alamat_npwp: "Jl. Contoh Soekarno Hatta No. 77, Bandung", nama_di_npwp: "CV Kertas Mandiri Jaya", tipe_vendor: "SUPPLIER", catatan: "Pemasok kertas offset & digital (simulasi)", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-ven-3", nama_perusahaan: "Toko Display Perkasa", email: "order@displayperkasa.example", telepon: "022-0003-2003", alamat: "Jl. Contoh Kopo No. 15, Bandung", kontak_person: "Teguh Hidayat", ketentuan_bayar: "CASH", aktif_status: 1, tipe_vendor: "SUPPLIER", catatan: "Pemasok X-Banner, Roll-Up, tripod", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-ven-4", nama_perusahaan: "Bengkel Neon & Akrilik Mitra", email: "cs@neonmitra.example", telepon: "022-0003-2004", alamat: "Jl. Contoh Ciroyom No. 9, Bandung", kontak_person: "Fajar Nugroho", ketentuan_bayar: "NET30", aktif_status: 1, tipe_vendor: "SUBKONTRAKTOR", catatan: "Mitra maklon huruf timbul & neon box", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-ven-5", nama_perusahaan: "CV Tinta & Sparepart Cetak", email: "order@tintacetak.example", telepon: "022-0003-2005", alamat: "Jl. Contoh BKR No. 64, Bandung", kontak_person: "Lestari Handayani", ketentuan_bayar: "CASH", aktif_status: 1, tipe_vendor: "SUPPLIER", catatan: "Pemasok tinta ecosolvent & pembersih", dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  // Barang
  const barangDefs = [
    { id: "demo-brg-flexi280", nama: "Flexi China 280 gsm", deskripsi: "Banner outdoor ekonomis (roll)", kategori_id: "demo-cat-outdoor", subkategori_id: "demo-sub-flexi", satuan_dasar: "m²", spesifikasi: "280 gsm matte", level_stok_minimum: 40, lacak_inventori_status: 1, butuh_dimensi_status: 1, roll_inventory_status: 1, muncul_di_pos_status: 1, cost: 11000, sell: 25000, member: 22000, unit: "m²", product: "Banner Flexi 280", populer: 1 },
    { id: "demo-brg-flexi340", nama: "Flexi Korea 340 gsm", deskripsi: "Banner outdoor tebal premium (roll)", kategori_id: "demo-cat-outdoor", subkategori_id: "demo-sub-flexi", satuan_dasar: "m²", spesifikasi: "340 gsm doff", level_stok_minimum: 30, lacak_inventori_status: 1, butuh_dimensi_status: 1, roll_inventory_status: 1, muncul_di_pos_status: 1, cost: 17500, sell: 38000, member: 34000, unit: "m²", product: "Banner Flexi Korea 340", populer: 1 },
    { id: "demo-brg-vinyl", nama: "Stiker Vinyl Ritrama", deskripsi: "Vinyl glossy indoor/outdoor (roll)", kategori_id: "demo-cat-stiker", subkategori_id: "demo-sub-vinyl", satuan_dasar: "m²", spesifikasi: "Vinyl 100 micron", level_stok_minimum: 25, lacak_inventori_status: 1, butuh_dimensi_status: 1, roll_inventory_status: 1, muncul_di_pos_status: 1, cost: 28000, sell: 65000, member: 58000, unit: "m²", product: "Stiker Vinyl Meteran", populer: 1 },
    { id: "demo-brg-albatros", nama: "Albatros Indoor", deskripsi: "Bahan poster & roll-up halus", kategori_id: "demo-cat-outdoor", subkategori_id: "demo-sub-albatros", satuan_dasar: "m²", spesifikasi: "Albatros 180 micron", level_stok_minimum: 20, lacak_inventori_status: 1, butuh_dimensi_status: 1, roll_inventory_status: 1, muncul_di_pos_status: 1, cost: 22000, sell: 55000, member: 50000, unit: "m²", product: "Poster Albatros", populer: 1 },
    { id: "demo-brg-artpaper", nama: "Art Paper 150 gsm A3+", deskripsi: "Kertas brosur/flyer glossy", kategori_id: "demo-cat-kertas", subkategori_id: "demo-sub-artpaper", satuan_dasar: "lembar", spesifikasi: "32.5 x 48.5 cm", level_stok_minimum: 200, lacak_inventori_status: 1, butuh_dimensi_status: 0, roll_inventory_status: 0, muncul_di_pos_status: 1, cost: 1800, sell: 4500, member: 4000, unit: "lembar", product: "Cetak Brosur A3+", populer: 1 },
    { id: "demo-brg-kartunama", nama: "Kartu Nama Art Carton 260", deskripsi: "Paket 1 box isi 100 lembar", kategori_id: "demo-cat-kertas", subkategori_id: "demo-sub-artpaper", satuan_dasar: "box", spesifikasi: "260 gsm 1 sisi", level_stok_minimum: 15, lacak_inventori_status: 1, butuh_dimensi_status: 0, roll_inventory_status: 0, muncul_di_pos_status: 1, cost: 14000, sell: 35000, member: 30000, unit: "box", product: "Kartu Nama (100 lbr)", populer: 1 },
    { id: "demo-brg-standrollup", nama: "Rangka Roll-Up 60x160 cm", deskripsi: "Stand aluminium + tas", kategori_id: "demo-cat-display", subkategori_id: "demo-sub-rollup", satuan_dasar: "pcs", spesifikasi: "Aluminium 60x160", level_stok_minimum: 5, lacak_inventori_status: 1, butuh_dimensi_status: 0, roll_inventory_status: 0, muncul_di_pos_status: 1, cost: 115000, sell: 185000, member: 170000, unit: "pcs", product: "Stand Roll-Up 60x160", populer: 0 },
    { id: "demo-brg-xbanner", nama: "Rangka X-Banner 60x160 cm", deskripsi: "Stand fiber ringan + sarung", kategori_id: "demo-cat-display", subkategori_id: "demo-sub-rollup", satuan_dasar: "pcs", spesifikasi: "Fiber 60x160", level_stok_minimum: 10, lacak_inventori_status: 1, butuh_dimensi_status: 0, roll_inventory_status: 0, muncul_di_pos_status: 1, cost: 28000, sell: 55000, member: 48000, unit: "pcs", product: "X-Banner 60x160", populer: 1 },
    { id: "demo-brg-tinta", nama: "Tinta Ecosolvent CMYK 1L", deskripsi: "Tinta produksi mesin outdoor", kategori_id: "demo-cat-jasa", subkategori_id: "demo-sub-fin", satuan_dasar: "pcs", spesifikasi: "Botol 1 liter", level_stok_minimum: 4, lacak_inventori_status: 1, butuh_dimensi_status: 0, roll_inventory_status: 0, muncul_di_pos_status: 0, cost: 165000, sell: 0, member: 0, unit: "pcs", product: "Tinta 1L", populer: 0 },
    { id: "demo-brg-paketrollup", nama: "Paket Roll-Up 60x160 Komplit", deskripsi: "Barang rakitan: stand + cetak albatros 0.6x1.6 m", kategori_id: "demo-cat-display", subkategori_id: "demo-sub-rollup", satuan_dasar: "set", spesifikasi: "Stand + Cetak Albatros", level_stok_minimum: 0, lacak_inventori_status: 0, butuh_dimensi_status: 0, roll_inventory_status: 0, muncul_di_pos_status: 1, cost: 136120, sell: 265000, member: 245000, unit: "set", product: "Paket Roll-Up 60x160", populer: 1 },
    { id: "demo-brg-desain", nama: "Jasa Desain Grafis", deskripsi: "Layanan desain layout siap cetak", kategori_id: "demo-cat-jasa", subkategori_id: "demo-sub-fin", satuan_dasar: "jam", spesifikasi: "Revisi maks 2x", level_stok_minimum: 0, lacak_inventori_status: 0, butuh_dimensi_status: 0, roll_inventory_status: 0, muncul_di_pos_status: 1, cost: 0, sell: 75000, member: 65000, unit: "jam", product: "Jasa Desain", populer: 0 },
    { id: "demo-brg-maklon", nama: "Maklon / Subkontrak (Placeholder)", deskripsi: "Item penampung pesanan subkontrak vendor", kategori_id: "demo-cat-maklon", subkategori_id: null, satuan_dasar: "pcs", spesifikasi: "Non-stok", level_stok_minimum: 0, lacak_inventori_status: 0, butuh_dimensi_status: 0, roll_inventory_status: 0, muncul_di_pos_status: 0, cost: 0, sell: 0, member: 0, unit: "pcs", product: "Maklon", populer: 0 },
  ];

  const harga_barang_satuan = barangDefs.map((b, i) => ({
    id: `demo-hbs-${i + 1}`,
    barang_id: b.id,
    nama_satuan: b.unit,
    nama_produk_jual: b.product,
    faktor_konversi: 1,
    harga_beli: b.cost,
    harga_jual: b.sell,
    harga_member: b.member,
    default_status: 1,
    populer_status: b.populer,
    urutan_tampilan: 1,
    dibuat_pada: NOW,
    diperbarui_pada: NOW,
  }));

  const barang_komponen = [
    { id: "demo-bom-1", parent_barang_id: "demo-brg-paketrollup", komponen_id: "demo-brg-standrollup", qty: 1, jumlah_roll: 1, panjang: null, lebar: null, satuan: "pcs", catatan: "Rangka utama", unit_price_id: "demo-hbs-10", dibuat_oleh: "demo-usr-admin", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-bom-2", parent_barang_id: "demo-brg-paketrollup", komponen_id: "demo-brg-albatros", qty: 0.96, jumlah_roll: 1, panjang: 1.6, lebar: 0.6, satuan: "m²", catatan: "Visual 0.6m x 1.6m", unit_price_id: "demo-hbs-10", dibuat_oleh: "demo-usr-admin", dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  const katalog_maklon = [
    { id: "demo-mkl-1", nama_produk: "Neon Box Akrilik 100x50 cm", nama_satuan: "pcs", harga_jual_default: 1850000, biaya_subkontrak_default: 1250000, vendor_subkontrak_id_default: "demo-ven-4", metode_bayar_vendor_default: "NET30", kategori: "Signage", kategori_id: "demo-cat-maklon", butuh_dimensi_status: 0, catatan_internal: "Estimasi pengerjaan 5-7 hari kerja", is_aktif: 1, populer_status: 1, urutan: 1, dibuat_oleh: "demo-usr-admin", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-mkl-2", nama_produk: "Huruf Timbul Stainless", nama_satuan: "cm", harga_jual_default: 18000, biaya_subkontrak_default: 11500, vendor_subkontrak_id_default: "demo-ven-4", metode_bayar_vendor_default: "NET30", kategori: "Signage", kategori_id: "demo-cat-maklon", butuh_dimensi_status: 0, catatan_internal: "Harga per cm tinggi huruf", is_aktif: 1, populer_status: 1, urutan: 2, dibuat_oleh: "demo-usr-admin", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-mkl-3", nama_produk: "Totem Akrilik LED 40x150 cm", nama_satuan: "pcs", harga_jual_default: 2600000, biaya_subkontrak_default: 1750000, vendor_subkontrak_id_default: "demo-ven-4", metode_bayar_vendor_default: "CASH", kategori: "Signage", kategori_id: "demo-cat-maklon", butuh_dimensi_status: 0, catatan_internal: "Sudah termasuk adaptor 12V", is_aktif: 1, populer_status: 0, urutan: 3, dibuat_oleh: "demo-usr-admin", dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  const barang_roll_variants = [
    { id: "demo-rv-f280-22", barang_id: "demo-brg-flexi280", lebar_m: 2.2, panjang_tersedia_m: 85, average_cost_per_m2: 11000, aktif_status: 1, catatan: "Roll standar 2.2m", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-rv-f280-32", barang_id: "demo-brg-flexi280", lebar_m: 3.2, panjang_tersedia_m: 62, average_cost_per_m2: 11200, aktif_status: 1, catatan: "Roll lebar baliho 3.2m", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-rv-f340-22", barang_id: "demo-brg-flexi340", lebar_m: 2.2, panjang_tersedia_m: 58, average_cost_per_m2: 17500, aktif_status: 1, catatan: "Flexi Korea 2.2m", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-rv-vin-107", barang_id: "demo-brg-vinyl", lebar_m: 1.07, panjang_tersedia_m: 68, average_cost_per_m2: 28000, aktif_status: 1, catatan: "Vinyl lebar 1.07m", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-rv-vin-152", barang_id: "demo-brg-vinyl", lebar_m: 1.52, panjang_tersedia_m: 44, average_cost_per_m2: 28500, aktif_status: 1, catatan: "Vinyl lebar 1.52m", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-rv-alb-107", barang_id: "demo-brg-albatros", lebar_m: 1.07, panjang_tersedia_m: 52, average_cost_per_m2: 22000, aktif_status: 1, catatan: "Albatros roll 1.07m", dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  // Pelacakan stok & AVCO otomatis dari ledger `inventory_movements`
  const stockState = new Map();
  for (const b of barangDefs) stockState.set(b.id, { qty: 0, avg: b.cost });
  const inventory_movements = [];
  function pushMovement({
    id, barang_id, tanggal, movement_type, qty_delta, unit_cost,
    source_type, source_id, source_line_id = null, reversal_of_id = null,
    catatan = "", roll_variant_id = null, roll_width_m = null, linear_delta_m = null,
  }) {
    const st = stockState.get(barang_id);
    const qty_before = Number(st.qty.toFixed(4));
    const avg_before = roundMoney(st.avg);
    const delta = Number(qty_delta);
    const qty_after = Number((qty_before + delta).toFixed(4));
    let avg_after = avg_before;
    if (delta > 0 && unit_cost > 0 && qty_after > 0) {
      const totalVal = Math.max(0, qty_before * avg_before) + delta * unit_cost;
      avg_after = roundMoney(totalVal / Math.max(qty_after, 0.0001));
    }
    const costUsed = unit_cost ?? avg_before;
    st.qty = qty_after;
    st.avg = avg_after;
    inventory_movements.push({
      id, barang_id, tanggal, movement_type, qty_delta: delta, unit_cost: costUsed,
      value_delta: roundMoney(delta * costUsed), qty_before, qty_after,
      avg_cost_before: avg_before, avg_cost_after: avg_after,
      source_type, source_id, source_line_id, reversal_of_id, catatan,
      dibuat_oleh: "demo-usr-admin", roll_variant_id, roll_width_m, linear_delta_m,
      dibuat_pada: `${tanggal}T09:00:00.000Z`, diperbarui_pada: `${tanggal}T09:00:00.000Z`,
    });
  }

  // Ledger buku kas & metrik berjalan — semua dikumpulkan lalu diurutkan kronologis agar saldo akurat!
  const kasEvents = [];
  function queueKas(ev) {
    kasEvents.push(ev);
  }

  // Modal awal (sumber non-POS)
  queueKas({
    id: "demo-kas-modal",
    tanggal: "2026-09-01",
    periode_id: "demo-per-202609",
    kategori_transaksi: "MODAL",
    debit: 45000000,
    kredit: 0,
    keperluan: "Setoran modal awal usaha simulasi [REF:demo-modal-01]",
    catatan: "Saldo pembukaan periode September 2026",
    reference_type: "MANUAL",
    reference_id: "demo-modal-01",
  });

  // Pembelian & PO
  const purchase_orders = [
    { id: "demo-po-1", nomor_po: "DEMO-PO-202609-001", vendor_id: "demo-ven-1", tanggal: "2026-09-02", expected_date: "2026-09-04", status: "RECEIVED", total_jumlah: 9102000, kena_ppn: 1, ppn_persen: 11, ppn_metode: "EKSKLUSIF", dpp_total: 8200000, ppn_total: 902000, catatan: "Restok awal roll flexi & vinyl", dibuat_oleh: "demo-usr-admin", dibuat_pada: "2026-09-02T09:00:00.000Z", diperbarui_pada: "2026-09-04T15:00:00.000Z" },
    { id: "demo-po-2", nomor_po: "DEMO-PO-202610-002", vendor_id: "demo-ven-2", tanggal: "2026-10-03", expected_date: "2026-10-06", status: "RECEIVED", total_jumlah: 4329000, kena_ppn: 1, ppn_persen: 11, ppn_metode: "EKSKLUSIF", dpp_total: 3900000, ppn_total: 429000, catatan: "Restok kertas brosur & kartu nama", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-10-03T09:00:00.000Z", diperbarui_pada: "2026-10-05T14:00:00.000Z" },
    { id: "demo-po-3", nomor_po: "DEMO-PO-202611-003", vendor_id: "demo-ven-1", tanggal: "2026-11-02", expected_date: "2026-11-06", status: "PARTIAL_RECEIVED", total_jumlah: 5550000, kena_ppn: 1, ppn_persen: 11, ppn_metode: "EKSKLUSIF", dpp_total: 5000000, ppn_total: 550000, catatan: "Pengiriman tahap 1 sudah diterima", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-11-02T09:00:00.000Z", diperbarui_pada: "2026-11-05T15:00:00.000Z" },
    { id: "demo-po-4", nomor_po: "DEMO-PO-202612-004", vendor_id: "demo-ven-2", tanggal: "2026-12-20", expected_date: "2026-12-30", status: "SENT", total_jumlah: 2442000, kena_ppn: 1, ppn_persen: 11, ppn_metode: "EKSKLUSIF", dpp_total: 2200000, ppn_total: 242000, catatan: "Pesanan kertas persiapan awal tahun", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-12-20T09:00:00.000Z", diperbarui_pada: "2026-12-20T09:00:00.000Z" },
    { id: "demo-po-5", nomor_po: "DEMO-PO-202612-005", vendor_id: "demo-ven-3", tanggal: "2026-12-26", expected_date: "2027-01-04", status: "DRAFT", total_jumlah: 1430000, kena_ppn: 0, ppn_persen: 0, ppn_metode: "EKSKLUSIF", dpp_total: 1430000, ppn_total: 0, catatan: "Draf restok stand display", dibuat_oleh: "demo-usr-admin", dibuat_pada: "2026-12-26T09:00:00.000Z", diperbarui_pada: "2026-12-26T09:00:00.000Z" },
  ];

  const purchase_order_items = [
    { id: "demo-poi-1", purchase_order_id: "demo-po-1", barang_id: "demo-brg-flexi280", harga_satuan_id: "demo-hbs-1", jumlah: 500, qty_received: 500, nama_satuan: "m²", faktor_konversi: 1, harga_satuan: 11000, subtotal: 5500000, panjang: 50, lebar: 2.2, jumlah_roll: 4, dpp_satuan: 11000, ppn_satuan: 1210, dpp_total: 5500000, ppn_total: 605000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-poi-2", purchase_order_id: "demo-po-1", barang_id: "demo-brg-flexi340", harga_satuan_id: "demo-hbs-2", jumlah: 154, qty_received: 154, nama_satuan: "m²", faktor_konversi: 1, harga_satuan: 17532, subtotal: 2700000, panjang: 35, lebar: 2.2, jumlah_roll: 2, dpp_satuan: 17532, ppn_satuan: 1929, dpp_total: 2700000, ppn_total: 297000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-poi-3", purchase_order_id: "demo-po-2", barang_id: "demo-brg-artpaper", harga_satuan_id: "demo-hbs-5", jumlah: 1500, qty_received: 1500, nama_satuan: "lembar", faktor_konversi: 1, harga_satuan: 1800, subtotal: 2700000, dpp_satuan: 1800, ppn_satuan: 198, dpp_total: 2700000, ppn_total: 297000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-poi-4", purchase_order_id: "demo-po-2", barang_id: "demo-brg-kartunama", harga_satuan_id: "demo-hbs-6", jumlah: 85, qty_received: 85, nama_satuan: "box", faktor_konversi: 1, harga_satuan: 14118, subtotal: 1200000, dpp_satuan: 14118, ppn_satuan: 1553, dpp_total: 1200000, ppn_total: 132000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-poi-5", purchase_order_id: "demo-po-3", barang_id: "demo-brg-vinyl", harga_satuan_id: "demo-hbs-3", jumlah: 180, qty_received: 100, nama_satuan: "m²", faktor_konversi: 1, harga_satuan: 27778, subtotal: 5000000, panjang: 42, lebar: 1.07, jumlah_roll: 2, dpp_satuan: 27778, ppn_satuan: 3056, dpp_total: 5000000, ppn_total: 550000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-poi-6", purchase_order_id: "demo-po-4", barang_id: "demo-brg-artpaper", harga_satuan_id: "demo-hbs-5", jumlah: 1000, qty_received: 0, nama_satuan: "lembar", faktor_konversi: 1, harga_satuan: 1800, subtotal: 1800000, dpp_satuan: 1800, ppn_satuan: 198, dpp_total: 1800000, ppn_total: 198000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-poi-7", purchase_order_id: "demo-po-4", barang_id: "demo-brg-kartunama", harga_satuan_id: "demo-hbs-6", jumlah: 28, qty_received: 0, nama_satuan: "box", faktor_konversi: 1, harga_satuan: 14286, subtotal: 400000, dpp_satuan: 14286, ppn_satuan: 1571, dpp_total: 400000, ppn_total: 44000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-poi-8", purchase_order_id: "demo-po-5", barang_id: "demo-brg-standrollup", harga_satuan_id: "demo-hbs-7", jumlah: 10, qty_received: 0, nama_satuan: "pcs", faktor_konversi: 1, harga_satuan: 115000, subtotal: 1150000, dpp_satuan: 115000, ppn_satuan: 0, dpp_total: 1150000, ppn_total: 0, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-poi-9", purchase_order_id: "demo-po-5", barang_id: "demo-brg-xbanner", harga_satuan_id: "demo-hbs-8", jumlah: 10, qty_received: 0, nama_satuan: "pcs", faktor_konversi: 1, harga_satuan: 28000, subtotal: 280000, dpp_satuan: 28000, ppn_satuan: 0, dpp_total: 280000, ppn_total: 0, dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  const pembelian = [];
  const item_pembelian = [];
  const hutang_pembelian = [];
  const pelunasan_hutang = [];

  function addPurchase({
    id, nomor, vendor_id, tanggal, periode_id, metode, paid = 0,
    paid_date = null, kena_ppn = 1, po_id = null, tipe_pembelian = "BARANG",
    penjualan_id_sumber = null, status_transaksi = "POSTED", void_reason = null,
    catatan = "", lines,
  }) {
    const dppSum = lines.reduce((s, l) => s + roundMoney(l.qty * l.price), 0);
    const ppnObj = kena_ppn
      ? calcPpnEksklusif(dppSum, 11)
      : { dpp: dppSum, ppn: 0, total: dppSum };
    const resolvedPaid = paid === "FULL" ? ppnObj.total : roundMoney(paid);
    const status_pembayaran =
      resolvedPaid >= ppnObj.total ? "LUNAS" : resolvedPaid > 0 ? "SEBAGIAN" : "HUTANG";

    pembelian.push({
      id, nomor_pembelian: nomor, nomor_faktur: `FKV-${nomor}`,
      vendor_id, tanggal, periode_id, total_jumlah: ppnObj.total,
      jumlah_dibayar: resolvedPaid, metode_pembayaran: metode,
      status_pembayaran, tipe_pembelian, penjualan_id_sumber,
      status_transaksi,
      voided_at: status_transaksi === "VOIDED" ? `${tanggal}T16:00:00.000Z` : null,
      voided_by: status_transaksi === "VOIDED" ? "demo-usr-admin" : null,
      void_reason, kena_ppn, ppn_persen: kena_ppn ? 11 : 0, ppn_metode: "EKSKLUSIF",
      dpp_total: ppnObj.dpp, ppn_total: ppnObj.ppn, dapat_dikreditkan: kena_ppn ? 1 : 0,
      nomor_faktur_pajak_vendor: kena_ppn ? `010.000-26.${nomor.slice(-8).padStart(8, "0")}` : null,
      tanggal_faktur_pajak: kena_ppn ? tanggal : null,
      purchase_order_id: po_id, catatan,
      dibuat_oleh: "demo-usr-admin", diterima_oleh: "demo-usr-operator",
      dibuat_pada: `${tanggal}T08:30:00.000Z`, diperbarui_pada: `${tanggal}T08:30:00.000Z`,
    });

    lines.forEach((l, idx) => {
      const lineId = `${id}-it-${idx + 1}`;
      const sub = roundMoney(l.qty * l.price);
      const lPpn = kena_ppn ? roundMoney((sub * 11) / 100) : 0;
      item_pembelian.push({
        id: lineId, pembelian_id: id, barang_id: l.barang_id, harga_satuan_id: l.harga_satuan_id,
        jumlah: l.qty, nama_satuan: l.unit, faktor_konversi: 1, harga_satuan: l.price,
        subtotal: sub, panjang: l.panjang ?? null, lebar: l.lebar ?? null,
        ...(l.jumlah_roll != null ? { jumlah_roll: l.jumlah_roll } : {}),
        dpp_satuan: l.price,
        ppn_satuan: kena_ppn ? roundMoney((l.price * 11) / 100) : 0,
        dpp_total: sub, ppn_total: lPpn, purchase_order_item_id: l.poi_id ?? null,
        dibuat_pada: `${tanggal}T08:30:00.000Z`,
      });
      if (status_transaksi !== "VOIDED" && tipe_pembelian === "BARANG") {
        pushMovement({
          id: `demo-mov-${lineId}`, barang_id: l.barang_id, tanggal,
          movement_type: "PURCHASE_RECEIPT", qty_delta: l.qty, unit_cost: l.price,
          source_type: "PURCHASE", source_id: id, source_line_id: lineId,
          catatan: `Penerimaan ${nomor}`, roll_variant_id: l.rv_id ?? null,
          roll_width_m: l.lebar ?? null, linear_delta_m: l.linear_m ?? null,
        });
      }
    });

    if (status_transaksi !== "VOIDED") {
      if (metode === "CASH" && resolvedPaid > 0) {
        queueKas({
          id: `demo-kas-${id}`,
          tanggal,
          periode_id,
          kategori_transaksi: "HPP",
          debit: 0,
          kredit: resolvedPaid,
          keperluan:
            tipe_pembelian === "MAKLON"
              ? `Pembelian maklon ${nomor} [REF:${id}]`
              : `Pembelian bahan ${nomor} [REF:${id}]`,
          reference_type: tipe_pembelian === "MAKLON" ? "PURCHASE_MAKLON" : "PURCHASE",
          reference_id: id,
        });
      } else if (metode === "NET30") {
        const sisa = Math.max(0, ppnObj.total - resolvedPaid);
        hutang_pembelian.push({
          id: `demo-htg-${id}`, id_pembelian: id, jumlah_hutang: ppnObj.total,
          jumlah_terbayar: resolvedPaid, sisa_hutang: sisa,
          jatuh_tempo: "2027-01-18", status: sisa === 0 ? "LUNAS" : "AKTIF",
          catatan: `Hutang ${nomor}`,
          dibuat_pada: `${tanggal}T08:30:00.000Z`, diperbarui_pada: `${tanggal}T08:30:00.000Z`,
        });
        if (resolvedPaid > 0) {
          const payDate = paid_date || tanggal;
          pelunasan_hutang.push({
            id: `demo-phtg-${id}`, id_hutang: `demo-htg-${id}`,
            tanggal_bayar: payDate, jumlah_bayar: resolvedPaid,
            metode_pembayaran: "TRANSFER", referensi: `TRF-${nomor}`,
            catatan: sisa === 0 ? `Pelunasan penuh ${nomor}` : `Cicilan hutang ${nomor}`,
            dibuat_oleh: "demo-usr-admin", dibuat_pada: `${payDate}T11:00:00.000Z`,
          });
          queueKas({
            id: `demo-kas-phtg-${id}`,
            tanggal: payDate,
            periode_id: `demo-per-${payDate.slice(0, 7).replace("-", "")}`,
            kategori_transaksi: "HPP",
            debit: 0,
            kredit: resolvedPaid,
            keperluan: `Pembayaran hutang ${nomor} [REF:${id}]`,
            reference_type: "DEBT_PAYMENT",
            reference_id: id,
          });
        }
      }
    }
  }

  // Stok awal September + restok Oktober/November/Desember
  addPurchase({
    id: "demo-pb-1", nomor: "DEMO-PB-202609-001", vendor_id: "demo-ven-1",
    tanggal: "2026-09-02", periode_id: "demo-per-202609", metode: "NET30",
    paid: "FULL", paid_date: "2026-09-18", po_id: "demo-po-1",
    catatan: "Penerimaan PO awal Flexi 280 & 340",
    lines: [
      { barang_id: "demo-brg-flexi280", harga_satuan_id: "demo-hbs-1", qty: 500, unit: "m²", price: 11000, panjang: 50, lebar: 2.2, jumlah_roll: 4, rv_id: "demo-rv-f280-22", linear_m: 227, poi_id: "demo-poi-1" },
      { barang_id: "demo-brg-flexi340", harga_satuan_id: "demo-hbs-2", qty: 154, unit: "m²", price: 17532, panjang: 35, lebar: 2.2, jumlah_roll: 2, rv_id: "demo-rv-f340-22", linear_m: 70, poi_id: "demo-poi-2" },
    ],
  });
  addPurchase({
    id: "demo-pb-2", nomor: "DEMO-PB-202609-002", vendor_id: "demo-ven-1",
    tanggal: "2026-09-03", periode_id: "demo-per-202609", metode: "CASH", paid: "FULL",
    catatan: "Stok awal Vinyl & Albatros",
    lines: [
      { barang_id: "demo-brg-vinyl", harga_satuan_id: "demo-hbs-3", qty: 120, unit: "m²", price: 28000, panjang: 42, lebar: 1.07, jumlah_roll: 2, rv_id: "demo-rv-vin-107", linear_m: 112 },
      { barang_id: "demo-brg-albatros", harga_satuan_id: "demo-hbs-4", qty: 100, unit: "m²", price: 22800, panjang: 46, lebar: 1.07, jumlah_roll: 2, rv_id: "demo-rv-alb-107", linear_m: 93 },
    ],
  });
  addPurchase({
    id: "demo-pb-3", nomor: "DEMO-PB-202609-003", vendor_id: "demo-ven-2",
    tanggal: "2026-09-04", periode_id: "demo-per-202609", metode: "CASH", paid: "FULL", kena_ppn: 0,
    catatan: "Stok awal kertas & kartu nama",
    lines: [
      { barang_id: "demo-brg-artpaper", harga_satuan_id: "demo-hbs-5", qty: 1200, unit: "lembar", price: 1800 },
      { barang_id: "demo-brg-kartunama", harga_satuan_id: "demo-hbs-6", qty: 80, unit: "box", price: 14500 },
    ],
  });
  addPurchase({
    id: "demo-pb-4", nomor: "DEMO-PB-202609-004", vendor_id: "demo-ven-3",
    tanggal: "2026-09-05", periode_id: "demo-per-202609", metode: "CASH", paid: "FULL", kena_ppn: 0,
    catatan: "Stok awal display Roll-Up & X-Banner",
    lines: [
      { barang_id: "demo-brg-standrollup", harga_satuan_id: "demo-hbs-7", qty: 24, unit: "pcs", price: 115000 },
      { barang_id: "demo-brg-xbanner", harga_satuan_id: "demo-hbs-8", qty: 43, unit: "pcs", price: 27907 },
    ],
  });
  addPurchase({
    id: "demo-pb-5", nomor: "DEMO-PB-202609-005", vendor_id: "demo-ven-5",
    tanggal: "2026-09-10", periode_id: "demo-per-202609", metode: "CASH", paid: "FULL", kena_ppn: 0,
    catatan: "Tinta produksi CMYK 2 set",
    lines: [
      { barang_id: "demo-brg-tinta", harga_satuan_id: "demo-hbs-9", qty: 8, unit: "pcs", price: 165000 },
    ],
  });
  addPurchase({
    id: "demo-pb-6", nomor: "DEMO-PB-202610-006", vendor_id: "demo-ven-2",
    tanggal: "2026-10-05", periode_id: "demo-per-202610", metode: "CASH", paid: "FULL", po_id: "demo-po-2",
    catatan: "Penerimaan PO kertas Oktober",
    lines: [
      { barang_id: "demo-brg-artpaper", harga_satuan_id: "demo-hbs-5", qty: 1500, unit: "lembar", price: 1800, poi_id: "demo-poi-3" },
      { barang_id: "demo-brg-kartunama", harga_satuan_id: "demo-hbs-6", qty: 85, unit: "box", price: 14118, poi_id: "demo-poi-4" },
    ],
  });
  addPurchase({
    id: "demo-pb-7", nomor: "DEMO-PB-202611-007", vendor_id: "demo-ven-1",
    tanggal: "2026-11-05", periode_id: "demo-per-202611", metode: "NET30",
    paid: "FULL", paid_date: "2026-11-25", po_id: "demo-po-3",
    catatan: "Pengiriman tahap 1 PO Vinyl November",
    lines: [
      { barang_id: "demo-brg-vinyl", harga_satuan_id: "demo-hbs-3", qty: 100, unit: "m²", price: 28000, panjang: 46, lebar: 1.52, jumlah_roll: 2, rv_id: "demo-rv-vin-152", linear_m: 66, poi_id: "demo-poi-5" },
    ],
  });
  addPurchase({
    id: "demo-pb-8", nomor: "DEMO-PB-202611-008", vendor_id: "demo-ven-3",
    tanggal: "2026-11-08", periode_id: "demo-per-202611", metode: "CASH", paid: "FULL", kena_ppn: 0,
    catatan: "Restok display November",
    lines: [
      { barang_id: "demo-brg-standrollup", harga_satuan_id: "demo-hbs-7", qty: 16, unit: "pcs", price: 115000 },
      { barang_id: "demo-brg-xbanner", harga_satuan_id: "demo-hbs-8", qty: 26, unit: "pcs", price: 28462 },
    ],
  });
  addPurchase({
    id: "demo-pb-9", nomor: "DEMO-PB-202612-009", vendor_id: "demo-ven-1",
    tanggal: "2026-12-04", periode_id: "demo-per-202612", metode: "NET30",
    paid: 1500000, paid_date: "2026-12-15",
    catatan: "Restok Flexi akhir tahun — dibayar sebagian",
    lines: [
      { barang_id: "demo-brg-flexi280", harga_satuan_id: "demo-hbs-1", qty: 220, unit: "m²", price: 11200, panjang: 68.75, lebar: 3.2, jumlah_roll: 1, rv_id: "demo-rv-f280-32", linear_m: 68.75 },
      { barang_id: "demo-brg-flexi340", harga_satuan_id: "demo-hbs-2", qty: 110, unit: "m²", price: 17600, panjang: 50, lebar: 2.2, jumlah_roll: 1, rv_id: "demo-rv-f340-22", linear_m: 50 },
    ],
  });
  addPurchase({
    id: "demo-pb-10", nomor: "DEMO-PB-202612-010", vendor_id: "demo-ven-5",
    tanggal: "2026-12-12", periode_id: "demo-per-202612", metode: "NET30",
    paid: 0, kena_ppn: 0,
    catatan: "Pembelian tinta Desember — hutang aktif",
    lines: [
      { barang_id: "demo-brg-tinta", harga_satuan_id: "demo-hbs-9", qty: 6, unit: "pcs", price: 165000 },
    ],
  });
  // Pembelian VOIDED
  addPurchase({
    id: "demo-pb-void", nomor: "DEMO-PB-202611-099", vendor_id: "demo-ven-3",
    tanggal: "2026-11-18", periode_id: "demo-per-202611", metode: "CASH",
    paid: 0, kena_ppn: 0, status_transaksi: "VOIDED",
    void_reason: "Salah input vendor pada nota duplikat (simulasi)",
    catatan: "Contoh pembatalan pembelian",
    lines: [{ barang_id: "demo-brg-standrollup", harga_satuan_id: "demo-hbs-7", qty: 3, unit: "pcs", price: 115000 }],
  });

  // Penjualan, Piutang, Pelunasan, SPK, Surat Jalan
  const penjualan = [];
  const item_penjualan = [];
  const biaya_tambahan_penjualan = [];
  const piutang_penjualan = [];
  const pelunasan_piutang = [];
  const order_produksi = [];
  const item_produksi = [];
  const item_finishing = [];
  const production_material_consumptions = [];
  const surat_jalan = [];
  const item_surat_jalan = [];

  const c = Object.fromEntries(pelanggan.map((p) => [p.id, p]));
  const custOrder = [
    "demo-cust-umum", "demo-cust-1", "demo-cust-2", "demo-cust-3", "demo-cust-4",
    "demo-cust-5", "demo-cust-6", "demo-cust-7", "demo-cust-8", "demo-cust-9",
    "demo-cust-10", "demo-cust-11", "demo-cust-12",
  ];
  let spkCounter = 1;
  let sjCounter = 1;
  let nsfpCounter = 1;
  const nsfp_pool = [];

  function addSale({
    id, nomor, tanggal, periode_id, cust, metode, paid = null, paid_date = null,
    kena_ppn = 0, use_nsfp = false, status_transaksi = "POSTED", void_reason = null,
    spk = null, sj = null, extra = 0, extra_label = "Ongkos Kirim / Packing",
    catatan = "", lines,
  }) {
    let nsfp_seri = null;
    if (use_nsfp && status_transaksi !== "VOIDED") {
      nsfp_seri = String(nsfpCounter).padStart(8, "0");
      nsfp_pool.push({
        id: `demo-nsfp-${nsfpCounter}`, tahun: "2026", kode_transaksi: "01",
        nomor_seri: nsfp_seri, status: "TERPAKAI", penjualan_id: id,
        catatan: `Terpakai pada ${nomor}`, dibuat_pada: NOW, diperbarui_pada: NOW,
      });
      nsfpCounter += 1;
    }

    const subtotalLines = lines.reduce((s, l) => s + roundMoney(l.qty * l.price), 0);
    const dppBase = subtotalLines + roundMoney(extra);
    const ppnObj = kena_ppn
      ? calcPpnEksklusif(dppBase, 11)
      : { dpp: dppBase, ppn: 0, total: dppBase };
    const actualPaid = paid === null ? ppnObj.total : roundMoney(paid);
    const kembalian = Math.max(0, actualPaid - ppnObj.total);

    penjualan.push({
      id, nomor_faktur: nomor, pelanggan_id: cust.id, pelanggan_nama_snapshot: cust.nama,
      pelanggan_kota: "Bandung", total_jumlah: ppnObj.total,
      biaya_tambahan_total: roundMoney(extra), jumlah_dibayar: Math.min(actualPaid, ppnObj.total),
      jumlah_kembalian: kembalian, metode_pembayaran: metode, kasir_id: "demo-usr-kasir",
      catatan, status_transaksi,
      voided_at: status_transaksi === "VOIDED" ? `${tanggal}T15:30:00.000Z` : null,
      voided_by: status_transaksi === "VOIDED" ? "demo-usr-manager" : null,
      void_reason, kena_ppn, ppn_persen: kena_ppn ? 11 : 0, ppn_metode: "EKSKLUSIF",
      dpp_total: ppnObj.dpp, ppn_total: ppnObj.ppn,
      nsfp_kode_transaksi: nsfp_seri ? "01" : null,
      nsfp_tahun: nsfp_seri ? "2026" : null,
      nsfp_nomor_seri: nsfp_seri,
      tanggal_faktur_pajak: nsfp_seri ? tanggal : null,
      pelanggan_npwp_snapshot: cust.npwp || null,
      pelanggan_alamat_npwp_snapshot: cust.alamat_npwp || null,
      pelanggan_nama_npwp_snapshot: cust.nama_di_npwp || null,
      periode_id, dibuat_pada: `${tanggal}T10:30:00.000Z`, diperbarui_pada: `${tanggal}T10:30:00.000Z`,
    });

    if (extra > 0) {
      biaya_tambahan_penjualan.push({
        id: `demo-bt-${id}`, penjualan_id: id, label: extra_label,
        nominal: roundMoney(extra), modal: roundMoney(extra * 0.4), urutan: 1,
        dibuat_pada: `${tanggal}T10:30:00.000Z`,
      });
    }

    lines.forEach((l, idx) => {
      const lineId = `${id}-it-${idx + 1}`;
      const sub = roundMoney(l.qty * l.price);
      const st = stockState.get(l.barang_id);
      const hppUnit = l.hpp_unit ?? (st ? roundMoney(st.avg) : 0);
      const hppTot = roundMoney(l.qty * hppUnit);
      const gp = sub - hppTot;
      item_penjualan.push({
        id: lineId, penjualan_id: id, barang_id: l.barang_id, harga_satuan_id: l.harga_satuan_id,
        nama_produk_jual: l.product, jumlah: l.qty, nama_satuan: l.unit, faktor_konversi: 1,
        harga_satuan: l.price, subtotal: sub, hpp_satuan: hppUnit, hpp_total: hppTot,
        gross_profit: gp, gross_margin: sub > 0 ? Number(((gp / sub) * 100).toFixed(2)) : 0,
        panjang: l.panjang ?? null, lebar: l.lebar ?? null,
        ...(l.jumlah_roll != null ? { jumlah_roll: l.jumlah_roll } : {}),
        ukuran_display: l.panjang && l.lebar ? `${l.lebar} × ${l.panjang} m` : null,
        tipe_item: l.tipe_item || "BARANG",
        vendor_subkontrak_id: l.vendor_subkontrak_id ?? null,
        biaya_subkontrak: l.biaya_subkontrak ?? null,
        metode_bayar_vendor: l.metode_bayar_vendor ?? null,
        pembelian_id_terkait: l.pembelian_id_terkait ?? null,
        katalog_maklon_id: l.katalog_maklon_id ?? null,
        dpp_satuan: l.price, ppn_satuan: kena_ppn ? roundMoney((l.price * 11) / 100) : 0,
        dpp_total: sub, ppn_total: kena_ppn ? roundMoney((sub * 11) / 100) : 0,
        catatan_item: l.catatan_item || null,
        dibuat_pada: `${tanggal}T10:30:00.000Z`,
      });
      if (status_transaksi !== "VOIDED" && l.track !== false) {
        pushMovement({
          id: `demo-mov-${lineId}`, barang_id: l.barang_id, tanggal,
          movement_type: "SALE_ISSUE", qty_delta: -l.qty, unit_cost: hppUnit,
          source_type: "SALE", source_id: id, source_line_id: lineId,
          catatan: `Penjualan ${nomor}`, roll_variant_id: l.rv_id ?? null,
          roll_width_m: l.lebar ?? null, linear_delta_m: l.linear_m ? -l.linear_m : null,
        });
      }
    });

    if (status_transaksi !== "VOIDED") {
      if (metode === "NET30" || metode === "DOWN_PAYMENT") {
        const sisa = Math.max(0, ppnObj.total - Math.min(actualPaid, ppnObj.total));
        const pStatus = sisa === 0 ? "LUNAS" : actualPaid > 0 ? "SEBAGIAN" : "AKTIF";
        piutang_penjualan.push({
          id: `demo-piu-${id}`, id_penjualan: id, jumlah_piutang: ppnObj.total,
          jumlah_terbayar: Math.min(actualPaid, ppnObj.total), sisa_piutang: sisa,
          jatuh_tempo: "2027-01-20", status: pStatus, catatan: `Piutang ${nomor}`,
          dibuat_pada: `${tanggal}T10:30:00.000Z`, diperbarui_pada: `${tanggal}T10:30:00.000Z`,
        });
        if (actualPaid > 0) {
          const payDate = paid_date || tanggal;
          pelunasan_piutang.push({
            id: `demo-ppiu-${id}`, id_piutang: `demo-piu-${id}`,
            tanggal_bayar: payDate, jumlah_bayar: Math.min(actualPaid, ppnObj.total),
            metode_pembayaran: "TRANSFER", referensi: `PAY-${nomor}`,
            catatan: pStatus === "LUNAS" ? "Pelunasan penuh" : "Pembayaran DP",
            dibuat_oleh: "demo-usr-kasir", dibuat_pada: `${payDate}T12:00:00.000Z`,
          });
          queueKas({
            id: `demo-kas-ppiu-${id}`,
            tanggal: payDate,
            periode_id: `demo-per-${payDate.slice(0, 7).replace("-", "")}`,
            kategori_transaksi: "PIUTANG",
            debit: Math.min(actualPaid, ppnObj.total),
            kredit: 0,
            keperluan: `Pembayaran piutang ${nomor} - ${cust.nama} [REF:${id}]`,
            reference_type: "RECEIVABLE_PAYMENT",
            reference_id: id,
          });
        }
      } else {
        queueKas({
          id: `demo-kas-${id}`,
          tanggal,
          periode_id,
          kategori_transaksi: "OMZET",
          debit: ppnObj.total,
          kredit: 0,
          keperluan: `Penjualan ${nomor} - ${cust.nama} [REF:${id}]`,
          reference_type: "SALE",
          reference_id: id,
        });
      }
    }

    if (spk) {
      const spkId = `demo-spk-${spkCounter}`;
      const spkNomor = `DEMO-SPK-${String(spkCounter).padStart(4, "0")}`;
      spkCounter += 1;
      order_produksi.push({
        id: spkId, penjualan_id: id, nomor_spk: spkNomor, pelanggan_nama: cust.nama,
        total_item: lines.length, status: spk.status, prioritas: spk.prioritas || "NORMAL",
        tanggal_deadline: spk.deadline, catatan: spk.catatan || null,
        dibuat_oleh: "demo-usr-kasir",
        dibuat_pada: `${tanggal}T11:00:00.000Z`, diperbarui_pada: `${tanggal}T14:00:00.000Z`,
        diselesaikan_pada:
          spk.status === "SELESAI" || spk.status === "SUDAH_DIAMBIL"
            ? `${tanggal}T16:30:00.000Z`
            : null,
      });
      lines.forEach((l, idx) => {
        const ipId = `${spkId}-it-${idx + 1}`;
        item_produksi.push({
          id: ipId, order_produksi_id: spkId, item_penjualan_id: `${id}-it-${idx + 1}`,
          barang_nama: l.product, jumlah: l.qty, nama_satuan: l.unit,
          panjang: l.panjang ?? null, lebar: l.lebar ?? null,
          keterangan_dimensi: l.panjang && l.lebar ? `${l.lebar}m × ${l.panjang}m` : null,
          status: spk.status, operator_id: "demo-usr-operator",
          dibuat_pada: `${tanggal}T11:00:00.000Z`, diperbarui_pada: `${tanggal}T14:00:00.000Z`,
        });
        if (spk.finishing) {
          item_finishing.push({
            id: `${ipId}-fin-1`, item_produksi_id: ipId, jenis_finishing: spk.finishing,
            keterangan: "Finishing standar simulasi",
            status: spk.status === "SELESAI" || spk.status === "SUDAH_DIAMBIL" ? "SELESAI" : "PROSES",
            operator_id: "demo-usr-operator",
            dibuat_pada: `${tanggal}T12:00:00.000Z`, diperbarui_pada: `${tanggal}T14:00:00.000Z`,
          });
        }
        if (l.rv_id && l.linear_m && spk.consume) {
          production_material_consumptions.push({
            id: `demo-pmc-${ipId}`, item_produksi_id: ipId, item_penjualan_id: `${id}-it-${idx + 1}`,
            barang_id: l.barang_id, roll_variant_id: l.rv_id,
            roll_width_m: l.lebar || 2.2, linear_used_m: l.linear_m,
            area_used_m2: Number(l.qty), billed_area_m2: Number(l.qty), waste_area_m2: 0.4,
            movement_id: `demo-mov-${id}-it-${idx + 1}`, operator_id: "demo-usr-operator",
            status: "POSTED", catatan: `Pemakaian roll ${spkNomor}`,
            dibuat_pada: `${tanggal}T13:00:00.000Z`, diperbarui_pada: `${tanggal}T13:00:00.000Z`,
          });
        }
      });
    }

    if (sj) {
      const sjId = `demo-sj-${sjCounter}`;
      const sjNomor = `DEMO-SJ-${tanggal.replace(/-/g, "")}-${String(sjCounter).padStart(3, "0")}`;
      sjCounter += 1;
      surat_jalan.push({
        id: sjId, nomor_sj: sjNomor, penjualan_id: id,
        pelanggan_nama: cust.nama, pelanggan_alamat: cust.alamat || "Bandung",
        pelanggan_telepon: cust.telepon || "-", tanggal,
        nomor_kendaraan: sj.plat || "D 0000 DM", pengirim_nama: "Kurir Internal Simulasi",
        status: sj.status, catatan: sj.catatan || null, dibuat_oleh: "demo-usr-kasir",
        tanggal_terkirim: sj.status === "TERKIRIM" || sj.status === "DITERIMA" ? tanggal : null,
        tanggal_diterima: sj.status === "DITERIMA" ? tanggal : null,
        diterima_oleh: sj.status === "DITERIMA" ? "Penerima Simulasi" : null,
        dibuat_pada: `${tanggal}T14:00:00.000Z`, diperbarui_pada: `${tanggal}T15:00:00.000Z`,
      });
      lines.forEach((l, idx) => {
        item_surat_jalan.push({
          id: `${sjId}-it-${idx + 1}`, surat_jalan_id: sjId, nama_barang: l.product,
          keterangan: l.catatan_item || "Simulasi",
          ukuran: l.panjang && l.lebar ? `${l.lebar} × ${l.panjang} m` : "-",
          qty: l.qty, satuan: l.unit, urutan: idx + 1, dibuat_pada: `${tanggal}T14:00:00.000Z`,
        });
      });
    }
  }

  // Generator transaksi padat: 4 bulan (Sep 8, Okt 10, Nov 12, Des 22 transaksi => total 52 transaksi POS!)
  const monthPlans = [
    { ym: "2026-09", periode_id: "demo-per-202609", days: [6, 9, 12, 15, 18, 21, 24, 27] },
    { ym: "2026-10", periode_id: "demo-per-202610", days: [4, 7, 9, 12, 15, 18, 20, 23, 26, 29] },
    { ym: "2026-11", periode_id: "demo-per-202611", days: [2, 5, 8, 10, 13, 15, 18, 20, 22, 24, 26, 28] },
    { ym: "2026-12", periode_id: "demo-per-202612", days: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 13, 14, 15, 17, 18, 19, 21, 22, 23, 24, 26, 27] },
  ];
  const methods = ["CASH", "TRANSFER", "QRIS", "DEBIT", "NET30", "DOWN_PAYMENT"];
  const finishings = ["Mata Ayam (4 Sudut)", "Lipat Keliling + Lem", "Laminasi Doff", "Laminasi Glossy", "Kiss Cut / Die Cut", "Pasang Selongsong"];
  const spkStatusesPast = ["SELESAI", "SUDAH_DIAMBIL"];
  const spkStatusesDec = ["MENUNGGU", "PROSES", "FINISHING", "SIAP_AMBIL", "SELESAI", "SUDAH_DIAMBIL"];

  let saleIdx = 1;
  for (const mp of monthPlans) {
    mp.days.forEach((day, dIdx) => {
      const tanggal = dayIso(mp.ym, day);
      const id = `demo-pj-${saleIdx}`;
      const nomor = `DEMO-INV-${tanggal.replace(/-/g, "")}-${String((dIdx % 9) + 1).padStart(3, "0")}`;
      const cust = c[custOrder[saleIdx % custOrder.length]];
      const isDec = mp.ym === "2026-12";
      const metode = saleIdx % 5 === 0 ? "NET30" : saleIdx % 7 === 0 ? "DOWN_PAYMENT" : methods[saleIdx % 4];
      const kena_ppn = cust.npwp ? 1 : 0;
      const preset = saleIdx % 6;

      let lines;
      let extra = 0;
      if (preset === 0) {
        lines = [
          { barang_id: "demo-brg-flexi280", harga_satuan_id: "demo-hbs-1", product: "Banner Flexi 280", qty: 12 + (saleIdx % 4) * 4, unit: "m²", price: cust.member_status ? 22000 : 25000, panjang: 6, lebar: 2, rv_id: "demo-rv-f280-22", linear_m: 6 + (saleIdx % 4) * 2 },
          { barang_id: "demo-brg-xbanner", harga_satuan_id: "demo-hbs-8", product: "X-Banner 60x160", qty: 2, unit: "pcs", price: cust.member_status ? 48000 : 55000 },
        ];
      } else if (preset === 1) {
        lines = [
          { barang_id: "demo-brg-flexi340", harga_satuan_id: "demo-hbs-2", product: "Banner Flexi Korea 340", qty: 10 + (saleIdx % 3) * 5, unit: "m²", price: cust.member_status ? 34000 : 38000, panjang: 5, lebar: 2, rv_id: "demo-rv-f340-22", linear_m: 5 + (saleIdx % 3) * 2.5 },
          { barang_id: "demo-brg-desain", harga_satuan_id: "demo-hbs-11", product: "Jasa Desain", qty: 1, unit: "jam", price: cust.member_status ? 65000 : 75000, tipe_item: "JASA", track: false, hpp_unit: 0 },
        ];
      } else if (preset === 2) {
        lines = [
          { barang_id: "demo-brg-vinyl", harga_satuan_id: "demo-hbs-3", product: "Stiker Vinyl Meteran", qty: 6 + (saleIdx % 3) * 3, unit: "m²", price: cust.member_status ? 58000 : 65000, panjang: 4, lebar: 1.5, rv_id: "demo-rv-vin-152", linear_m: 4 + (saleIdx % 3) * 2 },
        ];
        extra = 35000;
      } else if (preset === 3) {
        lines = [
          { barang_id: "demo-brg-artpaper", harga_satuan_id: "demo-hbs-5", product: "Cetak Brosur A3+", qty: 100 + (saleIdx % 4) * 50, unit: "lembar", price: cust.member_status ? 4000 : 4500 },
          { barang_id: "demo-brg-kartunama", harga_satuan_id: "demo-hbs-6", product: "Kartu Nama (100 lbr)", qty: 4 + (saleIdx % 3), unit: "box", price: cust.member_status ? 30000 : 35000 },
        ];
      } else if (preset === 4) {
        lines = [
          { barang_id: "demo-brg-albatros", harga_satuan_id: "demo-hbs-4", product: "Poster Albatros", qty: 6 + (saleIdx % 3) * 2, unit: "m²", price: cust.member_status ? 50000 : 55000, panjang: 3, lebar: 1, rv_id: "demo-rv-alb-107", linear_m: 6 + (saleIdx % 3) * 2 },
          { barang_id: "demo-brg-standrollup", harga_satuan_id: "demo-hbs-7", product: "Stand Roll-Up 60x160", qty: 1 + (saleIdx % 2), unit: "pcs", price: cust.member_status ? 170000 : 185000 },
        ];
      } else {
        lines = [
          { barang_id: "demo-brg-paketrollup", harga_satuan_id: "demo-hbs-10", product: "Paket Roll-Up 60x160", qty: 1, unit: "set", price: cust.member_status ? 245000 : 265000, track: false, hpp_unit: 136120 },
          { barang_id: "demo-brg-kartunama", harga_satuan_id: "demo-hbs-6", product: "Kartu Nama (100 lbr)", qty: 5, unit: "box", price: cust.member_status ? 30000 : 35000 },
        ];
      }

      const rawTotal = lines.reduce((s, l) => s + roundMoney(l.qty * l.price), 0) + extra;
      const grandTotal = kena_ppn ? calcPpnEksklusif(rawTotal, 11).total : rawTotal;
      let paid = grandTotal;
      let paid_date = tanggal;
      if (metode === "NET30") {
        if (!isDec) {
          paid = grandTotal;
          paid_date = dayIso(mp.ym, Math.min(28, day + 6));
        } else if (day < 15) {
          paid = roundMoney(grandTotal * 0.5);
          paid_date = dayIso(mp.ym, day + 3);
        } else {
          paid = 0;
        }
      } else if (metode === "DOWN_PAYMENT") {
        paid = roundMoney(grandTotal * 0.4);
      }

      const hasSpk = saleIdx % 2 === 0 || isDec;
      const spkStatus = isDec
        ? spkStatusesDec[saleIdx % spkStatusesDec.length]
        : spkStatusesPast[saleIdx % spkStatusesPast.length];
      const hasSj = saleIdx % 4 === 0;
      const sjStatus = isDec
        ? (day < 14 ? "TERKIRIM" : "DRAFT")
        : "DITERIMA";

      addSale({
        id, nomor, tanggal, periode_id: mp.periode_id, cust, metode,
        paid, paid_date, kena_ppn, use_nsfp: kena_ppn === 1,
        extra,
        spk: hasSpk
          ? {
              status: spkStatus,
              prioritas: saleIdx % 5 === 0 ? "TINGGI" : "NORMAL",
              deadline: dayIso(mp.ym, Math.min(28, day + 2)),
              finishing: finishings[saleIdx % finishings.length],
              consume: true,
            }
          : null,
        sj: hasSj ? { status: sjStatus } : null,
        lines,
      });

      saleIdx += 1;
    });
  }

  // 2 Transaksi MAKLON terhubung penuh (penjualan -> pembelian maklon -> buku kas PURCHASE_MAKLON)
  addPurchase({
    id: "demo-pb-maklon-1", nomor: "MK-00001", vendor_id: "demo-ven-4",
    tanggal: "2026-10-16", periode_id: "demo-per-202610", metode: "NET30",
    paid: 1250000, paid_date: "2026-10-28", kena_ppn: 0,
    tipe_pembelian: "MAKLON", penjualan_id_sumber: "demo-pj-maklon-1",
    catatan: "Subkontrak Neon Box Akrilik untuk Kopi Senja",
    lines: [{ barang_id: "demo-brg-maklon", harga_satuan_id: "demo-hbs-12", qty: 1, unit: "pcs", price: 1250000 }],
  });
  addSale({
    id: "demo-pj-maklon-1", nomor: "DEMO-INV-20261016-091", tanggal: "2026-10-16",
    periode_id: "demo-per-202610", cust: c["demo-cust-3"], metode: "TRANSFER",
    catatan: "Pesanan maklon Neon Box Akrilik",
    sj: { status: "DITERIMA" },
    lines: [{
      barang_id: "demo-brg-maklon", harga_satuan_id: "demo-hbs-12",
      product: "Neon Box Akrilik 100x50 cm", qty: 1, unit: "pcs", price: 1850000,
      tipe_item: "MAKLON", track: false, hpp_unit: 1250000,
      vendor_subkontrak_id: "demo-ven-4", biaya_subkontrak: 1250000,
      metode_bayar_vendor: "NET30", pembelian_id_terkait: "demo-pb-maklon-1",
      katalog_maklon_id: "demo-mkl-1",
    }],
  });

  addPurchase({
    id: "demo-pb-maklon-2", nomor: "MK-00002", vendor_id: "demo-ven-4",
    tanggal: "2026-12-16", periode_id: "demo-per-202612", metode: "CASH",
    paid: 1750000, kena_ppn: 0,
    tipe_pembelian: "MAKLON", penjualan_id_sumber: "demo-pj-maklon-2",
    catatan: "Subkontrak Totem Akrilik LED untuk Hotel Puncak Indah",
    lines: [{ barang_id: "demo-brg-maklon", harga_satuan_id: "demo-hbs-12", qty: 1, unit: "pcs", price: 1750000 }],
  });
  addSale({
    id: "demo-pj-maklon-2", nomor: "DEMO-INV-20261216-092", tanggal: "2026-12-16",
    periode_id: "demo-per-202612", cust: c["demo-cust-10"], metode: "DOWN_PAYMENT",
    paid: 1300000, kena_ppn: 1, use_nsfp: true,
    catatan: "Pesanan maklon Totem Akrilik LED",
    sj: { status: "DRAFT" },
    lines: [{
      barang_id: "demo-brg-maklon", harga_satuan_id: "demo-hbs-12",
      product: "Totem Akrilik LED 40x150 cm", qty: 1, unit: "pcs", price: 2600000,
      tipe_item: "MAKLON", track: false, hpp_unit: 1750000,
      vendor_subkontrak_id: "demo-ven-4", biaya_subkontrak: 1750000,
      metode_bayar_vendor: "CASH", pembelian_id_terkait: "demo-pb-maklon-2",
      katalog_maklon_id: "demo-mkl-3",
    }],
  });

  // 2 Penjualan VOIDED
  addSale({
    id: "demo-pj-void-1", nomor: "DEMO-INV-20261124-099", tanggal: "2026-11-24",
    periode_id: "demo-per-202611", cust: c["demo-cust-umum"], metode: "CASH",
    status_transaksi: "VOIDED", void_reason: "Pelanggan membatalkan sebelum cetak (simulasi)",
    lines: [{ barang_id: "demo-brg-flexi280", harga_satuan_id: "demo-hbs-1", product: "Banner Flexi 280", qty: 6, unit: "m²", price: 25000, panjang: 3, lebar: 2 }],
  });
  addSale({
    id: "demo-pj-void-2", nomor: "DEMO-INV-20261220-098", tanggal: "2026-12-20",
    periode_id: "demo-per-202612", cust: c["demo-cust-4"], metode: "TRANSFER",
    status_transaksi: "VOIDED", void_reason: "Salah nominal ukuran, dibuat ulang (simulasi)",
    lines: [{ barang_id: "demo-brg-vinyl", harga_satuan_id: "demo-hbs-3", product: "Stiker Vinyl Meteran", qty: 4, unit: "m²", price: 65000, panjang: 4, lebar: 1 }],
  });

  // Tambahkan sisa NSFP (BATAL & TERSEDIA)
  nsfp_pool.push(
    { id: `demo-nsfp-${nsfpCounter}`, tahun: "2026", kode_transaksi: "01", nomor_seri: String(nsfpCounter).padStart(8, "0"), status: "BATAL", penjualan_id: null, catatan: "Kesalahan tanggal faktur (simulasi)", dibuat_pada: NOW, diperbarui_pada: "2026-11-22T11:00:00.000Z" },
  );
  nsfpCounter += 1;
  for (let i = 0; i < 6; i++) {
    nsfp_pool.push({
      id: `demo-nsfp-${nsfpCounter}`, tahun: "2026", kode_transaksi: "01",
      nomor_seri: String(nsfpCounter).padStart(8, "0"), status: "TERSEDIA",
      penjualan_id: null, catatan: "Stok NSFP simulasi siap pakai", dibuat_pada: NOW, diperbarui_pada: NOW,
    });
    nsfpCounter += 1;
  }

  // Penyesuaian stok & barang rusak (WASTE)
  pushMovement({ id: "demo-mov-adj-1", barang_id: "demo-brg-artpaper", tanggal: "2026-10-25", movement_type: "ADJUSTMENT", qty_delta: 20, unit_cost: 1800, source_type: "STOCK_OPNAME", source_id: "demo-opn-1", catatan: "Selisih lebih hasil opname Oktober 2026" });
  pushMovement({ id: "demo-mov-adj-2", barang_id: "demo-brg-xbanner", tanggal: "2026-11-28", movement_type: "ADJUSTMENT", qty_delta: -2, unit_cost: 28000, source_type: "STOCK_OPNAME", source_id: "demo-opn-2", catatan: "2 rangka rusak saat penyimpanan" });
  pushMovement({ id: "demo-mov-waste-1", barang_id: "demo-brg-flexi280", tanggal: "2026-11-14", movement_type: "WASTE", qty_delta: -6.6, unit_cost: 11000, source_type: "WASTE", source_id: "demo-wst-1", catatan: "Tepi roll terlipat saat pemuatan", roll_variant_id: "demo-rv-f280-22", roll_width_m: 2.2, linear_delta_m: -3 });
  pushMovement({ id: "demo-mov-waste-2", barang_id: "demo-brg-vinyl", tanggal: "2026-12-16", movement_type: "WASTE", qty_delta: -3.2, unit_cost: 28000, source_type: "WASTE", source_id: "demo-wst-2", catatan: "Uji warna & kalibrasi head cetak", roll_variant_id: "demo-rv-vin-107", roll_width_m: 1.07, linear_delta_m: -3 });

  const stock_opnames = [
    { id: "demo-opn-1", nomor_opname: "DEMO-OPN-202610-001", tanggal: "2026-10-25", status: "POSTED", catatan: "Opname bulanan Oktober 2026", dibuat_oleh: "demo-usr-manager", posted_at: "2026-10-25T16:30:00.000Z", posted_by: "demo-usr-admin", total_items: 2, total_delta_qty: 20, total_delta_value: 36000, dibuat_pada: "2026-10-25T14:00:00.000Z", diperbarui_pada: "2026-10-25T16:30:00.000Z" },
    { id: "demo-opn-2", nomor_opname: "DEMO-OPN-202611-002", tanggal: "2026-11-28", status: "POSTED", catatan: "Opname display & kertas November 2026", dibuat_oleh: "demo-usr-manager", posted_at: "2026-11-28T16:30:00.000Z", posted_by: "demo-usr-admin", total_items: 2, total_delta_qty: -2, total_delta_value: -56000, dibuat_pada: "2026-11-28T14:00:00.000Z", diperbarui_pada: "2026-11-28T16:30:00.000Z" },
    { id: "demo-opn-3", nomor_opname: "DEMO-OPN-202612-003", tanggal: "2026-12-27", status: "DRAFT", catatan: "Draf opname tutup tahun (belum diposting)", dibuat_oleh: "demo-usr-manager", posted_at: null, posted_by: null, total_items: 1, total_delta_qty: 0, total_delta_value: 0, dibuat_pada: "2026-12-27T14:00:00.000Z", diperbarui_pada: "2026-12-27T14:00:00.000Z" },
  ];
  const stock_opname_items = [
    { id: "demo-opni-1", stock_opname_id: "demo-opn-1", barang_id: "demo-brg-artpaper", system_qty: 1200, counted_qty: 1220, delta_qty: 20, unit_cost: 1800, delta_value: 36000, catatan: "Satu pak cadangan belum tercatat", movement_id: "demo-mov-adj-1", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-opni-2", stock_opname_id: "demo-opn-1", barang_id: "demo-brg-kartunama", system_qty: 80, counted_qty: 80, delta_qty: 0, unit_cost: 14118, delta_value: 0, catatan: "Sesuai fisik", movement_id: null, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-opni-3", stock_opname_id: "demo-opn-2", barang_id: "demo-brg-xbanner", system_qty: 30, counted_qty: 28, delta_qty: -2, unit_cost: 28000, delta_value: -56000, catatan: "2 unit patah kaki", movement_id: "demo-mov-adj-2", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-opni-4", stock_opname_id: "demo-opn-2", barang_id: "demo-brg-standrollup", system_qty: 18, counted_qty: 18, delta_qty: 0, unit_cost: 115000, delta_value: 0, catatan: "Sesuai fisik", movement_id: null, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-opni-5", stock_opname_id: "demo-opn-3", barang_id: "demo-brg-flexi280", system_qty: 200, counted_qty: 200, delta_qty: 0, unit_cost: 11100, delta_value: 0, catatan: "Menunggu verifikasi gudang", movement_id: null, dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  // Retur Penjualan (3 kasus) & Retur Pembelian (2 kasus)
  const retur_penjualan = [
    { id: "demo-rpj-1", nomor_retur: "DEMO-RPJ-202610-001", penjualan_id: "demo-pj-12", tanggal: "2026-10-14", status: "POSTED", total_retur: 60000, dpp_total: 60000, ppn_total: 0, total_hpp: 28400, receivable_reduction: 0, refund_amount: 60000, reason: "Cetakan 2 box buram di sudut (simulasi)", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-10-14T10:00:00.000Z", diperbarui_pada: "2026-10-14T10:00:00.000Z" },
    { id: "demo-rpj-2", nomor_retur: "DEMO-RPJ-202611-002", penjualan_id: "demo-pj-22", tanggal: "2026-11-16", status: "POSTED", total_retur: 110000, dpp_total: 110000, ppn_total: 0, total_hpp: 56000, receivable_reduction: 0, refund_amount: 110000, reason: "Ukuran salah potong 2 pcs X-Banner", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-11-16T10:00:00.000Z", diperbarui_pada: "2026-11-16T10:00:00.000Z" },
    { id: "demo-rpj-3", nomor_retur: "DEMO-RPJ-202612-003", penjualan_id: "demo-pj-36", tanggal: "2026-12-12", status: "POSTED", total_retur: 75000, dpp_total: 75000, ppn_total: 0, total_hpp: 33000, receivable_reduction: 0, refund_amount: 75000, reason: "Warna banner kurang sesuai proof", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-12-12T10:00:00.000Z", diperbarui_pada: "2026-12-12T10:00:00.000Z" },
  ];
  const item_retur_penjualan = [
    { id: "demo-rpji-1", retur_penjualan_id: "demo-rpj-1", item_penjualan_id: "demo-pj-12-it-1", barang_id: "demo-brg-kartunama", qty: 2, qty_base: 2, nama_satuan: "box", faktor_konversi: 1, harga_satuan: 30000, subtotal: 60000, hpp_satuan: 14200, hpp_total: 28400, dpp_total: 60000, ppn_total: 0, movement_id: "demo-mov-rpj-1", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-rpji-2", retur_penjualan_id: "demo-rpj-2", item_penjualan_id: "demo-pj-22-it-1", barang_id: "demo-brg-xbanner", qty: 2, qty_base: 2, nama_satuan: "pcs", faktor_konversi: 1, harga_satuan: 55000, subtotal: 110000, hpp_satuan: 28000, hpp_total: 56000, dpp_total: 110000, ppn_total: 0, movement_id: "demo-mov-rpj-2", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-rpji-3", retur_penjualan_id: "demo-rpj-3", item_penjualan_id: "demo-pj-36-it-1", barang_id: "demo-brg-flexi280", qty: 3, qty_base: 3, nama_satuan: "m²", faktor_konversi: 1, harga_satuan: 25000, subtotal: 75000, hpp_satuan: 11000, hpp_total: 33000, dpp_total: 75000, ppn_total: 0, movement_id: "demo-mov-rpj-3", dibuat_pada: NOW, diperbarui_pada: NOW },
  ];
  for (const r of retur_penjualan) {
    const it = item_retur_penjualan.find((x) => x.retur_penjualan_id === r.id);
    pushMovement({ id: it.movement_id, barang_id: it.barang_id, tanggal: r.tanggal, movement_type: "SALE_RETURN", qty_delta: it.qty_base, unit_cost: it.hpp_satuan, source_type: "SALE_RETURN", source_id: r.id, source_line_id: it.id, catatan: `Retur penjualan ${r.nomor_retur}` });
    queueKas({ id: `demo-kas-${r.id}`, tanggal: r.tanggal, periode_id: `demo-per-${r.tanggal.slice(0, 7).replace("-", "")}`, kategori_transaksi: "RETUR_PENJUALAN", debit: 0, kredit: r.refund_amount, keperluan: `Refund retur penjualan ${r.nomor_retur} [REF:${r.id}]`, reference_type: "SALE_RETURN", reference_id: r.id });
  }

  const retur_pembelian = [
    { id: "demo-rpb-1", nomor_retur: "DEMO-RPB-202611-001", pembelian_id: "demo-pb-8", tanggal: "2026-11-10", status: "POSTED", total_retur: 115000, dpp_total: 115000, ppn_total: 0, debt_reduction: 0, refund_amount: 115000, reason: "1 rangka penyok saat pengiriman", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-11-10T10:00:00.000Z", diperbarui_pada: "2026-11-10T10:00:00.000Z" },
    { id: "demo-rpb-2", nomor_retur: "DEMO-RPB-202612-002", pembelian_id: "demo-pb-6", tanggal: "2026-12-08", status: "POSTED", total_retur: 141180, dpp_total: 141180, ppn_total: 0, debt_reduction: 0, refund_amount: 141180, reason: "10 box kartu nama lembab di tepi", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-12-08T10:00:00.000Z", diperbarui_pada: "2026-12-08T10:00:00.000Z" },
  ];
  const item_retur_pembelian = [
    { id: "demo-rpbi-1", retur_pembelian_id: "demo-rpb-1", item_pembelian_id: "demo-pb-8-it-1", barang_id: "demo-brg-standrollup", qty: 1, qty_base: 1, nama_satuan: "pcs", faktor_konversi: 1, harga_satuan: 115000, subtotal: 115000, dpp_total: 115000, ppn_total: 0, movement_id: "demo-mov-rpb-1", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-rpbi-2", retur_pembelian_id: "demo-rpb-2", item_pembelian_id: "demo-pb-6-it-2", barang_id: "demo-brg-kartunama", qty: 10, qty_base: 10, nama_satuan: "box", faktor_konversi: 1, harga_satuan: 14118, subtotal: 141180, dpp_total: 141180, ppn_total: 0, movement_id: "demo-mov-rpb-2", dibuat_pada: NOW, diperbarui_pada: NOW },
  ];
  for (const r of retur_pembelian) {
    const it = item_retur_pembelian.find((x) => x.retur_pembelian_id === r.id);
    pushMovement({ id: it.movement_id, barang_id: it.barang_id, tanggal: r.tanggal, movement_type: "PURCHASE_RETURN", qty_delta: -it.qty_base, unit_cost: it.harga_satuan, source_type: "PURCHASE_RETURN", source_id: r.id, source_line_id: it.id, catatan: `Retur pembelian ${r.nomor_retur}` });
    queueKas({ id: `demo-kas-${r.id}`, tanggal: r.tanggal, periode_id: `demo-per-${r.tanggal.slice(0, 7).replace("-", "")}`, kategori_transaksi: "RETUR_HPP", debit: r.refund_amount, kredit: 0, keperluan: `Refund retur pembelian ${r.nomor_retur} [REF:${r.id}]`, reference_type: "PURCHASE_RETURN", reference_id: r.id });
  }

  // Penawaran (6 dokumen lintas status)
  const penawaran = [
    { id: "demo-pnw-1", nomor_penawaran: "DEMO-QT-202609-001", pelanggan_id: "demo-cust-2", pelanggan_nama_snapshot: "PT Sentosa Properti", pelanggan_kota: "Bandung", tanggal: "2026-09-12", berlaku_sampai: "2026-09-26", status: "CONVERTED", total_jumlah: 2442000, kena_ppn: 1, ppn_persen: 11, ppn_metode: "EKSKLUSIF", dpp_total: 2200000, ppn_total: 242000, catatan: "Sudah dikonversi ke faktur", converted_penjualan_id: "demo-pj-3", converted_at: "2026-09-15T10:00:00.000Z", dibuat_oleh: "demo-usr-kasir", dibuat_pada: "2026-09-12T09:00:00.000Z", diperbarui_pada: "2026-09-15T10:00:00.000Z" },
    { id: "demo-pnw-2", nomor_penawaran: "DEMO-QT-202610-002", pelanggan_id: "demo-cust-5", pelanggan_nama_snapshot: "Klinik Sehat Prima", pelanggan_kota: "Bandung", tanggal: "2026-10-10", berlaku_sampai: "2026-10-24", status: "EXPIRED", total_jumlah: 1332000, kena_ppn: 1, ppn_persen: 11, ppn_metode: "EKSKLUSIF", dpp_total: 1200000, ppn_total: 132000, catatan: "Lewat masa berlaku penawaran", dibuat_oleh: "demo-usr-kasir", dibuat_pada: "2026-10-10T09:00:00.000Z", diperbarui_pada: "2026-10-25T09:00:00.000Z" },
    { id: "demo-pnw-3", nomor_penawaran: "DEMO-QT-202611-003", pelanggan_id: "demo-cust-10", pelanggan_nama_snapshot: "Hotel Puncak Indah", pelanggan_kota: "Bandung", tanggal: "2026-11-21", berlaku_sampai: "2026-12-05", status: "ACCEPTED", total_jumlah: 2886000, kena_ppn: 1, ppn_persen: 11, ppn_metode: "EKSKLUSIF", dpp_total: 2600000, ppn_total: 286000, catatan: "Disetujui klien, tunggu DP", dibuat_oleh: "demo-usr-kasir", dibuat_pada: "2026-11-21T09:00:00.000Z", diperbarui_pada: "2026-11-26T09:00:00.000Z" },
    { id: "demo-pnw-4", nomor_penawaran: "DEMO-QT-202612-004", pelanggan_id: "demo-cust-8", pelanggan_nama_snapshot: "Universitas Harapan Demo", pelanggan_kota: "Bandung", tanggal: "2026-12-18", berlaku_sampai: "2027-01-05", status: "SENT", total_jumlah: 2442000, kena_ppn: 1, ppn_persen: 11, ppn_metode: "EKSKLUSIF", dpp_total: 2200000, ppn_total: 242000, catatan: "Penawaran event wisuda awal tahun", dibuat_oleh: "demo-usr-kasir", dibuat_pada: "2026-12-18T09:00:00.000Z", diperbarui_pada: "2026-12-18T09:00:00.000Z" },
    { id: "demo-pnw-5", nomor_penawaran: "DEMO-QT-202612-005", pelanggan_id: "demo-cust-12", pelanggan_nama_snapshot: "Studio Arsitek Ruang", pelanggan_kota: "Bandung", tanggal: "2026-12-26", berlaku_sampai: "2027-01-10", status: "DRAFT", total_jumlah: 1470000, kena_ppn: 0, ppn_persen: 0, ppn_metode: "EKSKLUSIF", dpp_total: 1470000, ppn_total: 0, catatan: "Draf paket branding pameran", dibuat_oleh: "demo-usr-kasir", dibuat_pada: "2026-12-26T09:00:00.000Z", diperbarui_pada: "2026-12-26T09:00:00.000Z" },
  ];
  const item_penawaran = [
    { id: "demo-pnwi-1", penawaran_id: "demo-pnw-1", barang_id: "demo-brg-flexi280", harga_satuan_id: "demo-hbs-1", jumlah: 100, nama_satuan: "m²", faktor_konversi: 1, harga_satuan: 22000, subtotal: 2200000, panjang: 10, lebar: 2, tipe_item: "BARANG", dpp_satuan: 22000, ppn_satuan: 2420, dpp_total: 2200000, ppn_total: 242000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-pnwi-2", penawaran_id: "demo-pnw-2", barang_id: "demo-brg-artpaper", harga_satuan_id: "demo-hbs-5", jumlah: 300, nama_satuan: "lembar", faktor_konversi: 1, harga_satuan: 4000, subtotal: 1200000, tipe_item: "BARANG", dpp_satuan: 4000, ppn_satuan: 440, dpp_total: 1200000, ppn_total: 132000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-pnwi-3", penawaran_id: "demo-pnw-3", barang_id: "demo-brg-maklon", harga_satuan_id: "demo-hbs-12", jumlah: 1, nama_satuan: "pcs", faktor_konversi: 1, harga_satuan: 2600000, subtotal: 2600000, tipe_item: "MAKLON", vendor_subkontrak_id: "demo-ven-4", biaya_subkontrak: 1750000, metode_bayar_vendor: "CASH", deskripsi_pekerjaan: "Totem Akrilik LED lobby hotel", dpp_satuan: 2600000, ppn_satuan: 286000, dpp_total: 2600000, ppn_total: 286000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-pnwi-4", penawaran_id: "demo-pnw-4", barang_id: "demo-brg-flexi280", harga_satuan_id: "demo-hbs-1", jumlah: 100, nama_satuan: "m²", faktor_konversi: 1, harga_satuan: 22000, subtotal: 2200000, panjang: 10, lebar: 2, tipe_item: "BARANG", dpp_satuan: 22000, ppn_satuan: 2420, dpp_total: 2200000, ppn_total: 242000, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-pnwi-5", penawaran_id: "demo-pnw-5", barang_id: "demo-brg-paketrollup", harga_satuan_id: "demo-hbs-10", jumlah: 6, nama_satuan: "set", faktor_konversi: 1, harga_satuan: 245000, subtotal: 1470000, tipe_item: "BARANG", dpp_satuan: 245000, ppn_satuan: 0, dpp_total: 1470000, ppn_total: 0, dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  // Keranjang tersimpan (POS parkir)
  const keranjang_tersimpan = [
    {
      id: "demo-krj-1", label: "Kopi Senja — Spanduk Cabang Baru",
      pelanggan_id: "demo-cust-3", pelanggan_nama_snapshot: "Kopi Senja Bersama", pelanggan_kota: "Bandung",
      prioritas: "KILAT", status: "AKTIF",
      ppn_snapshot: { kena_ppn: false, ppn_persen: 11, ppn_metode: "EKSKLUSIF" },
      cart_snapshot: [{ barang_id: "demo-brg-flexi340", nama: "Banner Flexi Korea 340", qty: 12, harga: 34000, subtotal: 408000 }],
      dibuat_oleh: "demo-usr-kasir", dibuat_pada: "2026-12-28T08:15:00.000Z", diperbarui_pada: "2026-12-28T08:15:00.000Z",
    },
    {
      id: "demo-krj-2", label: "Toko Roti Harmoni — Stiker Kemasan",
      pelanggan_id: "demo-cust-9", pelanggan_nama_snapshot: "Toko Roti Harmoni", pelanggan_kota: "Bandung",
      prioritas: "NORMAL", status: "AKTIF",
      ppn_snapshot: { kena_ppn: false, ppn_persen: 11, ppn_metode: "EKSKLUSIF" },
      cart_snapshot: [{ barang_id: "demo-brg-vinyl", nama: "Stiker Vinyl Meteran", qty: 8, harga: 58000, subtotal: 464000 }],
      dibuat_oleh: "demo-usr-kasir", dibuat_pada: "2026-12-28T08:40:00.000Z", diperbarui_pada: "2026-12-28T08:40:00.000Z",
    },
  ];

  // Kasbon karyawan (semua terhubung langsung ke buku kas via keuangan_ref_id & [REF:<id>])
  const pinjaman_karyawan = [
    { id: "demo-pinj-1", actor_id: "demo-act-budi", tanggal: "2026-09-14", jumlah: 600000, jenis: "TARIK", keterangan: "Kasbon kebutuhan keluarga (simulasi)", keuangan_ref_id: "demo-kas-pinj-1", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-09-14T10:00:00.000Z", diperbarui_pada: "2026-09-14T10:00:00.000Z" },
    { id: "demo-pinj-2", actor_id: "demo-act-budi", tanggal: "2026-09-30", jumlah: 300000, jenis: "POTONG_GAJI", keterangan: "Potong gaji September 2026", keuangan_ref_id: "demo-kas-pgaji-202609-pot", proses_gaji_id: "demo-pgaji-202609", dibuat_oleh: "demo-usr-admin", dibuat_pada: "2026-09-30T15:00:00.000Z", diperbarui_pada: "2026-09-30T15:00:00.000Z" },
    { id: "demo-pinj-3", actor_id: "demo-act-budi", tanggal: "2026-10-20", jumlah: 300000, jenis: "BAYAR_TUNAI", keterangan: "Pelunasan tunai kasbon September", keuangan_ref_id: "demo-kas-pinj-3", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-10-20T14:00:00.000Z", diperbarui_pada: "2026-10-20T14:00:00.000Z" },
    { id: "demo-pinj-4", actor_id: "demo-act-dina", tanggal: "2026-11-12", jumlah: 400000, jenis: "TARIK", keterangan: "Kasbon servis motor (simulasi)", keuangan_ref_id: "demo-kas-pinj-4", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-11-12T10:00:00.000Z", diperbarui_pada: "2026-11-12T10:00:00.000Z" },
    { id: "demo-pinj-5", actor_id: "demo-act-dina", tanggal: "2026-11-30", jumlah: 200000, jenis: "POTONG_GAJI", keterangan: "Potong gaji November 2026", keuangan_ref_id: "demo-kas-pgaji-202611-pot", proses_gaji_id: "demo-pgaji-202611", dibuat_oleh: "demo-usr-admin", dibuat_pada: "2026-11-30T15:00:00.000Z", diperbarui_pada: "2026-11-30T15:00:00.000Z" },
    { id: "demo-pinj-6", actor_id: "demo-act-agung", tanggal: "2026-12-08", jumlah: 500000, jenis: "TARIK", keterangan: "Kasbon operasional pribadi (simulasi)", keuangan_ref_id: "demo-kas-pinj-6", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-12-08T10:00:00.000Z", diperbarui_pada: "2026-12-08T10:00:00.000Z" },
  ];
  for (const p of pinjaman_karyawan) {
    if (p.jenis === "TARIK") {
      queueKas({
        id: p.keuangan_ref_id, tanggal: p.tanggal,
        periode_id: `demo-per-${p.tanggal.slice(0, 7).replace("-", "")}`,
        kategori_transaksi: "KASBON", debit: 0, kredit: p.jumlah,
        keperluan: `Kasbon karyawan - ${p.keterangan} [REF:${p.id}]`,
        reference_type: "PINJAMAN_KARYAWAN", reference_id: p.id,
      });
    } else if (p.jenis === "BAYAR_TUNAI") {
      queueKas({
        id: p.keuangan_ref_id, tanggal: p.tanggal,
        periode_id: `demo-per-${p.tanggal.slice(0, 7).replace("-", "")}`,
        kategori_transaksi: "KASBON", debit: p.jumlah, kredit: 0,
        keperluan: `Pengembalian kasbon - ${p.keterangan} [REF:${p.id}]`,
        reference_type: "PINJAMAN_KARYAWAN", reference_id: p.id,
      });
    }
  }

  // Penggajian (3 bulan DIBAYAR terhubung ke `keuangan` PAYROLL — bukan manual!)
  const proses_gaji = [];
  const slip_gaji = [];
  const payrollSpecs = [
    { id: "demo-pgaji-202609", periode: "2026-09", tanggal: "2026-09-30", potBudi: 300000, potDina: 0 },
    { id: "demo-pgaji-202610", periode: "2026-10", tanggal: "2026-10-31", potBudi: 0, potDina: 0 },
    { id: "demo-pgaji-202611", periode: "2026-11", tanggal: "2026-11-30", potBudi: 0, potDina: 200000 },
  ];
  for (const ps of payrollSpecs) {
    const brutoDina = 3900000;
    const brutoBudi = 4150000;
    const totalBruto = brutoDina + brutoBudi;
    const totalPot = ps.potBudi + ps.potDina;
    const totalNeto = totalBruto - totalPot;
    const kasId = `demo-kas-${ps.id}`;
    proses_gaji.push({
      id: ps.id, periode: ps.periode, tanggal_bayar: ps.tanggal,
      status: "DIBAYAR", metode_bayar: "TRANSFER",
      total_bruto: totalBruto, total_potongan_kasbon: totalPot, total_neto: totalNeto,
      catatan: `Payroll simulasi ${ps.periode}`, dibuat_oleh: "demo-usr-admin",
      dibuat_pada: `${ps.tanggal}T15:00:00.000Z`, diperbarui_pada: `${ps.tanggal}T15:00:00.000Z`,
    });
    slip_gaji.push(
      { id: `demo-slip-${ps.periode}-dina`, proses_gaji_id: ps.id, actor_id: "demo-act-dina", bruto: brutoDina, potongan_kasbon: ps.potDina, neto: brutoDina - ps.potDina, status: "DIBAYAR", metode_bayar: "TRANSFER", keuangan_ref_id: kasId, komponen_snapshot: { items: [{ nama: "Gaji Pokok", nominal: 3500000 }, { nama: "Tunjangan Kehadiran", nominal: 400000 }] }, catatan: "Simulasi", dibuat_pada: `${ps.tanggal}T15:00:00.000Z`, diperbarui_pada: `${ps.tanggal}T15:00:00.000Z` },
      { id: `demo-slip-${ps.periode}-budi`, proses_gaji_id: ps.id, actor_id: "demo-act-budi", bruto: brutoBudi, potongan_kasbon: ps.potBudi, neto: brutoBudi - ps.potBudi, status: "DIBAYAR", metode_bayar: "TRANSFER", keuangan_ref_id: kasId, komponen_snapshot: { items: [{ nama: "Gaji Pokok", nominal: 3800000 }, { nama: "Bonus Target Produksi", nominal: 350000 }] }, catatan: "Simulasi", dibuat_pada: `${ps.tanggal}T15:00:00.000Z`, diperbarui_pada: `${ps.tanggal}T15:00:00.000Z` },
    );
    queueKas({
      id: kasId, tanggal: ps.tanggal,
      periode_id: `demo-per-${ps.periode.replace("-", "")}`,
      kategori_transaksi: "GAJI", debit: 0, kredit: totalNeto,
      keperluan: `Pembayaran gaji karyawan periode ${ps.periode} [REF:${ps.id}]`,
      reference_type: "PAYROLL", reference_id: ps.id,
    });
    if (totalPot > 0) {
      queueKas({
        id: `demo-kas-${ps.id}-pot`, tanggal: ps.tanggal,
        periode_id: `demo-per-${ps.periode.replace("-", "")}`,
        kategori_transaksi: "KASBON", debit: totalPot, kredit: 0,
        keperluan: `Potongan kasbon lewat gaji periode ${ps.periode} [REF:${ps.id}]`,
        reference_type: "PAYROLL", reference_id: ps.id,
      });
    }
  }

  // Utilitas rutin studio (memang non-POS/non-pembelian)
  queueKas({ id: "demo-kas-util-202609", tanggal: "2026-09-28", periode_id: "demo-per-202609", kategori_transaksi: "BIAYA", debit: 0, kredit: 950000, keperluan: "Listrik & internet studio September 2026", reference_type: "MANUAL" });
  queueKas({ id: "demo-kas-util-202610", tanggal: "2026-10-29", periode_id: "demo-per-202610", kategori_transaksi: "BIAYA", debit: 0, kredit: 1150000, keperluan: "Listrik, internet & kurir Oktober 2026", reference_type: "MANUAL" });
  queueKas({ id: "demo-kas-util-202611", tanggal: "2026-11-28", periode_id: "demo-per-202611", kategori_transaksi: "BIAYA", debit: 0, kredit: 1200000, keperluan: "Sewa peralatan & listrik November 2026", reference_type: "MANUAL" });
  queueKas({ id: "demo-kas-util-202612", tanggal: "2026-12-26", periode_id: "demo-per-202612", kategori_transaksi: "BIAYA", debit: 0, kredit: 850000, keperluan: "Listrik & internet studio Desember 2026", reference_type: "MANUAL" });

  // Urutkan buku kas kronologis & hitung saldo berjalan eksak
  kasEvents.sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.id.localeCompare(b.id));
  const keuangan = [];
  let runningSaldo = 0;
  let runningOmzet = 0;
  let runningBiayaOps = 0;
  let runningBiayaBahan = 0;
  kasEvents.forEach((ev, idx) => {
    const d = roundMoney(ev.debit);
    const k = roundMoney(ev.kredit);
    runningSaldo += d - k;
    if (ev.kategori_transaksi === "OMZET" || ev.kategori_transaksi === "PIUTANG") {
      runningOmzet += d;
    } else if (ev.kategori_transaksi === "RETUR_PENJUALAN" || ev.kategori_transaksi === "RETUR_PENJUALAN_NONCASH") {
      runningOmzet -= k;
    } else if (ev.kategori_transaksi === "BIAYA" || ev.kategori_transaksi === "GAJI" || ev.kategori_transaksi === "TABUNGAN") {
      runningBiayaOps += k;
    } else if (ev.kategori_transaksi === "HPP") {
      runningBiayaBahan += k;
    } else if (ev.kategori_transaksi === "RETUR_HPP") {
      runningBiayaBahan -= d;
    }
    keuangan.push({
      id: ev.id, tanggal: ev.tanggal, periode_id: ev.periode_id,
      kategori_transaksi: ev.kategori_transaksi, debit: d, kredit: k,
      keperluan: ev.keperluan, catatan: ev.catatan || "",
      saldo: runningSaldo, omzet: runningOmzet,
      biaya_operasional: runningBiayaOps, biaya_bahan: runningBiayaBahan,
      laba_bersih: runningOmzet - runningBiayaOps - runningBiayaBahan,
      urutan_tampilan: idx + 1, dibuat_oleh: "demo-usr-admin",
      status_transaksi: "POSTED", reference_type: ev.reference_type || null,
      reference_id: ev.reference_id || null,
      dibuat_pada: `${ev.tanggal}T10:00:00.000Z`, diperbarui_pada: `${ev.tanggal}T10:00:00.000Z`,
    });
  });

  const transaksi_terhitung = [];
  for (const k of keuangan) {
    transaksi_terhitung.push(
      { transaction_id: k.id, formula_key: "saldo", value: k.saldo, computed_at: k.dibuat_pada },
      { transaction_id: k.id, formula_key: "omzet", value: k.omzet, computed_at: k.dibuat_pada },
      { transaction_id: k.id, formula_key: "biaya_operasional", value: k.biaya_operasional, computed_at: k.dibuat_pada },
      { transaction_id: k.id, formula_key: "biaya_bahan", value: k.biaya_bahan, computed_at: k.dibuat_pada },
      { transaction_id: k.id, formula_key: "laba_bersih", value: k.laba_bersih, computed_at: k.dibuat_pada },
    );
  }

  const laporan_bulanan = [
    { id: "demo-lpb-1", nomor_laporan: "DEMO-LAP-202609", accounting_period_id: "demo-per-202609", dibuat_oleh: "demo-usr-admin", dibuat_pada: "2026-10-02T17:10:00.000Z", kata_pembuka: "Ringkasan kinerja September 2026 (data simulasi).", kata_penutup: "Fokus bulan depan: tingkatkan konversi penawaran." },
    { id: "demo-lpb-2", nomor_laporan: "DEMO-LAP-202610", accounting_period_id: "demo-per-202610", dibuat_oleh: "demo-usr-admin", dibuat_pada: "2026-11-02T17:10:00.000Z", kata_pembuka: "Ringkasan kinerja Oktober 2026 (data simulasi).", kata_penutup: "Stok kertas sudah disesuaikan melalui opname." },
    { id: "demo-lpb-3", nomor_laporan: "DEMO-LAP-202611", accounting_period_id: "demo-per-202611", dibuat_oleh: "demo-usr-admin", dibuat_pada: "2026-12-02T17:10:00.000Z", kata_pembuka: "Ringkasan kinerja November 2026 (data simulasi).", kata_penutup: "Pertumbuhan positif menjelang akhir tahun." },
  ];

  const notifikasi = [
    { id: "demo-ntf-1", tipe: "info", kategori: "sistem", judul: "Mode Demo Aktif", pesan: "Seluruh angka dan transaksi adalah data simulasi Cipta Grafika.", sumber_path: "/beranda", sumber_judul: "Beranda", ref_tipe: "DEMO", ref_id: "demo-1", dibuat_oleh: "demo-usr-admin", dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-ntf-2", tipe: "warning", kategori: "bank", judul: "Piutang Jatuh Tempo Simulasi", pesan: "Ada beberapa faktur Desember dengan saldo piutang berjalan.", sumber_path: "/piutang", sumber_judul: "Piutang", ref_tipe: "SALE", ref_id: "demo-pj-50", dibuat_oleh: "demo-usr-manager", dibuat_pada: "2026-12-25T09:00:00.000Z", diperbarui_pada: "2026-12-25T09:00:00.000Z" },
    { id: "demo-ntf-3", tipe: "success", kategori: "toast", judul: "SPK Siap Diambil", pesan: "Beberapa SPK produksi minggu ini sudah siap diambil pelanggan.", sumber_path: "/produksi/pengambilan", sumber_judul: "Pengambilan", ref_tipe: "SPK", ref_id: "demo-spk-1", dibuat_oleh: "demo-usr-operator", dibuat_pada: "2026-12-27T11:00:00.000Z", diperbarui_pada: "2026-12-27T11:00:00.000Z" },
  ];
  const notifikasi_pengguna = [
    { id: "demo-ntfp-1", notifikasi_id: "demo-ntf-1", pengguna_id: "demo-usr-viewer", dibaca_status: false, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-ntfp-2", notifikasi_id: "demo-ntf-2", pengguna_id: "demo-usr-viewer", dibaca_status: false, dibuat_pada: NOW, diperbarui_pada: NOW },
    { id: "demo-ntfp-3", notifikasi_id: "demo-ntf-3", pengguna_id: "demo-usr-viewer", dibaca_status: true, dibaca_pada: NOW, dibuat_pada: NOW, diperbarui_pada: NOW },
  ];

  const audit_log = [
    { id: "00000000-0000-4000-8000-000000000001", user_id: "demo-usr-admin", action: "close_period", resource_type: "accounting_periods", resource_id: "demo-per-202611", details: { periode: "2026-11", simulasi: true }, created_at: "2026-12-02T17:00:00.000Z" },
    { id: "00000000-0000-4000-8000-000000000002", user_id: "demo-usr-manager", action: "post_stock_opname", resource_type: "stock_opnames", resource_id: "demo-opn-2", details: { delta_qty: -2, simulasi: true }, created_at: "2026-11-28T16:30:00.000Z" },
    { id: "00000000-0000-4000-8000-000000000003", user_id: "demo-usr-admin", action: "post_payroll", resource_type: "proses_gaji", resource_id: "demo-pgaji-202611", details: { periode: "2026-11", simulasi: true }, created_at: "2026-11-30T15:00:00.000Z" },
  ];

  // Papan kerja Senin.com (teks saja, tanpa lampiran berkas, 14 postingan variatif)
  const senin_ruang = [
    {
      id: "demo-ruang-order",
      nama: "Order & CS",
      privat: false,
      anggota_json: "[]",
      dibuat_oleh: "demo-usr-admin",
      dibuat_pada: "2026-12-01T08:00:00.000Z",
      diperbarui_pada: "2026-12-01T08:00:00.000Z",
    },
    {
      id: "demo-ruang-desain",
      nama: "Desain & Pracetak",
      privat: false,
      anggota_json: "[]",
      dibuat_oleh: "demo-usr-manager",
      dibuat_pada: "2026-12-01T08:05:00.000Z",
      diperbarui_pada: "2026-12-01T08:05:00.000Z",
    },
    {
      id: "demo-ruang-produksi",
      nama: "Produksi & Finishing",
      privat: false,
      anggota_json: "[]",
      dibuat_oleh: "demo-usr-manager",
      dibuat_pada: "2026-12-01T08:10:00.000Z",
      diperbarui_pada: "2026-12-01T08:10:00.000Z",
    },
    {
      id: "demo-ruang-manajemen",
      nama: "Evaluasi Manajemen",
      privat: true,
      anggota_json: JSON.stringify([
        "demo-usr-admin",
        "demo-usr-manager",
        "demo-usr-viewer",
      ]),
      dibuat_oleh: "demo-usr-admin",
      dibuat_pada: "2026-12-01T08:15:00.000Z",
      diperbarui_pada: "2026-12-01T08:15:00.000Z",
    },
  ];

  const senin_aktivitas = [];
  let seninSeq = 0;
  function pushSeninAksi({ id, ruang_id, kiriman_id, oleh, waktu, muatan }) {
    seninSeq += 1;
    const aksiKolom =
      muatan.aksi === "atur" && muatan.arsip ? "arsip" : muatan.aksi;
    senin_aktivitas.push({
      id: id || `demo-senin-akt-${String(seninSeq).padStart(3, "0")}`,
      urutan: seninSeq,
      ruang_id,
      kiriman_id,
      aksi: aksiKolom,
      muatan_json: JSON.stringify(muatan),
      dibuat_oleh: oleh,
      dibuat_pada: waktu,
      diperbarui_pada: waktu,
    });
  }

  const seninPosts = [
    // 1. Arsip + Selesai + Internal (Umum)
    {
      id: "demo-senin-01",
      ruang: "umum",
      pembuat: "demo-usr-admin",
      waktu: "2026-12-22T09:00:00.000Z",
      bersama: false,
      judul: "Pengumuman Libur Operasional Natal 25 Desember 2026",
      isi: "Studio tutup pada 25 Desember dan kembali buka normal tanggal 26 Desember pukul 08.30 WIB. Pastikan seluruh pesanan kilat sudah diserahkan sebelum pukul 17.00 tanggal 24.",
      warna: "putih",
      saluran: "internal",
      prioritas: "normal",
      tenggat: "2026-12-24",
      tugas: ["demo-usr-admin"],
      daftar: [],
      pilihan: [],
      kontakNama: "",
      kontakInfo: "",
      events: [
        {
          oleh: "demo-usr-manager",
          waktu: "2026-12-22T09:20:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-01",
            isi: "Siap @admin.simulasi, jadwal serah terima pelanggan sudah diinformasikan lewat kasir.",
            lampiran: [],
          },
        },
        {
          oleh: "demo-usr-admin",
          waktu: "2026-12-26T08:30:00.000Z",
          muatan: {
            aksi: "atur",
            id: "demo-senin-01",
            status: "Selesai",
            arsip: true,
          },
        },
      ],
      dibacaDemo: true,
    },
    // 2. Selesai + Internal + Warna hex kustom (Umum)
    {
      id: "demo-senin-02",
      ruang: "umum",
      pembuat: "demo-usr-manager",
      waktu: "2026-12-24T10:15:00.000Z",
      bersama: true,
      judul: "Rekap Stok Opname Kertas Art Carton 260g & Flexi 340g",
      isi: "Hasil hitung fisik gudang akhir bulan bersama @admin.simulasi sudah dicocokkan dengan kartu stok. Selisih 2 lembar Art Carton akibat uji cetak sudah dicatat di menu Opname Stok.",
      warna: "#14b8a6",
      saluran: "internal",
      prioritas: "normal",
      tenggat: "2026-12-27",
      tugas: ["demo-usr-manager", "demo-usr-admin"],
      daftar: [
        "Hitung fisik rak kertas A3+ & Art Carton",
        "Ukur sisa roll Flexi Korea 340g & Vinyl",
        "Input penyesuaian di menu Opname Stok",
      ],
      pilihan: [],
      kontakNama: "",
      kontakInfo: "",
      events: [
        { oleh: "demo-usr-manager", waktu: "2026-12-24T13:00:00.000Z", muatan: { aksi: "centang", id: "demo-senin-02", indeks: 0, nilai: true } },
        { oleh: "demo-usr-operator", waktu: "2026-12-24T14:10:00.000Z", muatan: { aksi: "centang", id: "demo-senin-02", indeks: 1, nilai: true } },
        { oleh: "demo-usr-admin", waktu: "2026-12-26T10:30:00.000Z", muatan: { aksi: "centang", id: "demo-senin-02", indeks: 2, nilai: true } },
        {
          oleh: "demo-usr-admin",
          waktu: "2026-12-26T10:35:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-02",
            isi: "Data opname sudah diverifikasi. Stok aman untuk antrean minggu akhir tahun.",
            lampiran: [],
          },
        },
        { oleh: "demo-usr-manager", waktu: "2026-12-26T10:40:00.000Z", muatan: { aksi: "atur", id: "demo-senin-02", status: "Selesai" } },
      ],
      dibacaDemo: true,
    },
    // 3. Selesai + WhatsApp + Checklist lengkap (Order & CS)
    {
      id: "demo-senin-03",
      ruang: "demo-ruang-order",
      pembuat: "demo-usr-kasir",
      waktu: "2026-12-26T09:10:00.000Z",
      bersama: false,
      judul: "Stiker Label Botol Vinyl Tahan Air 1.000 pcs — Jus Segar",
      isi: "Repeat order stiker vinyl glossy cutting kiss-cut ukuran 6×8 cm untuk botol 250 ml. Pelanggan minta warna hijau daun sedikit lebih cerah dari cetakan bulan lalu.",
      warna: "hijau",
      saluran: "whatsapp",
      prioritas: "normal",
      tenggat: "2026-12-27",
      tugas: ["demo-usr-kasir", "demo-usr-operator"],
      daftar: [
        "Cek ulang file repeat order & ukuran 6×8 cm",
        "Cetak & kiss-cut vinyl glossy 1.000 pcs",
        "Kabari pelanggan & serahkan pesanan",
      ],
      pilihan: [],
      kontakNama: "Mbak Nita (Jus Segar)",
      kontakInfo: "0819-0000-4452 (WA)",
      events: [
        { oleh: "demo-usr-kasir", waktu: "2026-12-26T09:30:00.000Z", muatan: { aksi: "centang", id: "demo-senin-03", indeks: 0, nilai: true } },
        { oleh: "demo-usr-operator", waktu: "2026-12-26T15:20:00.000Z", muatan: { aksi: "centang", id: "demo-senin-03", indeks: 1, nilai: true } },
        { oleh: "demo-usr-kasir", waktu: "2026-12-27T11:05:00.000Z", muatan: { aksi: "centang", id: "demo-senin-03", indeks: 2, nilai: true } },
        {
          oleh: "demo-usr-kasir",
          waktu: "2026-12-27T11:10:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-03",
            isi: "Pesanan sudah diambil kurir pelanggan dan lunas lewat transfer.",
            lampiran: [],
          },
        },
        { oleh: "demo-usr-kasir", waktu: "2026-12-27T11:12:00.000Z", muatan: { aksi: "atur", id: "demo-senin-03", status: "Selesai" } },
      ],
      dibacaDemo: true,
    },
    // 4. Selesai + Datang Langsung + Checklist lengkap (Produksi & Finishing)
    {
      id: "demo-senin-04",
      ruang: "demo-ruang-produksi",
      pembuat: "demo-usr-operator",
      waktu: "2026-12-26T13:00:00.000Z",
      bersama: false,
      judul: "Roll-Up Banner 80×200 cm (4 Unit) — Seminar Kampus",
      isi: "Cetak bahan Albatros laminasi doff + pasang ke rangka aluminium 80×200 cm. Pastikan tas kanvas tiap rangka lengkap sebelum diserahkan ke panitia.",
      warna: "kuning",
      saluran: "datang_langsung",
      prioritas: "normal",
      tenggat: "2026-12-28",
      tugas: ["demo-usr-operator", "demo-usr-kasir"],
      daftar: [
        "Cetak Albatros 80×200 cm (4 desain berbeda)",
        "Laminasi dingin doff anti silau",
        "Pasang rangka roll-up & uji tarik pegas",
        "Serah terima di meja kasir",
      ],
      pilihan: [],
      kontakNama: "Panitia BEM Informatika",
      kontakInfo: "0821-0000-6610",
      events: [
        { oleh: "demo-usr-operator", waktu: "2026-12-26T15:00:00.000Z", muatan: { aksi: "centang", id: "demo-senin-04", indeks: 0, nilai: true } },
        { oleh: "demo-usr-operator", waktu: "2026-12-26T16:15:00.000Z", muatan: { aksi: "centang", id: "demo-senin-04", indeks: 1, nilai: true } },
        { oleh: "demo-usr-operator", waktu: "2026-12-27T09:30:00.000Z", muatan: { aksi: "centang", id: "demo-senin-04", indeks: 2, nilai: true } },
        {
          oleh: "demo-usr-operator",
          waktu: "2026-12-27T09:40:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-04",
            isi: "@kasir.simulasi 4 unit sudah siap di rak pengambilan depan.",
            lampiran: [],
          },
        },
        { oleh: "demo-usr-kasir", waktu: "2026-12-27T14:20:00.000Z", muatan: { aksi: "centang", id: "demo-senin-04", indeks: 3, nilai: true } },
        {
          oleh: "demo-usr-kasir",
          waktu: "2026-12-27T14:25:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-04",
            isi: "Sudah diambil panitia jam 14.15 WIB, hasil cetak cocok semua.",
            lampiran: [],
          },
        },
        { oleh: "demo-usr-kasir", waktu: "2026-12-27T14:26:00.000Z", muatan: { aksi: "atur", id: "demo-senin-04", status: "Selesai" } },
      ],
      dibacaDemo: true,
    },
    // 5. Ruang Privat + Polling + Dikerjakan + Segera + Sebutan @demo.pengunjung
    {
      id: "demo-senin-05",
      ruang: "demo-ruang-manajemen",
      pembuat: "demo-usr-admin",
      waktu: "2026-12-27T10:00:00.000Z",
      bersama: true,
      judul: "Evaluasi Promo Paket UMKM Januari 2027",
      isi: "Halo @manajer.simulasi dan @demo.pengunjung, mohon bantu pilih skema promo awal tahun yang paling menarik untuk pelanggan UMKM sebelum materi promosi kita cetak minggu depan.",
      warna: "#6366f1",
      saluran: "internal",
      prioritas: "segera",
      tenggat: "2027-01-02",
      tugas: ["demo-usr-admin", "demo-usr-manager"],
      daftar: [],
      pilihan: [
        "Diskon 10% cetak spanduk di atas 10 m²",
        "Gratis jasa layout untuk order brosur 1 rim",
        "Paket bundling X-Banner + 500 kartu nama",
      ],
      kontakNama: "",
      kontakInfo: "",
      events: [
        { oleh: "demo-usr-admin", waktu: "2026-12-27T10:05:00.000Z", muatan: { aksi: "pilih", id: "demo-senin-05", indeks: 2 } },
        { oleh: "demo-usr-manager", waktu: "2026-12-27T11:30:00.000Z", muatan: { aksi: "pilih", id: "demo-senin-05", indeks: 2 } },
        {
          oleh: "demo-usr-manager",
          waktu: "2026-12-27T11:35:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-05",
            isi: "Paket bundling margin-nya paling sehat dan mudah ditawarkan kasir ke pelanggan baru.",
            lampiran: [],
          },
        },
        { oleh: "demo-usr-admin", waktu: "2026-12-27T11:40:00.000Z", muatan: { aksi: "atur", id: "demo-senin-05", status: "Dikerjakan" } },
      ],
      dibacaDemo: true,
    },
    // 6. Belum Dimulai + Telepon + Normal + Belum Diambil (Desain & Pracetak)
    {
      id: "demo-senin-06",
      ruang: "demo-ruang-desain",
      pembuat: "demo-usr-kasir",
      waktu: "2026-12-27T13:20:00.000Z",
      bersama: false,
      judul: "Desain Ulang Daftar Menu A3 Laminasi Doff — Warung Nusantara",
      isi: "Pelanggan menelepon ingin merapikan daftar menu lama dengan penambahan 6 menu minuman baru serta pembaruan harga. Cetak 12 lembar Art Carton 310g bolak-balik laminasi doff.",
      warna: "ungu",
      saluran: "telepon",
      prioritas: "normal",
      tenggat: "2027-01-03",
      tugas: [],
      daftar: [
        "Ketik ulang daftar menu & harga baru",
        "Kirim pratinjau layout untuk ACC pelanggan",
        "Cetak A3+ bolak-balik & laminasi doff",
      ],
      pilihan: [],
      kontakNama: "Pak Dedi (Warung Nusantara)",
      kontakInfo: "022-0000-9102",
      events: [],
      dibacaDemo: false,
    },
    // 7. Menunggu + Email + Normal + Warna merah + Tugas Saya (Desain & Pracetak)
    {
      id: "demo-senin-07",
      ruang: "demo-ruang-desain",
      pembuat: "demo-usr-manager",
      waktu: "2026-12-27T15:10:00.000Z",
      bersama: false,
      judul: "Revisi Warna Logo Kartu Nama — PT Sinar Abadi (5 Box)",
      isi: "File CMYK terbaru sudah dikirim balik ke klien karena biru navy di desain awal terlalu gelap saat uji cetak. Mohon @kasir.simulasi bantu follow-up ACC warna hari ini sebelum masuk antrean potong.",
      warna: "merah",
      saluran: "email",
      prioritas: "normal",
      tenggat: "2026-12-31",
      tugas: ["demo-usr-kasir", "demo-usr-viewer"],
      daftar: [
        "Sesuaikan profil warna CMYK biru navy",
        "Cetak dummy 1 lembar untuk foto konfirmasi",
        "Tunggu balasan ACC email dari klien",
        "Cetak 5 box & potong sudut rounded",
      ],
      pilihan: [],
      kontakNama: "Bapak Teguh (PT Sinar Abadi)",
      kontakInfo: "teguh@sinarabadi.example",
      events: [
        { oleh: "demo-usr-manager", waktu: "2026-12-27T15:40:00.000Z", muatan: { aksi: "centang", id: "demo-senin-07", indeks: 0, nilai: true } },
        { oleh: "demo-usr-operator", waktu: "2026-12-27T16:05:00.000Z", muatan: { aksi: "centang", id: "demo-senin-07", indeks: 1, nilai: true } },
        {
          oleh: "demo-usr-kasir",
          waktu: "2026-12-27T16:25:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-07",
            isi: "Foto hasil dummy sudah dibalas lewat email, menunggu konfirmasi dari bagian marketing klien.",
            lampiran: [],
          },
        },
        { oleh: "demo-usr-manager", waktu: "2026-12-27T16:30:00.000Z", muatan: { aksi: "atur", id: "demo-senin-07", status: "Menunggu" } },
      ],
      dibacaDemo: true,
    },
    // 8. Dikerjakan + Internal + Segera + Checklist 2/5 (Produksi & Finishing)
    {
      id: "demo-senin-08",
      ruang: "demo-ruang-produksi",
      pembuat: "demo-usr-operator",
      waktu: "2026-12-28T07:45:00.000Z",
      bersama: true,
      judul: "Perawatan Printhead Mesin Indoor & Kalibrasi Warna",
      isi: "Pembersihan rutin sebelum batch cetak poster pameran minggu ini. @operator.simulasi catat sisa tinta Cyan dan Magenta di catatan harian setelah kalibrasi selesai.",
      warna: "putih",
      saluran: "internal",
      prioritas: "segera",
      tenggat: "2026-12-29",
      tugas: ["demo-usr-operator"],
      daftar: [
        "Nozzle check semua saluran CMYK",
        "Bersihkan wiper & capping station",
        "Cek stok tinta botol cadangan",
        "Uji cetak gradasi warna kulit",
        "Catat hasil pemeliharaan di log mesin",
      ],
      pilihan: [],
      kontakNama: "",
      kontakInfo: "",
      events: [
        { oleh: "demo-usr-operator", waktu: "2026-12-28T08:05:00.000Z", muatan: { aksi: "centang", id: "demo-senin-08", indeks: 0, nilai: true } },
        { oleh: "demo-usr-operator", waktu: "2026-12-28T08:25:00.000Z", muatan: { aksi: "centang", id: "demo-senin-08", indeks: 1, nilai: true } },
        { oleh: "demo-usr-operator", waktu: "2026-12-28T08:30:00.000Z", muatan: { aksi: "atur", id: "demo-senin-08", status: "Dikerjakan" } },
        {
          oleh: "demo-usr-operator",
          waktu: "2026-12-28T08:35:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-08",
            isi: "Nozzle check sudah rapat 100%, tinta Magenta tinggal 35% — mohon @manajer.simulasi siapkan PO isi ulang.",
            lampiran: [],
          },
        },
      ],
      dibacaDemo: true,
    },
    // 9. Belum Dimulai + WhatsApp + Normal + Belum Diambil (Order & CS)
    {
      id: "demo-senin-09",
      ruang: "demo-ruang-order",
      pembuat: "demo-usr-kasir",
      waktu: "2026-12-28T08:50:00.000Z",
      bersama: false,
      judul: "Tanya Harga & Sampel Kertas Undangan Hardcover 300 pcs",
      isi: "Calon pelanggan menanyakan perbandingan harga kertas Jasmine vs Linen untuk undangan hardcover + foil emas. Rencana mau mampir lihat sampel bahan besok siang.",
      warna: "hijau",
      saluran: "whatsapp",
      prioritas: "normal",
      tenggat: "2027-01-04",
      tugas: [],
      daftar: [
        "Hitung estimasi harga Jasmine & Linen (300 pcs)",
        "Siapkan buku sampel kertas di meja depan",
        "Kirim penawaran resmi via menu Penawaran",
      ],
      pilihan: [],
      kontakNama: "Rani & Dimas",
      kontakInfo: "0857-0000-1920 (WA)",
      events: [
        {
          oleh: "demo-usr-kasir",
          waktu: "2026-12-28T09:05:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-09",
            isi: "Sudah dibalas kisaran harga awal, menunggu konfirmasi jam kunjungan besok.",
            lampiran: [],
          },
        },
      ],
      dibacaDemo: true,
    },
    // 10. Menunggu + Telepon + Segera + Checklist (Order & CS)
    {
      id: "demo-senin-10",
      ruang: "demo-ruang-order",
      pembuat: "demo-usr-manager",
      waktu: "2026-12-28T09:30:00.000Z",
      bersama: false,
      judul: "Neon Box Akrilik 120×60 cm + Pemasangan — Apotek Nusantara",
      isi: "Permintaan paket maklon rangka besi hollow + akrilik susu 3 mm + stiker backlit UV + lampu LED modul. Saat ini menunggu konfirmasi DP 50% dan izin titik pasang di ruko.",
      warna: "ungu",
      saluran: "telepon",
      prioritas: "segera",
      tenggat: "2027-01-05",
      tugas: ["demo-usr-manager", "demo-usr-kasir"],
      daftar: [
        "Survey ukuran & foto titik pasang ruko",
        "Kirim penawaran harga + mockup ukuran 120×60 cm",
        "Konfirmasi DP 50% sebelum produksi rangka",
        "Koordinasi vendor maklon & jadwal pasang",
      ],
      pilihan: [],
      kontakNama: "Pak Hendra (Apotek Nusantara)",
      kontakInfo: "022-0000-7744",
      events: [
        { oleh: "demo-usr-manager", waktu: "2026-12-28T09:45:00.000Z", muatan: { aksi: "centang", id: "demo-senin-10", indeks: 0, nilai: true } },
        { oleh: "demo-usr-kasir", waktu: "2026-12-28T10:10:00.000Z", muatan: { aksi: "centang", id: "demo-senin-10", indeks: 1, nilai: true } },
        {
          oleh: "demo-usr-manager",
          waktu: "2026-12-28T10:20:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-10",
            isi: "Pak Hendra sedang diskusi dengan pengelola ruko, kabar final dijanjikan besok pagi.",
            lampiran: [],
          },
        },
        { oleh: "demo-usr-manager", waktu: "2026-12-28T10:22:00.000Z", muatan: { aksi: "atur", id: "demo-senin-10", status: "Menunggu" } },
      ],
      dibacaDemo: false,
    },
    // 11. Polling + Pinned + Internal + Belum Dimulai (Umum)
    {
      id: "demo-senin-11",
      ruang: "umum",
      pembuat: "demo-usr-admin",
      waktu: "2026-12-28T10:30:00.000Z",
      bersama: true,
      judul: "Voting Jadwal Lembur Persiapan Pesanan Tahun Baru",
      isi: "Halo tim @manajer.simulasi @kasir.simulasi @operator.simulasi, antrean cetak kalender & spanduk akhir tahun cukup padat. Pilih jadwal tambahan yang paling nyaman supaya beban kerja tetap seimbang.",
      warna: "putih",
      saluran: "internal",
      prioritas: "segera",
      tenggat: "2026-12-30",
      tugas: ["demo-usr-admin", "demo-usr-manager"],
      daftar: [],
      pilihan: [
        "Rabu 30 Des (17.00–20.00 WIB)",
        "Kamis 31 Des (08.00–13.00 WIB)",
        "Bagi 2 shift pendek (pagi & sore)",
      ],
      kontakNama: "",
      kontakInfo: "",
      events: [
        { oleh: "demo-usr-admin", waktu: "2026-12-28T10:32:00.000Z", muatan: { aksi: "atur", id: "demo-senin-11", semat: true } },
        { oleh: "demo-usr-admin", waktu: "2026-12-28T10:35:00.000Z", muatan: { aksi: "pilih", id: "demo-senin-11", indeks: 0 } },
        { oleh: "demo-usr-manager", waktu: "2026-12-28T10:42:00.000Z", muatan: { aksi: "pilih", id: "demo-senin-11", indeks: 2 } },
        { oleh: "demo-usr-kasir", waktu: "2026-12-28T10:50:00.000Z", muatan: { aksi: "pilih", id: "demo-senin-11", indeks: 2 } },
        { oleh: "demo-usr-operator", waktu: "2026-12-28T11:05:00.000Z", muatan: { aksi: "pilih", id: "demo-senin-11", indeks: 0 } },
        {
          oleh: "demo-usr-kasir",
          waktu: "2026-12-28T10:55:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-11",
            isi: "Kalau dibagi 2 shift, meja kasir bisa tetap melayani pengambilan sampai sore tanpa terlalu capek.",
            lampiran: [],
          },
        },
      ],
      dibacaDemo: true,
    },
    // 12. Dikerjakan + Datang Langsung + Mendesak + Checklist 3/4 (Produksi & Finishing)
    {
      id: "demo-senin-12",
      ruang: "demo-ruang-produksi",
      pembuat: "demo-usr-kasir",
      waktu: "2026-12-28T11:15:00.000Z",
      bersama: false,
      judul: "X-Banner + Stiker Kemasan 500 pcs — Toko Roti Harmoni",
      isi: "Pesanan langsung untuk bazar akhir tahun. 2 unit X-Banner 60×160 cm bahan Albatros + 500 stiker bulat diameter 5 cm. Pelanggan berencana ambil pukul 16.00 WIB.",
      warna: "kuning",
      saluran: "datang_langsung",
      prioritas: "mendesak",
      tenggat: "2026-12-29",
      tugas: ["demo-usr-operator"],
      daftar: [
        "Cetak 2 lembar X-Banner 60×160 cm",
        "Pasang mata ayam & rangka fiber X-Banner",
        "Cetak & die-cut stiker bulat 500 pcs",
        "Kemas rapi & hubungi pelanggan siap ambil",
      ],
      pilihan: [],
      kontakNama: "Ibu Lilis (Toko Roti Harmoni)",
      kontakInfo: "0813-0000-8821",
      events: [
        { oleh: "demo-usr-operator", waktu: "2026-12-28T11:25:00.000Z", muatan: { aksi: "atur", id: "demo-senin-12", status: "Dikerjakan" } },
        { oleh: "demo-usr-operator", waktu: "2026-12-28T12:10:00.000Z", muatan: { aksi: "centang", id: "demo-senin-12", indeks: 0, nilai: true } },
        { oleh: "demo-usr-operator", waktu: "2026-12-28T12:40:00.000Z", muatan: { aksi: "centang", id: "demo-senin-12", indeks: 1, nilai: true } },
        { oleh: "demo-usr-operator", waktu: "2026-12-28T13:30:00.000Z", muatan: { aksi: "centang", id: "demo-senin-12", indeks: 2, nilai: true } },
        {
          oleh: "demo-usr-operator",
          waktu: "2026-12-28T13:35:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-12",
            isi: "X-Banner dan stiker selesai dipotong, tinggal dikemas plastik bening lalu diserahkan ke @kasir.simulasi.",
            lampiran: [],
          },
        },
      ],
      dibacaDemo: true,
    },
    // 13. Belum Dimulai + Email + Segera + Belum Diambil (Desain & Pracetak)
    {
      id: "demo-senin-13",
      ruang: "demo-ruang-desain",
      pembuat: "demo-usr-kasir",
      waktu: "2026-12-28T13:45:00.000Z",
      bersama: false,
      judul: "Brosur A5 Lipat 3 — Klinik Sehat Mandiri (2.000 lbr)",
      isi: "Klien mengirim naskah promo pemeriksaan kesehatan awal tahun via email. Bahan Art Paper 150g cetak 2 sisi full color, finishing lipat 3 rapi. Butuh cek bleed 3 mm sebelum masuk plat.",
      warna: "biru",
      saluran: "email",
      prioritas: "segera",
      tenggat: "2027-01-02",
      tugas: [],
      daftar: [
        "Periksa resolusi gambar & margin bleed 3 mm",
        "Balas email konfirmasi harga & estimasi selesai",
        "Cetak 2.000 lembar Art Paper 150g bolak-balik",
        "Finishing lipat 3 & kemas per 250 lembar",
      ],
      pilihan: [],
      kontakNama: "Klinik Sehat Mandiri",
      kontakInfo: "procurement@kliniksehat.example",
      events: [
        {
          oleh: "demo-usr-manager",
          waktu: "2026-12-28T14:05:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-13",
            isi: "Siapa yang senggang di tim pracetak boleh langsung klik Ambil & Kerjakan ya.",
            lampiran: [],
          },
        },
      ],
      dibacaDemo: false,
    },
    // 14. Pinned + Mendesak + WhatsApp + Dikerjakan + Tugas Saya + Sebutan @demo.pengunjung (Order & CS)
    {
      id: "demo-senin-14",
      ruang: "demo-ruang-order",
      pembuat: "demo-usr-kasir",
      waktu: "2026-12-28T14:30:00.000Z",
      bersama: true,
      judul: "Cetak Kilat Spanduk Grand Opening Kopi Senja (3×1 m, 4 pcs)",
      isi: "Order masuk via WhatsApp untuk pembukaan cabang baru besok pagi! Bahan Flexi Korea 340g, finishing lipat keliling + mata ayam tiap 50 cm. @operator.simulasi & @demo.pengunjung mohon prioritaskan setelah batch stiker selesai.",
      warna: "hijau",
      saluran: "whatsapp",
      prioritas: "mendesak",
      tenggat: "2026-12-30",
      tugas: ["demo-usr-operator", "demo-usr-viewer"],
      daftar: [
        "Periksa ukuran 3×1 m & teks promo tidak terpotong",
        "Konfirmasi harga & DP transfer dari Kopi Senja",
        "Cetak Flexi Korea 340g (4 lembar) + mata ayam",
        "Kabari pelanggan & kirim foto hasil cetak via WA",
      ],
      pilihan: [],
      kontakNama: "Kopi Senja Bersama",
      kontakInfo: "0812-0000-3411 (WA)",
      events: [
        { oleh: "demo-usr-kasir", waktu: "2026-12-28T14:32:00.000Z", muatan: { aksi: "atur", id: "demo-senin-14", semat: true, status: "Dikerjakan" } },
        { oleh: "demo-usr-kasir", waktu: "2026-12-28T14:40:00.000Z", muatan: { aksi: "centang", id: "demo-senin-14", indeks: 0, nilai: true } },
        { oleh: "demo-usr-kasir", waktu: "2026-12-28T14:55:00.000Z", muatan: { aksi: "centang", id: "demo-senin-14", indeks: 1, nilai: true } },
        {
          oleh: "demo-usr-kasir",
          waktu: "2026-12-28T15:00:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-14",
            isi: "DP 50% sudah masuk via transfer, bisa langsung masuk antrean cetak mesin outdoor.",
            lampiran: [],
          },
        },
        {
          oleh: "demo-usr-operator",
          waktu: "2026-12-28T15:10:00.000Z",
          muatan: {
            aksi: "komentar",
            id: "demo-senin-14",
            isi: "Siap @kasir.simulasi, roll Flexi 340g sudah terpasang, estimasi selesai cetak dan mata ayam jam 16.45 WIB.",
            lampiran: [],
          },
        },
      ],
      dibacaDemo: false,
    },
  ];

  for (const post of seninPosts) {
    pushSeninAksi({
      id: `${post.id}-buat`,
      ruang_id: post.ruang,
      kiriman_id: post.id,
      oleh: post.pembuat,
      waktu: post.waktu,
      muatan: {
        aksi: "buat",
        ruang: post.ruang,
        bersama: post.bersama,
        judul: post.judul,
        isi: post.isi,
        warna: post.warna,
        tenggat: post.tenggat,
        tugas: post.tugas,
        daftar: post.daftar,
        pilihan: post.pilihan,
        lampiran: [],
        saluran: post.saluran,
        prioritas: post.prioritas,
        kontakNama: post.kontakNama,
        kontakInfo: post.kontakInfo,
      },
    });
    for (const ev of post.events) {
      pushSeninAksi({
        ruang_id: post.ruang,
        kiriman_id: post.id,
        oleh: ev.oleh,
        waktu: ev.waktu,
        muatan: ev.muatan,
      });
    }
    if (post.dibacaDemo) {
      pushSeninAksi({
        id: `${post.id}-baca-demo`,
        ruang_id: post.ruang,
        kiriman_id: post.id,
        oleh: "demo-usr-viewer",
        waktu: "2026-12-28T16:00:00.000Z",
        muatan: { aksi: "baca", id: post.id },
      });
    }
  }

  const barang = barangDefs.map((b) => {
    const st = stockState.get(b.id);
    return {
      id: b.id, nama: b.nama, deskripsi: b.deskripsi,
      kategori_id: b.kategori_id, subkategori_id: b.subkategori_id,
      satuan_dasar: b.satuan_dasar, spesifikasi: b.spesifikasi,
      jumlah_stok: b.lacak_inventori_status ? Number(st.qty.toFixed(4)) : 0,
      average_cost_per_base_unit: roundMoney(st.avg),
      level_stok_minimum: b.level_stok_minimum,
      lacak_inventori_status: b.lacak_inventori_status,
      butuh_dimensi_status: b.butuh_dimensi_status,
      roll_inventory_status: b.roll_inventory_status,
      muncul_di_pos_status: b.muncul_di_pos_status,
      frekuensi_terjual: b.populer ? 18 : 6,
      dibuat_pada: NOW, diperbarui_pada: NOW,
    };
  });

  return {
    pengaturan_toko,
    profil,
    kredensial,
    peran_pegawai,
    pegawai,
    komponen_kompensasi,
    finance_category_definitions,
    rumus_buku_kas,
    accounting_periods,
    kategori_barang,
    subkategori_barang,
    satuan_barang,
    spesifikasi_cepat_barang,
    opsi_finishing,
    pelanggan,
    vendor,
    barang,
    harga_barang_satuan,
    barang_komponen,
    katalog_maklon,
    barang_roll_variants,
    nsfp_pool,
    purchase_orders,
    purchase_order_items,
    pembelian,
    item_pembelian,
    hutang_pembelian,
    pelunasan_hutang,
    penawaran,
    item_penawaran,
    keranjang_tersimpan,
    penjualan,
    item_penjualan,
    biaya_tambahan_penjualan,
    piutang_penjualan,
    pelunasan_piutang,
    order_produksi,
    item_produksi,
    item_finishing,
    production_material_consumptions,
    surat_jalan,
    item_surat_jalan,
    retur_penjualan,
    item_retur_penjualan,
    retur_pembelian,
    item_retur_pembelian,
    stock_opnames,
    stock_opname_items,
    inventory_movements,
    pinjaman_karyawan,
    proses_gaji,
    slip_gaji,
    keuangan,
    transaksi_terhitung,
    laporan_bulanan,
    notifikasi,
    notifikasi_pengguna,
    audit_log,
    senin_ruang,
    senin_aktivitas,
  };
}

/**
 * Bangun SQL idempotent yang hanya menargetkan `"demo".*`.
 */
export function buildDemoSeedSql(dataset = buildDemoDataset(), schema = DEMO_SCHEMA) {
  assertDemoSchemaOnly(schema);
  const tableOrder = Object.keys(dataset);
  const lines = [
    "-- Dataset demo deterministik untuk skema `demo` gemiprint.",
    "-- Dihasilkan oleh scripts/seed-demo-dataset.mjs — JANGAN edit manual.",
    "-- Hanya menargetkan skema `demo`; tidak pernah menyentuh `public`.",
    "",
    "BEGIN;",
    "SET LOCAL search_path = demo;",
    "",
    "-- Bersihkan hanya tabel di skema `demo` (urutan balik untuk FK).",
  ];

  for (const table of [...tableOrder].reverse()) {
    lines.push(`DELETE FROM "demo"."${table}";`);
  }
  lines.push("");

  for (const table of tableOrder) {
    const rows = dataset[table];
    if (!Array.isArray(rows) || rows.length === 0) continue;
    lines.push(`-- ${table} (${rows.length} baris)`);
    // Kelompokkan baris berdasarkan susunan kolom agar INSERT multi-baris jauh lebih ringkas dan cepat.
    const groups = new Map();
    for (const row of rows) {
      const cols = Object.keys(row);
      const sig = cols.join(",");
      if (!groups.has(sig)) groups.set(sig, { cols, items: [] });
      groups.get(sig).items.push(row);
    }
    for (const { cols, items } of groups.values()) {
      const colList = cols.map((c) => `"${c}"`).join(", ");
      const values = items
        .map((row) => `(${cols.map((c) => sqlLiteral(row[c])).join(", ")})`)
        .join(",\n  ");
      lines.push(`INSERT INTO "demo"."${table}" (${colList}) VALUES\n  ${values};`);
    }
    lines.push("");
  }

  lines.push("COMMIT;");
  lines.push("");
  return lines.join("\n");
}

async function main() {
  const args = process.argv.slice(2);
  const writeSql = args.includes("--write-sql");
  const apply = args.includes("--apply");
  const confirmed = args.includes("--confirm-demo-only");

  assertDemoSchemaOnly(DEMO_SCHEMA);
  const dataset = buildDemoDataset();
  const sql = buildDemoSeedSql(dataset, DEMO_SCHEMA);

  const outPath = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../supabase/seed-demo.sql",
  );

  if (writeSql || !apply) {
    fs.writeFileSync(outPath, sql, "utf8");
    const totalRows = Object.values(dataset).reduce((s, r) => s + r.length, 0);
    console.log(
      `Berhasil menulis ${outPath} (${Object.keys(dataset).length} tabel, ${totalRows} baris fiktif).`,
    );
  }

  if (apply) {
    if (!confirmed) {
      console.error(
        "Ditolak: tambahkan flag --confirm-demo-only untuk menerapkan seed ke skema demo.",
      );
      process.exit(1);
    }
    const dbUrl = process.env.DEMO_DATABASE_URL || process.env.DATABASE_URL;
    if (!dbUrl) {
      console.error("DEMO_DATABASE_URL atau DATABASE_URL wajib diisi untuk --apply.");
      process.exit(1);
    }
    const { Client } = await import("pg");
    const client = new Client({ connectionString: dbUrl });
    await client.connect();
    try {
      await client.query(sql);
      console.log("Berhasil menerapkan dataset demo ke skema `demo`.");
    } finally {
      await client.end();
    }
  }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main().catch((err) => {
    console.error("Gagal menjalankan seed demo:", err);
    process.exit(1);
  });
}
