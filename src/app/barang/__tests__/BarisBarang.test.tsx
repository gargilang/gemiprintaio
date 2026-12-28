import { fireEvent, render, screen } from "@testing-library/react";
import BarisBarang from "../BarisBarang";

const contoh = {
  id: "flexi",
  nama: "Flexi 340 Gsm",
  category_name: "Banner",
  satuan_dasar: "m²",
  lacak_inventori_status: 1,
  butuh_dimensi_status: 1,
  jumlah_stok: 58.4,
  level_stok_minimum: 5,
  roll_variants: [{ id: "rol", lebar_m: 1, panjang_tersedia_m: 58.4, average_cost_per_m2: 10347, aktif_status: 1 }],
  unit_prices: [
    { nama_satuan: "Cetak Flexi", harga_jual: 30000, harga_member: 25000, faktor_konversi: 1, harga_beli: 10347, default_status: 1 },
    { nama_satuan: "Paket", nama_produk_jual: "Cetak Cepat", harga_jual: 40000, harga_member: 0, faktor_konversi: 1, default_status: 0 },
  ],
};

function tampilkan(material = contoh) {
  const aksi = {
    onEdit: jest.fn(),
    onDelete: jest.fn(),
    onViewMovements: jest.fn(),
    onAdjustStock: jest.fn(),
    onWasteMaterial: jest.fn(),
    onConvertRoll: jest.fn(),
  };
  render(<table><tbody><BarisBarang material={material} {...aksi} /></tbody></table>);
  return aksi;
}

it("menampilkan lima kolom, HPP acuan, serta rincian produk dan rol secara terpisah", () => {
  tampilkan();
  expect(screen.getAllByRole("cell")).toHaveLength(5);
  expect(screen.getByText("Tersedia")).toBeVisible();
  expect(screen.getByText("Rp 10.347")).toBeVisible();
  expect(screen.getByText("Umum").parentElement).toHaveTextContent("Rp 30.000");
  expect(screen.getByText("Member").parentElement).toHaveTextContent("Rp 25.000");
  const rol = screen.getByRole("button", { name: /1 ukuran/, expanded: false });
  const produk = screen.getByRole("button", { name: /1 produk lainnya/, expanded: false });
  expect(screen.queryByText("58,40 m")).toBeNull();
  expect(screen.queryByText("Cetak Cepat")).toBeNull();
  fireEvent.click(rol);
  expect(rol).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("58,40 m")).toBeVisible();
  expect(screen.getByText("Lebar 1,00 m")).toBeVisible();
  fireEvent.click(produk);
  expect(screen.getByText("Cetak Cepat")).toBeVisible();
  expect(screen.getAllByText("Member")).toHaveLength(1);
  fireEvent.click(rol);
  expect(screen.queryByText("58,40 m")).toBeNull();
  expect(screen.getByText("Cetak Cepat")).toBeVisible();
  fireEvent.click(produk);
  expect(screen.queryByText("Cetak Cepat")).toBeNull();
});

it("meneruskan barang asli ke aksi konversi rol", () => {
  const aksi = tampilkan();
  fireEvent.click(screen.getByRole("button", { name: /Aksi untuk Flexi/ }));
  expect(screen.getAllByRole("menuitem")).toHaveLength(6);
  fireEvent.click(screen.getByText(/Konversi/));
  expect(aksi.onConvertRoll).toHaveBeenCalledWith(contoh);
});

it("menyembunyikan rincian dan aksi stok untuk barang tanpa pelacakan", () => {
  tampilkan({ ...contoh, lacak_inventori_status: 0 });
  expect(screen.getByText("Tidak dilacak")).toBeVisible();
  expect(screen.queryByRole("button", { name: /ukuran/ })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /Aksi untuk Flexi/ }));
  expect(screen.getAllByRole("menuitem")).toHaveLength(2);
});
