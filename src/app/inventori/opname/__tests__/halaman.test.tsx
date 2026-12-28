import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import HalamanOpname from "../page";
import {
  updateStockOpnameCountsAction,
  postStockOpnameAction,
  cancelStockOpnameAction,
  deleteStockOpnameAction,
} from "../actions";

const mockSesi = {
  id: "d",
  nomor_opname: "SO-1",
  tanggal: "2026-01-24",
  status: "DRAFT",
  items: [
    {
      id: "r",
      barang_id: "1",
      barang_nama: "Flexi",
      system_qty: 20,
      roll_variant_id: "rol",
      roll_width_m: 2,
      system_linear_m: 10,
    },
    {
      id: "u",
      barang_id: "2",
      barang_nama: "Tinta",
      system_qty: 8,
      counted_qty: 7,
      satuan_dasar: "botol",
      catatan: "Bocor",
    },
  ],
};
jest.mock("@/lib/use-cached-data", () => ({
  useInvalidate: () => jest.fn(),
  useCachedData: () => ({
    data: [
      mockSesi,
      { ...mockSesi, id: "p", nomor_opname: "SO-2", status: "POSTED" },
    ],
    mutate: jest.fn(),
  }),
}));
jest.mock("../actions", () => ({
  updateStockOpnameCountsAction: jest.fn(),
  postStockOpnameAction: jest.fn(),
  cancelStockOpnameAction: jest.fn(),
  deleteStockOpnameAction: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

function klik(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

it("menyimpan panjang rol dan catatan, termasuk baris di luar hasil pencarian", async () => {
  render(<HalamanOpname />);
  expect(screen.getByText("1 dari 2 baris")).toBeVisible();
  fireEvent.change(screen.getByLabelText(/Stok fisik Flexi/), {
    target: { value: "8.5" },
  });
  expect(screen.getByText("-3 m²")).toBeVisible();
  fireEvent.change(screen.getByLabelText(/Catatan Flexi/), {
    target: { value: "Potongan" },
  });
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: " TINTA " },
  });
  expect(screen.queryByText("Flexi")).toBeNull();
  expect(screen.getByText("2 dari 2 baris")).toBeVisible();
  klik("Simpan Draf");
  await screen.findByText("Hitungan fisik tersimpan.");
  expect(updateStockOpnameCountsAction).toHaveBeenCalledWith("d", [
    { stock_opname_item_id: "r", counted_linear_m: 8.5, catatan: "Potongan" },
    { stock_opname_item_id: "u", counted_qty: 7, catatan: "Bocor" },
  ]);
});

it("menolak hitungan kosong dan meminta konfirmasi sebelum menyelesaikan sesi", async () => {
  render(<HalamanOpname />);
  const input = screen.getByLabelText(/Stok fisik Tinta/);
  fireEvent.change(input, { target: { value: "" } });
  expect(
    screen.getByRole("button", { name: "Selesaikan Opname" }),
  ).toBeDisabled();
  fireEvent.change(input, { target: { value: "0" } });
  klik("Selesaikan Opname");
  expect(postStockOpnameAction).not.toHaveBeenCalled();
  klik("Ya, Lanjutkan");
  await waitFor(() => expect(postStockOpnameAction).toHaveBeenCalledWith("d"));
  expect(updateStockOpnameCountsAction).toHaveBeenCalledWith(
    "d",
    expect.arrayContaining([expect.objectContaining({ counted_qty: 0 })]),
  );
});

it("mengunci sesi selesai dan mempertahankan perubahan draf saat berganti sesi", () => {
  render(<HalamanOpname />);
  fireEvent.change(screen.getByLabelText(/Stok fisik Tinta/), {
    target: { value: "6" },
  });
  fireEvent.change(screen.getByLabelText("Sesi opname"), {
    target: { value: "p" },
  });
  expect(screen.getByLabelText(/Stok fisik Tinta/)).toBeDisabled();
  expect(screen.queryByText("Hapus Sesi")).toBeNull();
  fireEvent.change(screen.getByLabelText("Sesi opname"), {
    target: { value: "d" },
  });
  expect(screen.getByLabelText(/Stok fisik Tinta/)).toHaveValue(6);
  klik("Batalkan Sesi");
  klik("Batal");
  klik("Hapus Sesi");
  klik("Batal");
  expect(cancelStockOpnameAction).not.toHaveBeenCalled();
  expect(deleteStockOpnameAction).not.toHaveBeenCalled();
});

it("tidak menghitung nilai fisik yang dikosongkan sebagai kemajuan", () => {
  render(<HalamanOpname />);
  fireEvent.change(screen.getByLabelText(/Stok fisik Tinta/), {
    target: { value: "" },
  });
  expect(screen.getByText("0 dari 2 baris")).toBeVisible();
});
