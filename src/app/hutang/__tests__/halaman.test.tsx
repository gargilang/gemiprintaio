import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useCachedData } from "@/lib/use-cached-data";
import { payDebtAction } from "../actions";
import HutangPage from "../page";

jest.mock("next/navigation", () => ({ usePathname: () => "/hutang" }));
jest.mock("@/components/ToastNotifikasi", () => ({
  __esModule: true,
  default: ({ message }: { message: string }) => <div role="status">{message}</div>,
}));
jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn() }));
jest.mock("../actions", () => ({
  getDebtsAction: jest.fn(),
  payDebtAction: jest.fn(),
  revertDebtPaymentAction: jest.fn(),
}));

const dataTiruan = [
  {
    id: "pb-1",
    nomor_pembelian: "PB-001",
    nomor_faktur: "FK-V-01",
    tanggal: "2026-01-10",
    total_jumlah: 2000000,
    jumlah_dibayar: 500000,
    status_pembayaran: "SEBAGIAN",
    sisa_hutang: 1500000,
    vendor_name: "PT Sumber Media",
  },
  {
    id: "pb-2",
    nomor_pembelian: "PB-002",
    nomor_faktur: "PB-002",
    tanggal: "2026-01-14",
    total_jumlah: 1000000,
    jumlah_dibayar: 0,
    status_pembayaran: "HUTANG",
    sisa_hutang: 1000000,
    vendor_name: null,
  },
];

describe("Halaman Hutang", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useCachedData as jest.Mock).mockReturnValue({
      data: dataTiruan,
      isLoading: false,
      error: null,
      mutate: jest.fn(),
    });
    render(<HutangPage />);
  });

  it("menampilkan Tanpa Vendor, arah Kas Keluar, dan Revert hanya bila sudah ada cicilan", () => {
    expect(screen.getAllByText(/Kas Keluar/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Tanpa Vendor").length).toBeGreaterThan(0);
    // Hanya PB-001 yang jumlah_dibayar > 0 (1 desktop + 1 mobile)
    expect(screen.getAllByRole("button", { name: "Revert" }).length).toBe(2);
    expect(screen.getByRole("button", { name: /Semua\s*2/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /Belum Dibayar\s*1/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /Sebagian\s*1/i })).toBeVisible();
  });

  it("memvalidasi nominal melebihi sisa dan mempertahankan draf saat simpan gagal", async () => {
    fireEvent.click(screen.getAllByRole("button", { name: "Bayar" })[0]);

    const inputNominal = screen.getByLabelText("Nominal Bayar (Rp)");
    fireEvent.change(inputNominal, { target: { value: "2500000" } });
    // Tombol simpan nonaktif ketika melebihi sisa hutang
    expect(screen.getByText(/Nominal melebihi sisa hutang/i)).toBeVisible();
    expect(screen.getByRole("button", { name: "Simpan Pembayaran" })).toBeDisabled();

    fireEvent.change(inputNominal, { target: { value: "500000" } });
    fireEvent.change(screen.getByLabelText(/Catatan/i), { target: { value: "Cicilan vendor" } });
    (payDebtAction as jest.Mock).mockRejectedValueOnce(new Error("Saldo kas kurang"));

    fireEvent.click(screen.getByRole("button", { name: "Simpan Pembayaran" }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Saldo kas kurang"),
    );
    expect(screen.getByLabelText(/Catatan/i)).toHaveValue("Cicilan vendor");
  });
});
