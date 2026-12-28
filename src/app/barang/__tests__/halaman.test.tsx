import { fireEvent, render, screen, within } from "@testing-library/react";
import HalamanBarang from "../page";
import { useCachedData } from "@/lib/use-cached-data";

jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn() }));
jest.mock("../actions", () => ({}));
jest.mock("@/components/ModalTambahBarang", () => () => null);
jest.mock("../ModalAdjustStok", () => () => null);
jest.mock("../ModalCatatRusak", () => () => null);
jest.mock("../ModalKonversiRoll", () => () => null);

const bahan = {
  id: "flexi",
  nama: "Flexi",
  category_name: "Banner",
  satuan_dasar: "m²",
  jumlah_stok: 20,
  level_stok_minimum: 5,
  lacak_inventori_status: true,
  unit_prices: [],
  average_cost_per_base_unit: 1000,
};

beforeEach(() => {
  (useCachedData as jest.Mock).mockReturnValue({
    data: [
      bahan,
      { ...bahan, id: "korea", nama: "Korea", jumlah_stok: 3, average_cost_per_base_unit: 2000 },
      { ...bahan, id: "vinil", nama: "Vinil", category_name: "Stiker", jumlah_stok: 0 },
      { ...bahan, id: "barang-jasa-maklon", nama: "Tersembunyi" },
    ],
  });
});

it("menggabungkan kategori, pencarian dan status tanpa menghitung barang sistem", () => {
  render(<HalamanBarang />);
  const filter = within(screen.getByRole("group", { name: "Filter stok" }));
  expect(filter.getByText("Semua")).toHaveTextContent("3");
  fireEvent.change(screen.getByLabelText("Kategori"), { target: { value: "Banner" } });
  expect(filter.getByText("Semua")).toHaveTextContent("2");
  expect(filter.getByText("Habis")).toHaveTextContent("0");
  fireEvent.click(filter.getByText("Menipis"));
  expect(screen.queryByText("Flexi")).toBeNull();
  expect(screen.getByText("Korea")).toBeVisible();
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: " flexi " } });
  expect(screen.getByText("Tidak ada barang yang sesuai")).toBeVisible();
  fireEvent.click(filter.getByText("Semua"));
  expect(screen.getByText("Flexi")).toBeVisible();
});

it("mengurutkan jumlah stok dalam dua arah", () => {
  render(<HalamanBarang />);
  const tombol = screen.getByRole("button", { name: /Stok Tersedia/ });
  fireEvent.click(tombol);
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Vinil");
  fireEvent.click(tombol);
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Flexi");
});

it("membedakan urutan HPP satuan dari nilai seluruh stok", () => {
  render(<HalamanBarang />);
  fireEvent.click(screen.getByRole("button", { name: "HPP Rata-rata" }));
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Korea");
  fireEvent.click(screen.getByRole("button", { name: "Nilai Stok" }));
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Flexi");
});
