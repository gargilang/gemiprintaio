import { fireEvent, render, screen } from "@testing-library/react";
import OverlayKeranjang from "../OverlayKeranjang";

jest.mock("@/app/pos/preview-faktur-actions", () => ({}));

function tampilkan(kosong = false) {
  const aksi = {
    onCheckout: jest.fn(),
    onJumlahBayarChange: jest.fn(),
    onPaymentMethodChange: jest.fn(),
    onPrintTypeChange: jest.fn(),
    onClose: jest.fn(),
  };
  render(
    <OverlayKeranjang
      {...aksi}
      open
      cart={kosong ? [] : [{
        barang_id: "barang",
        barang_nama: "Kartu Nama",
        nama_satuan: "set",
        harga_satuan: 25100,
        jumlah: 2,
        subtotalRaw: 50200,
        biaya_tambahan: [{ label: "Ongkir", nominal: 2500 }],
      }]}
      paymentMethod="CASH"
      roundCartPrices
      jumlahBayar=""
      prioritas="NORMAL"
      catatan=""
      printType="thermal"
      onRoundCartPricesChange={jest.fn()}
      onCatatanChange={jest.fn()}
      onPrioritasChange={jest.fn()}
      onRemoveItem={jest.fn()}
    />,
  );
  return aksi;
}

it("menunjukkan pilihan aktif dan meneruskan kode pembayaran serta cetak", () => {
  const aksi = tampilkan();
  expect(screen.getByRole("button", { name: "Tunai", pressed: true })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "QRIS", pressed: false }));
  expect(aksi.onPaymentMethodChange).toHaveBeenCalledWith("QRIS");
  fireEvent.click(screen.getByRole("button", { name: "Keduanya", pressed: false }));
  expect(aksi.onPrintTypeChange).toHaveBeenCalledWith("both");
  expect(aksi.onCheckout).not.toHaveBeenCalled();
});

it("mengisi uang pas sesuai pembulatan beserta ongkir dan meneruskan Enter", () => {
  const aksi = tampilkan();
  fireEvent.click(screen.getByRole("button", { name: /Uang Pas/i }));
  expect(aksi.onJumlahBayarChange).toHaveBeenCalledWith("53500");
  fireEvent.keyDown(screen.getByLabelText("Jumlah Dibayar (Rp)"), { key: "Enter" });
  expect(aksi.onCheckout).toHaveBeenCalledTimes(1);
});

it("menonaktifkan tombol proses untuk keranjang kosong dan menutup dengan Escape", () => {
  const aksi = tampilkan(true);
  expect(screen.getByRole("button", { name: "Proses Pembayaran" })).toBeDisabled();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(aksi.onClose).toHaveBeenCalledTimes(1);
});
