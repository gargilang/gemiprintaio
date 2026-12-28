import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useCachedData } from "@/lib/use-cached-data";
import Halaman from "../page";
import {
  createInventoryAdjustmentAction,
  createWasteMovementAction,
} from "../actions";

jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn() }));
jest.mock("../actions", () => ({
  createInventoryAdjustmentAction: jest.fn(),
  createWasteMovementAction: jest.fn(),
}));

const muat = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  (useCachedData as jest.Mock).mockReturnValue({
    mutate: muat,
    data: {
      materials: [
        { id: "a", nama: "Tinta", satuan_dasar: "L", jumlah_stok: 8 },
      ],
      movements: [
        {
          id: "1",
          barang_id: "a",
          tanggal: "2026-01-02",
          movement_type: "WASTE",
          qty_before: 10,
          qty_delta: -2,
          qty_after: 8,
          catatan: "Bocor",
        },
        {
          id: "2",
          barang_id: "a",
          tanggal: "2026-01-01",
          movement_type: "ADJUSTMENT",
          qty_before: 6,
          qty_delta: 4,
          qty_after: 10,
          catatan: "Temuan",
        },
      ],
    },
  });
  render(<Halaman />);
});

function isi(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

it("menampilkan saldo tercatat dan menggabungkan pencarian, arah serta tanggal", () => {
  expect(screen.getByText("8 L")).toBeVisible();
  expect(screen.getByText("+4 L")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /Pengurangan/ }));
  expect(screen.queryByText("Temuan")).toBeNull();
  isi("Dari tanggal", "2026-01-02");
  isi("Sampai tanggal", "2026-01-02");
  expect(screen.getByText("Bocor")).toBeVisible();
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "temuan" },
  });
  expect(screen.getByText("Tidak ada penyesuaian yang sesuai")).toBeVisible();
});

it.each(["ADJUSTMENT", "WASTE"])(
  "menyimpan jumlah dengan tanda sesuai jenis %s",
  async (jenis) => {
    fireEvent.click(screen.getByRole("button", { name: "Buat Penyesuaian" }));
    const simpan = screen.getByRole("button", { name: "Simpan" });
    fireEvent.click(simpan);
    expect(screen.getByText("Barang dan alasan wajib diisi.")).toBeVisible();
    isi("Jenis", jenis);
    isi("Barang", "a");
    isi("Jumlah", "-2");
    isi("Alasan", "Bocor");
    fireEvent.click(simpan);
    await waitFor(() => expect(muat).toHaveBeenCalledTimes(1));
    const data = { barang_id: "a", reason: "Bocor" };
    if (jenis === "WASTE")
      expect(createWasteMovementAction).toHaveBeenCalledWith({
        ...data,
        qty: 2,
      });
    else
      expect(createInventoryAdjustmentAction).toHaveBeenCalledWith({
        ...data,
        qty_delta: -2,
        adjustment_reason: "MANUAL",
      });
  },
);
