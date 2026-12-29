import { fireEvent, render, screen, within } from "@testing-library/react";
import PanelKeranjang from "../PanelKeranjang";
import type { CartItem } from "../pos-types";

const barang: CartItem = {
  barang_id: "1",
  barang_nama: "Bahan",
  nama_produk_jual: "Kartu Nama",
  harga_satuan_id: "s",
  nama_satuan: "set",
  faktor_konversi: 1,
  jumlah: 2,
  harga_satuan: 25100,
  subtotalRaw: 50200,
};

function tampilkan(cart: CartItem[], total: number) {
  const aksi = {
    onEdit: jest.fn(),
    onRemove: jest.fn(),
    onOpenOverlay: jest.fn(),
    onParkClick: jest.fn(),
    onLoadParked: jest.fn(),
    onJadikanPenawaran: jest.fn(),
    onDeleteParked: jest.fn(),
  };
  render(
    <PanelKeranjang
      cart={cart}
      total={total}
      pelanggan={<span>Pelanggan Umum</span>}
      roundCartPrices
      {...aksi}
    />,
  );
  return aksi;
}

it("menjaga akses ke keranjang tersimpan saat keranjang aktif kosong", () => {
  tampilkan([], 0);
  expect(screen.getByText("Pelanggan Umum")).toBeVisible();
  expect(screen.getByRole("button", { name: /Bayar/ })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Simpan" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: /Tersimpan/ }));
  expect(screen.getByText("Belum ada keranjang tersimpan")).toBeVisible();
  fireEvent.scroll(
    screen.getByText("Belum ada keranjang tersimpan").parentElement!,
  );
  expect(screen.getByText("Belum ada keranjang tersimpan")).toBeVisible();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByText("Belum ada keranjang tersimpan")).toBeNull();
});

it("mengalokasikan pembulatan satu kali dan hanya menghitung biaya yang valid", () => {
  tampilkan(
    [
      barang,
      {
        ...barang,
        barang_id: "2",
        tipe_item: "MAKLON",
        deskripsi_pekerjaan: "Bordir",
        biaya_tambahan: [
          { label: "Kirim", nominal: 3000 },
          { label: " ", nominal: 5000 },
        ],
      },
    ],
    104000,
  );
  const [pertama, kedua] = screen.getAllByRole("listitem");
  expect(pertama).toHaveTextContent("Rp 50.200");
  expect(kedua).toHaveTextContent("Bordir");
  expect(kedua).toHaveTextContent("Rp 53.800");
  expect(screen.getByText("Rp 101.000")).toBeVisible();
  expect(screen.getByText("Rp 3.000")).toBeVisible();
  expect(
    screen.getByRole("button", { name: /Bayar Rp 104.000/ }),
  ).toBeEnabled();
});

it("menampilkan lebar sebelum panjang dan meneruskan aksi sesuai baris", () => {
  const aksi = tampilkan(
    [
      barang,
      {
        ...barang,
        barang_id: "2",
        nama_produk_jual: "Banner",
        butuh_dimensi: true,
        lebar: 2,
        panjang: 3,
        jumlah_roll: 2,
        jumlah: 12,
        nama_satuan: "m²",
        subtotalRaw: 301200,
      },
    ],
    352000,
  );
  const baris = within(screen.getAllByRole("listitem")[1]);
  expect(baris.getByText(/2 × 2 m × 3 m/)).toHaveTextContent("12 m²");
  fireEvent.click(baris.getByRole("button", { name: "Ubah Banner" }));
  fireEvent.click(baris.getByRole("button", { name: "Hapus Banner" }));
  fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
  fireEvent.click(screen.getByRole("button", { name: /Bayar/ }));
  expect(aksi.onEdit).toHaveBeenCalledWith(1);
  expect(aksi.onRemove).toHaveBeenCalledWith(1);
  expect(aksi.onParkClick).toHaveBeenCalledTimes(1);
  expect(aksi.onOpenOverlay).toHaveBeenCalledTimes(1);
});
