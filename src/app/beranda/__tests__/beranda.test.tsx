import { fireEvent, render, screen } from "@testing-library/react";
import Beranda from "../page";
const mockUser = { nama_pengguna: "Dina", role: "admin" };
const mockStats = {
  activeOrders: 0,
  diproses: 0,
  kilat: 0,
  todayRevenue: 0,
  todaySalesCount: 0,
  activePiutang: 0,
  totalPiutang: 0,
  saldo: 50000,
  recentSales: [],
  recentOrders: [],
  dailySalesTrend: Array.from({ length: 30 }, (_, i) => ({
    date: String(i),
    omzet: 100,
    transaksi: 1,
  })),
};
jest.mock("@/lib/client-session", () => ({
  getCachedSessionUser: () => mockUser,
  fetchSessionUser: async () => mockUser,
}));
jest.mock("@/lib/use-cached-data", () => ({
  useCachedData: (key: string | null) => ({
    data: key?.startsWith("dashboard-stats") ? mockStats : undefined,
    mutate: jest.fn(),
  }),
}));
jest.mock("../actions", () => ({}));
jest.mock("next/navigation", () => ({ useRouter: () => ({}) }));
jest.mock("recharts", () => ({ ResponsiveContainer: () => null }));
it("mengubah periode grafik tanpa mengubah ringkasan hari ini", async () => {
  mockUser.role = "admin";
  render(<Beranda />);
  expect(await screen.findByText("Saldo Kas")).toBeVisible();
  expect(screen.getByText(/7 transaksi/)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "14 hari" }));
  expect(screen.getByText(/14 transaksi/)).toBeVisible();
  expect(screen.getByText(/Belum ada penjualan hari ini/)).toBeVisible();
  expect(
    screen.getByRole("link", { name: /Riwayat Penjualan/ }),
  ).toHaveAttribute("href", "/pos?invoice");
});
it("memprioritaskan produksi untuk operator", async () => {
  mockUser.role = "operator";
  render(<Beranda />);
  expect(await screen.findByRole("link", { name: /Buka SPK/ })).toHaveAttribute(
    "href",
    "/produksi/spk",
  );
  expect(screen.queryByText("Saldo Kas")).toBeNull();
  expect(screen.queryByText("Tren Penjualan")).toBeNull();
  expect(screen.queryByRole("link", { name: "Pembelian" })).toBeNull();
});
it("menyembunyikan saldo dan pintasan keuangan dari kasir", async () => {
  mockUser.role = "kasir";
  render(<Beranda />);
  expect(await screen.findByText("Omzet Hari Ini")).toBeVisible();
  expect(screen.queryByText("Saldo Kas")).toBeNull();
  expect(screen.queryByRole("link", { name: "Keuangan" })).toBeNull();
});
