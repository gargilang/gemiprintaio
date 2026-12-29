import { getDashboardStatsAction } from "../actions";
jest.mock("@/lib/auth-guard-server", () => ({}));
jest.mock("@/lib/services/auto-po-service", () => ({}));
jest.mock("@/lib/db-unified", () => ({}));
jest.mock("@/lib/services/pos-service", () => ({
  getPOSInitData: async () => ({
    sales: Array.from({ length: 100 }, (_, i) => ({
      id: String(i),
      nomor_faktur: "INV-" + i,
      dibuat_pada: "2026-07-10T10:00:00Z",
      status_transaksi: i === 0 ? "VOIDED" : "AKTIF",
      total_jumlah: 2000,
    })),
  }),
}));
jest.mock("@/lib/services/production-service", () => ({
  getProductionOrders: async () =>
    Array.from({ length: 9 }, (_, i) => ({
      id: String(i),
      status: i === 8 ? "SELESAI" : i < 6 ? "PROSES" : "MENUNGGU",
      prioritas: i === 7 ? "KILAT" : "NORMAL",
    })),
}));
jest.mock("@/lib/services/transaction-computed-service", () => ({
  getLatestPerFormulaKey: async () => ({}),
}));
it("menampilkan lima faktur terbaru yang sah dan menghitung produksi dari seluruh antrean", async () => {
  jest.useFakeTimers().setSystemTime(new Date(2026, 6, 10, 12));
  try {
    const hasil = await getDashboardStatsAction();
    expect(hasil.recentSales.map((s) => s.id)).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
    ]);
    expect(hasil.recentSales[0]).toMatchObject({ nomorFaktur: "INV-1" });
    expect(hasil.dailySalesTrend.at(-2)?.terpotong).toBe(true);
    expect(hasil).toMatchObject({
      activeOrders: 8,
      diproses: 6,
      kilat: 1,
      penjualanTerbatas: true,
      todayRevenue: 198000,
    });
  } finally {
    jest.useRealTimers();
  }
});
