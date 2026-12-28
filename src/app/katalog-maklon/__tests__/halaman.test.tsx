import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Halaman from "../page";
import { useCachedData, useInvalidate } from "@/lib/use-cached-data";
import { deleteKatalogMaklonAction, reconcilePendingMaklonItemAction } from "../actions";

jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn(), useInvalidate: jest.fn() }));
jest.mock("@/app/vendors/actions", () => ({}));
jest.mock("@/components/ToastNotifikasi", () => () => null);
jest.mock("../actions", () => ({
  deleteKatalogMaklonAction: jest.fn(),
  reconcilePendingMaklonItemAction: jest.fn(),
}));

const produk = {
  id: "1", nama_produk: "Sablon", nama_satuan: "pcs", is_aktif: 1,
  harga_jual_default: 25000, biaya_subkontrak_default: 18000,
  kategori_nama: "Kain", kategori: "Lama", vendor_subkontrak_id_default: "v",
};
const data: Record<string, unknown[]> = {
  "katalog-maklon": [produk, {
    ...produk, id: "2", nama_produk: "Banner", kategori_nama: null,
    vendor_subkontrak_id_default: null, is_aktif: 0,
  }],
  vendors: [{ id: "v", nama_perusahaan: "Berkah", tipe_vendor: "KEDUANYA" }],
  "pending-maklon-v1": [{ id: "p", nomor_faktur: "F-1", deskripsi_pekerjaan: "Bordir", jumlah: 2, subtotal: 65000 }],
};
const muat = jest.fn();
const segarkan = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  (useCachedData as jest.Mock).mockImplementation((kunci) => ({ data: data[kunci], mutate: muat }));
  (useInvalidate as jest.Mock).mockReturnValue(segarkan);
});

it("menggabungkan kategori baru dan lama, vendor, pencarian dan status", () => {
  render(<Halaman />);
  fireEvent.change(screen.getByLabelText("Kategori"), { target: { value: "Kain" } });
  expect(screen.queryByText("Banner")).toBeNull();
  expect(screen.getByRole("button", {name: "Aktif 1"})).toBeVisible();
  fireEvent.change(screen.getByLabelText("Vendor"), { target: { value: "v" } });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: " SABLON " } });
  expect(screen.getByText("Sablon")).toBeVisible();
  fireEvent.click(screen.getByRole("button", {name: "Nonaktif 0"}));
  expect(screen.getByText("Tidak ada produk yang sesuai")).toBeVisible();
  fireEvent.change(screen.getByLabelText("Kategori"), { target: { value: "Lama" } });
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "" } });
  expect(screen.queryByText("Banner")).toBeNull();
  fireEvent.change(screen.getByLabelText("Vendor"), { target: { value: "" } });
  expect(screen.getByText("Banner")).toBeVisible();
});

it("mempertahankan urutan bawaan dan mengurutkan nama dua arah", () => {
  render(<Halaman />);
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Sablon");
  const tombol = screen.getByRole("button", {name: "Nama Produk"});
  fireEvent.click(tombol);
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Banner");
  fireEvent.click(tombol);
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("Sablon");
});

it("membuka produk nonaktif untuk diubah dan meminta konfirmasi sebelum menghapus", async () => {
  render(<Halaman />);
  fireEvent.click(screen.getByRole("button", {name: "Ubah Banner"}));
  expect(screen.getByDisplayValue("Banner")).toBeVisible();
  fireEvent.click(screen.getByRole("button", {name: "Batal"}));
  fireEvent.click(screen.getByRole("button", {name: "Hapus Banner"}));
  expect(deleteKatalogMaklonAction).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", {name: "Ya, Hapus"}));
  await waitFor(() => expect(muat).toHaveBeenCalled());
  expect(deleteKatalogMaklonAction).toHaveBeenCalledWith("2");
});

it("melengkapi vendor dan HPP total, lalu memuat ulang antrean serta katalog", async () => {
  render(<Halaman />);
  fireEvent.click(screen.getByRole("button", {name: "Perlu Vendor & HPP 1"}));
  expect(screen.getByText("F-1")).toBeVisible();
  fireEvent.click(screen.getByRole("button", {name: "Isi Vendor & HPP"}));
  fireEvent.change(screen.getByLabelText("Vendor Subkontrak"), {target: {value: "v"}});
  fireEvent.change(screen.getByRole("spinbutton"), {target: {value: "22000"}});
  fireEvent.click(screen.getByRole("button", {name: "Simpan"}));
  await waitFor(() => expect(segarkan).toHaveBeenCalledWith("keuangan"));
  expect(muat).toHaveBeenCalledTimes(2);
  expect(reconcilePendingMaklonItemAction).toHaveBeenCalledWith("p", {
    vendor_subkontrak_id: "v", biaya_subkontrak: 22000, metode_bayar_vendor: "CASH",
  });
});
