import { fireEvent, render, screen, within } from "@testing-library/react";
import TabelPembelian from "@/components/TabelPembelian";

const barang = {
  id: "b", nama_barang: "Flexi", id_barang: "b", nama_satuan: "m²", id_satuan: "s",
  jumlah: 150, jumlah_roll: 3, lebar: 1.25, panjang: 40, harga_beli: 1000, faktor_konversi: 1,
};
const pembelian = {
  id: "1", nomor_pembelian: "PB-001", nomor_faktur: "F-1", tanggal: "2026-01-01",
  vendor_name: "Maju", id_vendor: "v", catatan: "Tunai", total_harga: 150000, items: [barang],
  status_pembayaran: "LUNAS", metode_pembayaran: "CASH",
};
const daftar = [
  pembelian,
  { ...pembelian, id: "2", nomor_pembelian: "PB-002", nomor_faktur: "F-2", tanggal: "2026-01-02",
    status_pembayaran: "SEBAGIAN", metode_pembayaran: "NET30", items: [barang, {...barang, id: "c", nama_barang: "Vinil"}] },
  { ...pembelian, id: "3", nomor_pembelian: "PB-003", nomor_faktur: "F-3", status_transaksi: "VOIDED" },
];

function tampilkan() {
  const aksi = {onEdit: jest.fn(), onDelete: jest.fn(), onRevert: jest.fn(), onRetur: jest.fn()};
  render(<TabelPembelian purchases={daftar} loading={false} {...aksi} />);
  return aksi;
}

it("menggabungkan periode inklusif, pencarian barang dan status pembayaran", () => {
  tampilkan();
  const filter = within(screen.getByRole("group", {name: "Filter pembayaran"}));
  expect(filter.getByText("Semua")).toHaveTextContent("2");
  fireEvent.change(screen.getByLabelText("Dari tanggal"), {target: {value:"2026-01-02"}});
  fireEvent.change(screen.getByLabelText("Sampai tanggal"), {target: {value:"2026-01-02"}});
  expect(filter.getByText("Lunas")).toHaveTextContent("0");
  fireEvent.change(screen.getByRole("searchbox"), {target: {value:" vinil "}});
  fireEvent.click(filter.getByText("Belum Lunas"));
  expect(screen.getByText("PB-002")).toBeVisible();
  fireEvent.change(screen.getByRole("searchbox"), {target: {value:"PB-001"}});
  expect(screen.queryByText("PB-002")).toBeNull();
  expect(screen.queryByText("PB-001")).toBeNull();
});

it("mengecualikan pembelian batal dari total meskipun terlihat", () => {
  tampilkan();
  expect(screen.queryByText("PB-003")).toBeNull();
  fireEvent.click(screen.getByRole("checkbox"));
  expect(screen.getByText("PB-003")).toBeVisible();
  expect(screen.getByText("Rp 300.000")).toBeVisible();
  fireEvent.click(screen.getByRole("button", {name:"Aksi untuk PB-003"}));
  expect(screen.getByRole("menuitem", {name:"Batalkan"})).toBeDisabled();
  expect(screen.queryByRole("menuitem", {name:"Ubah"})).toBeNull();
});

it("menampilkan ukuran lebar dan panjang, rincian barang, dan meneruskan aksi", () => {
  const aksi = tampilkan();
  fireEvent.click(screen.getByRole("button", {name:"Tanggal"}));
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("PB-002");
  expect(screen.getAllByText("3 rol × 1,25 m × 40 m")).toHaveLength(2);
  fireEvent.click(screen.getByRole("button", {name:"Rincian PB-002"}));
  expect(screen.getByText(/Vinil/)).toBeVisible();
  fireEvent.click(screen.getByRole("button", {name:"Aksi untuk PB-002"}));
  fireEvent.click(screen.getByRole("menuitem", {name:"Ubah"}));
  expect(aksi.onEdit).toHaveBeenCalledWith(daftar[1]);
});
