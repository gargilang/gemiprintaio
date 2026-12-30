/** @jest-environment jsdom */
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SettingsPage from "../page";

const mockUseSearchParams = jest.fn(() => new URLSearchParams());
jest.mock("next/navigation", () => ({
  useSearchParams: () => mockUseSearchParams(),
  usePathname: () => "/pengaturan",
}));

const mockGetCachedSessionUser = jest.fn();
const mockFetchSessionUser = jest.fn();
jest.mock("@/lib/client-session", () => ({
  getCachedSessionUser: () => mockGetCachedSessionUser(),
  fetchSessionUser: () => mockFetchSessionUser(),
}));

const mockSetTheme = jest.fn();
jest.mock("@/components/ThemeProvider", () => ({
  useTheme: () => ({
    theme: "light",
    effective: "light",
    setTheme: mockSetTheme,
  }),
}));

const mockGetShopSettings = jest.fn();
const mockUpdateShopSettings = jest.fn();
const mockListNsfpPool = jest.fn();
const mockImportNsfpRange = jest.fn();
const mockCancelNsfp = jest.fn();
const mockListAccountingPeriods = jest.fn();
const mockClosePeriod = jest.fn();
const mockReopenPeriod = jest.fn();

jest.mock("../actions", () => ({
  getSyncStatusAction: jest.fn().mockResolvedValue({ pendingChanges: 0 }),
  getShopSettingsAction: (...args: unknown[]) => mockGetShopSettings(...args),
  updateShopSettingsAction: (...args: unknown[]) =>
    mockUpdateShopSettings(...args),
  listNsfpPoolAction: (...args: unknown[]) => mockListNsfpPool(...args),
  importNsfpRangeAction: (...args: unknown[]) => mockImportNsfpRange(...args),
  cancelNsfpAction: (...args: unknown[]) => mockCancelNsfp(...args),
}));

jest.mock("../period-actions", () => ({
  listAccountingPeriodsAction: (...args: unknown[]) =>
    mockListAccountingPeriods(...args),
  closePeriodAction: (...args: unknown[]) => mockClosePeriod(...args),
  reopenPeriodAction: (...args: unknown[]) => mockReopenPeriod(...args),
}));

jest.mock("../PengaturanSetupTab", () => ({
  SetupTab: () => <div data-testid="setup-tab-mock">Master Data Mock</div>,
}));

jest.mock("@/lib/use-cached-data", () => ({
  useCachedData: (key: string | null, fetcher: () => Promise<unknown>) => {
    const [state, setState] = React.useState<{
      data: unknown;
      isLoading: boolean;
      error: unknown;
    }>({ data: undefined, isLoading: Boolean(key), error: undefined });

    const load = React.useCallback(async () => {
      if (!key) return;
      try {
        const res = await fetcher();
        setState({ data: res, isLoading: false, error: undefined });
      } catch (err) {
        setState({ data: undefined, isLoading: false, error: err });
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    React.useEffect(() => {
      void load();
    }, [load]);

    return {
      ...state,
      mutate: async (next?: unknown) => {
        if (next !== undefined) {
          setState({ data: next, isLoading: false, error: undefined });
        } else {
          await load();
        }
      },
    };
  },
}));

const SHOP_FIXTURE = {
  id: "default",
  nama_toko: "gemiprint",
  slogan: "Digital Printing",
  alamat: "Jl. Contoh No. 1",
  telepon: "0812-3456-7890",
  email: "cs@gemiprint.com",
  website: "www.gemiprint.com",
  bank_nama: "BCA",
  bank_nomor: "1234567890",
  bank_atas_nama: "PT Gemiprint",
  catatan_faktur: "Catatan faktur",
  catatan_struk: "Catatan struk",
  npwp: "012345678901234",
  alamat_npwp: "Jl. Pajak No. 2",
  status_pkp: 1,
  ppn_persen_default: 11,
  ppn_metode_default: "EKSKLUSIF",
  ppn_default_aktif: 1,
  nsfp_kode_transaksi_default: "01",
};

describe("Halaman Pengaturan Umum", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetCachedSessionUser.mockReturnValue({ id: "u-admin", role: "admin" });
    mockFetchSessionUser.mockResolvedValue({ id: "u-admin", role: "admin" });
    global.fetch = jest.fn().mockResolvedValue({ ok: true }) as jest.Mock;
    mockUseSearchParams.mockReturnValue(new URLSearchParams());
    mockGetShopSettings.mockResolvedValue(SHOP_FIXTURE);
    mockUpdateShopSettings.mockResolvedValue(SHOP_FIXTURE);
    mockListNsfpPool.mockResolvedValue([]);
    mockListAccountingPeriods.mockResolvedValue([
      {
        id: "per-1",
        period_key: "2026-11",
        start_date: "2026-11-01",
        end_date: "2026-11-30",
        status: "CLOSED",
        closed_at: "2026-12-01T10:00:00.000Z",
        catatan: "Sudah lapor SPT",
      },
    ]);
  });

  it("mempertahankan draf Data Usaha saat berpindah tab dan saat simpan gagal", async () => {
    mockUpdateShopSettings.mockRejectedValueOnce(
      new Error("Koneksi server terputus"),
    );

    render(<SettingsPage />);

    // Pindah ke tab Data Usaha
    fireEvent.click(screen.getByRole("tab", { name: "Data Usaha" }));

    const inputNama = await screen.findByLabelText("Nama Usaha");
    fireEvent.change(inputNama, { target: { value: "gemiprint studio" } });

    expect(
      screen.getByText("Ada perubahan belum disimpan"),
    ).toBeInTheDocument();

    // Pindah ke tab Sistem lalu kembali ke Data Usaha -> draf tetap utuh
    fireEvent.click(screen.getByRole("tab", { name: "Sistem" }));
    fireEvent.click(screen.getByRole("tab", { name: "Data Usaha" }));

    expect(screen.getByLabelText("Nama Usaha")).toHaveValue("gemiprint studio");

    // Simpan gagal -> tampilkan pesan galat dan pertahankan draf
    fireEvent.click(screen.getByRole("button", { name: "Simpan Data Usaha" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Koneksi server terputus",
      );
    });
    expect(screen.getByLabelText("Nama Usaha")).toHaveValue("gemiprint studio");
  });

  it("memvalidasi rentang NSFP pada tab PPN / Pajak", async () => {
    render(<SettingsPage />);

    fireEvent.click(screen.getByRole("tab", { name: "PPN / Pajak" }));

    const inputAwal = await screen.findByLabelText("Nomor awal");
    const inputAkhir = screen.getByLabelText("Nomor akhir");
    fireEvent.change(inputAwal, { target: { value: "50" } });
    fireEvent.change(inputAkhir, { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Impor Rentang" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Rentang nomor NSFP tidak valid",
    );
    expect(mockImportNsfpRange).not.toHaveBeenCalled();
  });

  it("menampilkan periode tertutup dan membuka dialog alasan buka kembali", async () => {
    render(<SettingsPage />);

    fireEvent.click(screen.getByRole("tab", { name: "Tutup Periode" }));

    expect(await screen.findByText("2026-11")).toBeInTheDocument();
    expect(screen.getByText("TUTUP")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Buka Kembali" }));

    expect(
      await screen.findByText("Buka Kembali Periode"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Alasan pembukaan kembali/i),
    ).toBeInTheDocument();
  });

  it("menyembunyikan tab Tutup Periode untuk peran selain Admin dan Manajer", async () => {
    mockGetCachedSessionUser.mockReturnValue({ id: "u-op", role: "operator" });
    mockFetchSessionUser.mockResolvedValue({ id: "u-op", role: "operator" });
    mockUseSearchParams.mockReturnValue(new URLSearchParams("tab=period"));

    render(<SettingsPage />);

    expect(
      screen.queryByRole("tab", { name: "Tutup Periode" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Sistem" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(mockListAccountingPeriods).not.toHaveBeenCalled();
  });
});
