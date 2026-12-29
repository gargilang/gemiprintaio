import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useCachedData } from "@/lib/use-cached-data";
import { createPurchaseReturnAction } from "../actions";
import PurchaseReturnsPage from "../page";

jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn() }));
jest.mock("../actions", () => ({
  getPurchaseReturnInitAction: jest.fn(),
  createPurchaseReturnAction: jest.fn(),
}));

const dataTiruan = {
  purchases: [
    {
      id: "pb-1",
      nomor_pembelian: "PB-001",
      vendor_name: null,
      total_harga: 1000000,
      items: [{ id: "it-1", nama_barang: "Flexi 340", jumlah: 5, nama_satuan: "roll" }],
    },
  ],
  returns: [
    {
      id: "rt-1",
      nomor_retur: "RTB-001",
      tanggal: "2026-01-20",
      pembelian_id: "pb-1",
      total_retur: 200000,
      debt_reduction: 150000,
      refund_amount: 50000,
      alasan: "Bahan sobek",
      source: { id: "pb-1", nomor_pembelian: "PB-001" },
    },
  ],
};

describe("Halaman Retur Pembelian", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useCachedData as jest.Mock).mockReturnValue({
      data: dataTiruan,
      isLoading: false,
      error: null,
      mutate: jest.fn(),
    });
    render(<PurchaseReturnsPage />);
  });

  it("menampilkan Tanpa Vendor, tautan pembelian asal, dan rincian dampak keuangan", () => {
    expect(screen.getByText("RTB-001")).toBeVisible();
    expect(screen.getByText("Tanpa Vendor")).toBeVisible();
    expect(screen.getByRole("link", { name: "PB-001" })).toHaveAttribute(
      "href",
      "/pembelian?id=pb-1"
    );

    fireEvent.click(screen.getByRole("button", { name: "Rincian RTB-001" }));
    expect(screen.getByText("Pengurangan Hutang")).toBeVisible();
    expect(screen.getByText("Pengembalian Uang (Refund)")).toBeVisible();
  });

  it("memvalidasi batas jumlah dan mempertahankan draf bila simpan gagal", async () => {
    fireEvent.click(screen.getByRole("button", { name: "Buat Retur" }));
    fireEvent.click(screen.getByRole("button", { name: "Posting Retur" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Pilih pembelian asal, jumlah barang, dan alasan retur."
    );

    fireEvent.change(screen.getByLabelText("Pembelian Asal"), { target: { value: "pb-1" } });
    fireEvent.change(screen.getByLabelText("Qty retur Flexi 340"), { target: { value: "9" } });
    fireEvent.change(screen.getByLabelText("Alasan Retur"), { target: { value: "Cacat" } });
    fireEvent.click(screen.getByRole("button", { name: "Posting Retur" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/melebihi batas/i);

    fireEvent.change(screen.getByLabelText("Qty retur Flexi 340"), { target: { value: "2" } });
    (createPurchaseReturnAction as jest.Mock).mockRejectedValueOnce(new Error("Sisa retur habis"));
    fireEvent.click(screen.getByRole("button", { name: "Posting Retur" }));
    fireEvent.click(screen.getByRole("button", { name: "Ya, Posting Retur" }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Sisa retur habis")
    );
    expect(screen.getByLabelText("Alasan Retur")).toHaveValue("Cacat");
  });
});
