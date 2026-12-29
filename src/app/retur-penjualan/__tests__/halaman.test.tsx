import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useCachedData } from "@/lib/use-cached-data";
import { createSalesReturnAction } from "../actions";
import SalesReturnsPage from "../page";

jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn() }));
jest.mock("../actions", () => ({
  getSalesReturnInitAction: jest.fn(),
  createSalesReturnAction: jest.fn(),
}));

const dataTiruan = {
  sales: [
    {
      id: "inv-1",
      nomor_faktur: "INV-001",
      pelanggan_nama_snapshot: null,
      total_jumlah: 500000,
      items: [{ id: "it-1", barang_nama: "Banner Flexi", jumlah: 2, nama_satuan: "m²" }],
    },
  ],
  returns: [
    {
      id: "rtj-1",
      nomor_retur: "RTJ-001",
      tanggal: "2026-01-21",
      penjualan_id: "inv-1",
      total_retur: 150000,
      receivable_reduction: 100000,
      refund_amount: 50000,
      alasan: "Warna kurang sesuai",
      source: { id: "inv-1", nomor_faktur: "INV-001" },
    },
  ],
};

describe("Halaman Retur Penjualan", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useCachedData as jest.Mock).mockReturnValue({
      data: dataTiruan,
      isLoading: false,
      error: null,
      mutate: jest.fn(),
    });
    render(<SalesReturnsPage />);
  });

  it("menampilkan Pelanggan Umum, tautan faktur asal, dan tidak membawa istilah vendor/hutang", () => {
    expect(screen.getByText("RTJ-001")).toBeVisible();
    expect(screen.getByText("Pelanggan Umum")).toBeVisible();
    expect(screen.getByRole("link", { name: "INV-001" })).toHaveAttribute(
      "href",
      "/pos?invoice=inv-1"
    );
    expect(document.body.textContent).not.toMatch(/\b(vendor|hutang)\b/i);
  });

  it("memvalidasi jumlah melebihi batas dan mempertahankan draf saat simpan gagal", async () => {
    fireEvent.click(screen.getByRole("button", { name: "Buat Retur" }));
    fireEvent.change(screen.getByLabelText("Faktur Asal"), { target: { value: "inv-1" } });
    fireEvent.change(screen.getByLabelText("Qty retur Banner Flexi"), { target: { value: "5" } });
    fireEvent.change(screen.getByLabelText("Alasan Retur"), { target: { value: "Salah cetak" } });
    fireEvent.click(screen.getByRole("button", { name: "Posting Retur" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/melebihi batas/i);

    fireEvent.change(screen.getByLabelText("Qty retur Banner Flexi"), { target: { value: "1" } });
    (createSalesReturnAction as jest.Mock).mockRejectedValueOnce(new Error("Sisa retur tidak cukup"));
    fireEvent.click(screen.getByRole("button", { name: "Posting Retur" }));
    fireEvent.click(screen.getByRole("button", { name: "Ya, Posting Retur" }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Sisa retur tidak cukup")
    );
    expect(screen.getByLabelText("Alasan Retur")).toHaveValue("Salah cetak");
  });
});
