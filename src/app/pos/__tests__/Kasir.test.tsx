import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Kasir from "../page";

const mockPelanggan = { id: "c", nama: "Rini", member_status: 1 };
const mockData = {
  customers: [mockPelanggan],
  sales: [],
  katalogMaklon: [
    {
      id: "uji",
      nama_produk: "Spanduk luar",
      nama_satuan: "m²",
      butuh_dimensi_status: 1,
      harga_jual_default: 10000,
    },
  ],
  materials: ["Kartu Nama", "Banner"].map((nama, i) => ({
    id: nama,
    nama,
    kategori_nama: "Cetak",
    butuh_dimensi_status: i,
    unit_prices: [
      {
        id: "u" + i,
        nama_produk_jual: nama,
        nama_satuan: i ? "m²" : "kotak",
        harga_jual: 50000,
        harga_member: 45000,
        default_status: 1,
        faktor_konversi: 1,
      },
    ],
  })),
};
jest.mock("next/navigation", () => {
  const router = {};
  return { useRouter: () => router, usePathname: () => "/pos" };
});
jest.mock("@/lib/client-session", () => {
  const user = { id: "kasir", nama_pengguna: "Tia" };
  return {
    getCachedSessionUser: () => user,
    fetchSessionUser: async () => user,
  };
});
jest.mock("@/lib/use-cached-data", () => ({
  useCachedData: (key: string) => ({
    data: key === "pos-init" ? mockData : undefined,
  }),
  useInvalidate: () => jest.fn(),
}));
jest.mock("../actions", () => ({
  getFinishingOptionsAction: async () => [{ nama: "Laminasi" }],
}));
jest.mock("../keranjang-tersimpan-actions", () => ({
  listParkedCartsAction: async () => [],
}));
jest.mock("@/app/katalog-maklon/actions", () => ({}));
jest.mock(
  "@/components/TabelRiwayatPenjualan",
  () =>
    function RiwayatUji() {
      return <div>Daftar faktur uji</div>;
    },
);
jest.mock("../preview-faktur-actions", () => ({
  previewNomorFakturAction: async () => "uji",
}));
jest.mock("@/components/ToastNotifikasi", () => () => null);
jest.mock("@/components/PpnFakturModal", () => () => null);
jest.mock("@/lib/print-embed-client", () => ({}));

async function buka() {
  render(<Kasir />);
  await screen.findByRole("button", { name: /Kartu Nama/ });
}
function klik(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

it("memakai harga member, menghitung subtotal dan mempertahankan keranjang saat membuka riwayat", async () => {
  await buka();
  const cari = screen.getByRole("combobox", { name: "Pelanggan" });
  fireEvent.change(cari, { target: { value: "rin" } });
  fireEvent.keyDown(cari, { key: "ArrowDown" });
  fireEvent.keyDown(cari, { key: "Enter" });
  klik(/Kartu Nama/);
  fireEvent.change(screen.getByLabelText("Jumlah"), { target: { value: "2" } });
  expect(screen.getByLabelText("Subtotal produk")).toHaveTextContent("90.000");
  klik("Tambah ke Keranjang");
  expect(screen.queryByLabelText("Subtotal produk")).toBeNull();
  klik("Riwayat Penjualan");
  expect(screen.getByText("Daftar faktur uji")).toBeVisible();
  klik("Kasir");
  expect(screen.getByLabelText("Hapus pilihan pelanggan")).toBeVisible();
  expect(screen.getAllByText(/90.000/).length).toBeGreaterThan(0);
});

it("menghitung dimensi dan tidak menambah barang ketika dibatalkan", async () => {
  await buka();
  klik(/Banner/);
  fireEvent.change(screen.getByLabelText("Lebar (m)"), {
    target: { value: "1" },
  });
  fireEvent.change(screen.getByLabelText("Panjang (m)"), {
    target: { value: "2" },
  });
  await waitFor(() =>
    expect(screen.getByLabelText("Subtotal produk")).toHaveTextContent(/Rp/),
  );
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByLabelText("Subtotal produk")).toBeNull();
  expect(screen.queryByText(/100.000/)).toBeNull();
});

it("melanjutkan faktur pelanggan umum langsung ke konfirmasi pembayaran", async () => {
  await buka();
  klik(/Kartu Nama/);
  klik("Tambah ke Keranjang");
  klik(/^Bayar/);
  klik(/Uang Pas/);
  klik(/Faktur A5/);
  klik("Proses Pembayaran");
  fireEvent.change(screen.getByPlaceholderText("Nama / nama perusahaan"), {
    target: { value: "Toko Mawar" },
  });
  klik("Lanjut Bayar");
  expect(await screen.findByText("Konfirmasi Transaksi")).toBeVisible();
  expect(screen.queryByText("Info untuk Faktur")).toBeNull();
});

it("mempertahankan ukuran dan jumlah lembar saat mengubah maklon", async () => {
  await buka();
  klik(/Spanduk luar/);
  for (const [label, value] of [
    ["Lebar (m)", "1"],
    ["Panjang (m)", "2"],
    ["Jumlah", "3"],
  ]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  klik("Tambah ke Keranjang");
  klik("Ubah Spanduk luar");
  expect(screen.getByLabelText("Lebar (m)")).toHaveValue(1);
  expect(screen.getByLabelText("Panjang (m)")).toHaveValue(2);
  expect(screen.getByLabelText("Jumlah")).toHaveValue(3);
  expect(screen.getByLabelText("Subtotal produk")).toHaveTextContent("60.000");
});
