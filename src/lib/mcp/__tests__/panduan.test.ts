import { panduanUntukPeran } from "../panduan";

describe("panduanUntukPeran", () => {
  it("memberikan alur kerja lengkap dan skema bagi Admin dan Manajer", () => {
    for (const role of ["admin", "manager"]) {
      const hasil = panduanUntukPeran(role);
      const topik = hasil.alur_kerja.map((a) => a.topik);
      expect(topik).toContain("penjualan_maklon");
      expect(topik).toContain("pembelian_rol");
      expect(topik).toContain("konversi_rol");
      expect(topik).toContain("kasbon_karyawan");
      expect(topik).toContain("buku_kas_manual");
      expect(topik).toContain("senin");
      expect(topik).toContain("pesanan_pembelian");
      expect(topik).toContain("penawaran");
      expect(topik).toContain("surat_jalan");
      expect(topik).toContain("retur");
      expect(topik).toContain("opname_stok");
      expect(topik).toContain("laporan_audit");
      expect(hasil.ringkasan_peran.dapat_dibaca).toBe(58);
      expect(hasil.ringkasan_peran.dapat_disiapkan_dengan_persetujuan).toBe(93);
    }
  });

  it("menyembunyikan panduan buku kas dan kasbon dari staf, kasir, operator, dan user", () => {
    for (const role of ["staff", "kasir", "operator", "user"]) {
      const hasil = panduanUntukPeran(role);
      const topik = hasil.alur_kerja.map((a) => a.topik);
      expect(topik).not.toContain("buku_kas_manual");
      expect(topik).not.toContain("kasbon_karyawan");
      expect(
        hasil.panduan_endpoint.some((p) =>
          /^\/api\/(keuangan|penggajian|business-actors)/.test(p.jalur),
        ),
      ).toBe(false);
    }
    expect(
      panduanUntukPeran("staff").panduan_endpoint.some(
        (p) => p.jalur === "/api/inventori/konversi-rol",
      ),
    ).toBe(true);
    expect(
      panduanUntukPeran("operator").panduan_endpoint.some(
        (p) => p.jalur === "/api/inventori/konversi-rol",
      ),
    ).toBe(false);
  });

  it("menyaring berdasarkan topik dan jalur, serta menolak peran demo atau asing", () => {
    const tersaring = panduanUntukPeran("admin", { topik: "konversi_rol" });
    expect(tersaring.panduan_endpoint.map((p) => p.jalur)).toEqual([
      "/api/inventori/konversi-rol",
    ]);

    for (const role of ["demo", "asing", ""]) {
      const hasil = panduanUntukPeran(role);
      expect(hasil.alur_kerja).toEqual([]);
      expect(hasil.panduan_endpoint).toEqual([]);
      expect(hasil.ringkasan_peran.total_operasi_terlihat).toBe(0);
    }
  });
});
