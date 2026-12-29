import { fireEvent, render, screen } from "@testing-library/react";
import KatalogKasir from "../KatalogKasir";
import type { ProdukJualFlat } from "../pos-types";

const banner: ProdukJualFlat = {
  id: "flexi",
  nama: "Print Banner",
  nama_satuan: "m²",
  nama_produk_jual: "Print Banner",
  barang_nama: "Flexi 340",
  harga_jual: 30000,
  harga_member: 25000,
  faktor_konversi: 1,
  kategori_nama: "Media Cetak",
  butuh_dimensi_status: 1,
  sumber: "BARANG",
};
const mug: ProdukJualFlat = {
  id: "mug",
  nama: "Mug Foto",
  nama_satuan: "buah",
  harga_jual: 15000,
  harga_member: 0,
  sumber: "KATALOG_MAKLON",
  faktor_konversi: 1,
};
function buatProps() {
  return {
    produk: [banner, mug],
    kategori: ["Media Cetak", "Merchandise"],
    kategoriAktif: "ALL",
    pencarian: "",
    populer: false,
    member: false,
    memuat: false,
    onCari: jest.fn(),
    onKategori: jest.fn(),
    onPilih: jest.fn(),
    onPopuler: jest.fn(),
    onKhusus: jest.fn(),
  };
}

it("menampilkan harga per satuan yang berlaku dan meneruskan produk yang dipilih", () => {
  const props = buatProps();
  const { rerender } = render(<KatalogKasir {...props} />);
  const pilih = screen.getByRole("button", { name: /Print Banner/ });
  expect(pilih).toHaveTextContent("Flexi 340");
  expect(pilih).toHaveTextContent("Rp 30.000");
  expect(pilih).toHaveTextContent("m²");
  fireEvent.click(pilih);
  expect(props.onPilih).toHaveBeenCalledWith(banner);
  rerender(<KatalogKasir {...props} member />);
  expect(pilih).toHaveTextContent("Rp 25.000");
  const extra = screen.getByRole("button", { name: /Mug Foto/ });
  expect(extra).toHaveTextContent("Rp 15.000");
  expect(extra).toHaveTextContent("Maklon");
  fireEvent.click(extra);
  expect(props.onPilih).toHaveBeenCalledWith(mug);
});

it("memilih kategori, mencari, mengurutkan populer, dan membuka item khusus", () => {
  const props = buatProps();
  render(<KatalogKasir {...props} populer />);
  expect(screen.getByRole("button", { name: "Semua" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  fireEvent.click(screen.getByRole("button", { name: "Media Cetak" }));
  expect(props.onKategori).toHaveBeenCalledWith("Media Cetak");
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "foto" },
  });
  expect(props.onCari).toHaveBeenCalledWith("foto");
  fireEvent.click(
    screen.getByRole("button", { name: "Populer", pressed: true }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Item Khusus" }));
  expect(props.onPopuler).toHaveBeenCalledTimes(1);
  expect(props.onKhusus).toHaveBeenCalledTimes(1);
});

it("membedakan pemuatan dari hasil kosong dan mengatur ulang penyaringan", () => {
  const props = {
    ...buatProps(),
    produk: [],
    kategoriAktif: "Media Cetak",
    pencarian: "foto",
  };
  const { rerender } = render(<KatalogKasir {...props} memuat />);
  expect(screen.getByText(/Memuat produk/)).toBeVisible();
  rerender(<KatalogKasir {...props} />);
  fireEvent.click(screen.getByRole("button", { name: "Atur Ulang" }));
  expect(props.onKategori).toHaveBeenCalledWith("ALL");
  expect(props.onCari).toHaveBeenCalledWith("");
});
