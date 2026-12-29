import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { fetchSessionUser, getCachedSessionUser } from "@/lib/client-session";
import { getFormalAccountingReportAction } from "../actions";
import ReportsPage from "../page";

jest.mock("@/components/ToastNotifikasi", () => ({
  __esModule: true,
  default: ({ message }: { message: string }) => <div role="status">{message}</div>,
}));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => "/laporan",
}));
jest.mock("@/lib/client-session", () => ({
  fetchSessionUser: jest.fn(),
  getCachedSessionUser: jest.fn(),
}));
jest.mock("../actions", () => ({
  getFormalAccountingReportAction: jest.fn(),
  getClosedAccountingPeriodsAction: jest.fn().mockResolvedValue([]),
  generateLaporanBulananAction: jest.fn(),
}));

const laporanTiruan = {
  cashReport: {
    totalDebit: 10000000,
    totalCredit: 4000000,
    netCashFlow: 6000000,
    endingBalance: 6000000,
    omzet: 10000000,
    operationalExpenses: 1500000,
    cogs: 2500000,
    netProfit: 6000000,
    cashOnHand: 6000000,
    rows: [
      {
        date: "2026-01-15",
        category: "PENJUALAN",
        description: "INV-001",
        debit: 10000000,
        credit: 0,
        balance: 10000000,
        omzet: 10000000,
        operationalExpenses: 0,
        cogs: 0,
        netProfit: 10000000,
      },
    ],
  },
  profitLoss: {
    revenue: 10000000,
    cogs: 2500000,
    grossProfit: 7500000,
    grossMargin: 75,
    operationalExpenses: 1500000,
    netProfit: 6000000,
    netMargin: 60,
    salesCount: 4,
  },
  inventory: { trackedItems: 1, lowStockItems: 0, inventoryValue: 500000, items: [] },
  salesMargin: { invoiceCount: 0, averageMargin: 0, rows: [] },
  receivables: { count: 0, totalOutstanding: 0, rows: [] },
  payables: { count: 0, totalOutstanding: 0, rows: [] },
};

describe("Halaman Laporan", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getCachedSessionUser as jest.Mock).mockReturnValue({
      id: "u-demo",
      role: "demo",
      aktif_status: 1,
    });
    (fetchSessionUser as jest.Mock).mockResolvedValue({
      id: "u-demo",
      role: "demo",
      aktif_status: 1,
    });
    (getFormalAccountingReportAction as jest.Mock).mockResolvedValue(laporanTiruan);
  });

  it("mengizinkan akun demo, memuat laporan, menampilkan rincian Laba Rugi, dan mengaktifkan Ekspor CSV", async () => {
    render(<ReportsPage />);

    const eksporBtn = screen.getByRole("button", { name: /Ekspor CSV/i });
    expect(eksporBtn).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Muat Laporan" }));
    await waitFor(() =>
      expect(screen.getByText(/Data termuat:/i)).toBeVisible(),
    );
    expect(eksporBtn).toBeEnabled();

    fireEvent.click(screen.getByRole("tab", { name: "Laba Rugi" }));
    expect(screen.getByText("Rincian Laba Rugi")).toBeVisible();
    expect(screen.getByText(/Margin kotor 75\.00%/i)).toBeVisible();
    expect(screen.getAllByText(/Net margin 60\.00%/i).length).toBeGreaterThan(0);
  });
});
