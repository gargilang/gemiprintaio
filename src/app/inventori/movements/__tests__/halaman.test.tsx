import { render, fireEvent, screen } from "@testing-library/react";
import Halaman from "../page";
import { useCachedData } from "@/lib/use-cached-data";

jest.mock("../actions", () => ({}));
jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn() }));

const mutasi = {
  id: "m1",
  barang_nama: "Flexi",
  tanggal: "2026-01-05",
  movement_type: "PURCHASE_RECEIPT",
  source_type: "PURCHASE",
  source_id: "beli",
  qty_delta: 12,
  running_balance: 25,
  roll_width_m: 2,
  linear_delta_m: 6,
  butuh_dimensi_status: 1,
  satuan_dasar: "m²",
  value_delta: 150000,
};

beforeEach(() => {
  (useCachedData as jest.Mock).mockReturnValue({
    data: {
      materials: [
        { id: "barang-jasa-maklon", nama: "Tersembunyi" },
        { id: "1", nama: "Flexi" },
      ],
      movements: [
        mutasi,
        {
          ...mutasi,
          id: "m2",
          barang_nama: "Vinil",
          tanggal: "2026-01-07",
          movement_type: "SALE_ISSUE",
          qty_delta: -4,
          linear_delta_m: -2,
          source_type: "SALE",
          source_id: "jual",
        },
      ],
    },
  });
});

it("memisahkan barang masuk dan keluar serta mempertahankan saldo, rincian rol dan tautan", () => {
  render(<Halaman />);
  const baris = screen.getAllByRole("row");
  expect(baris[1]).toHaveTextContent("Vinil");
  expect(baris[1].children[5]).toHaveTextContent("-4");
  expect(baris[2].children[4]).toHaveTextContent("+12");
  expect(baris[2]).toHaveTextContent("25 m²");
  expect(baris[2]).toHaveTextContent("lebar 2 m");
  expect(screen.getByRole("link", { name: "jual" })).toHaveAttribute(
    "href",
    "/pos?invoice=jual",
  );
  fireEvent.click(screen.getByRole("button", { name: "Tanggal" }));
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Flexi");
});

it("mencari nama barang secara lokal dan menonaktifkan ekspor saat kosong", () => {
  render(<Halaman />);
  const cari = screen.getByRole("searchbox", { name: "Cari barang" });
  fireEvent.change(cari, { target: { value: " VIN " } });
  expect(screen.getAllByRole("row")).toHaveLength(2);
  fireEvent.change(cari, { target: { value: "xxx" } });
  expect(screen.getByRole("button", { name: "Ekspor CSV" })).toBeDisabled();
  fireEvent.click(screen.getByText("Atur Ulang"));
  expect(screen.getAllByRole("row")).toHaveLength(3);
});

it("menerapkan filter server setelah konfirmasi dan menyembunyikan barang sistem", () => {
  render(<Halaman />);
  expect(screen.queryByText("Tersembunyi")).toBeNull();
  const kunci = () => (useCachedData as jest.Mock).mock.calls.at(-1)[0];
  fireEvent.change(screen.getByRole("combobox", { name: "Jenis mutasi" }), {
    target: { value: "PRODUCTION_ISSUE" },
  });
  expect(kunci()).not.toContain("PRODUCTION_ISSUE");
  fireEvent.click(screen.getByText("Terapkan"));
  expect(kunci()).toContain("PRODUCTION_ISSUE");
  fireEvent.click(screen.getByText("Atur Ulang"));
  expect(kunci()).not.toContain("PRODUCTION_ISSUE");
});

it("memisahkan perubahan bersih menurut satuan barang", () => {
  (useCachedData as jest.Mock).mockReturnValue({
    data: { materials: [], movements: [mutasi, {
      ...mutasi, id: "botol", barang_nama: "Tinta", butuh_dimensi_status: 0,
      satuan_dasar: "botol", qty_delta: -3, roll_width_m: null, linear_delta_m: null,
    }] },
  });
  render(<Halaman />);
  expect(screen.getByText(/Perubahan bersih/)).toHaveTextContent("12 m² · -3 botol");
});
