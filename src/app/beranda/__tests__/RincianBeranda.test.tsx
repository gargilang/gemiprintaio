import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ProdukTerlaris, SaranStok } from "../RincianBeranda";
import type { ReorderSuggestionsResponse } from "../actions";

const mockBuka = jest.fn();
const mockBuat = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockBuka }) }));
jest.mock("../actions", () => ({
  generateDraftPurchaseOrdersAction: (ids?: string[]) => mockBuat(ids),
}));

const barang: ReorderSuggestionsResponse["suggestions"][number] = {
  barang_id: "1",
  barang_nama: "Kertas A4",
  satuan_dasar: "rim",
  jumlah_stok: 1,
  level_stok_minimum: 5,
  pending_po_qty: 1,
  suggested_qty: 3,
  last_unit_price: 50000,
  butuh_dimensi_status: 0,
  suggested_vendor_id: "v1",
  suggested_vendor_name: "Mawar",
  last_purchase_date: null,
  last_harga_satuan_id: null,
  last_nama_satuan: null,
  last_faktor_konversi: 1,
  last_panjang: null,
  last_lebar: null,
};
const data = {
  total_items: 1,
  suggestions: [barang],
  groups: [
    {
      vendor_id: "v1",
      vendor_name: "Mawar",
      items: [barang],
      total_estimasi: 150000,
    },
  ],
};

beforeEach(() => jest.clearAllMocks());

it("membuat draf vendor terpilih dan membuka daftar tanpa memuat ulang Beranda", async () => {
  const muat = jest.fn();
  mockBuat.mockResolvedValueOnce({ created: [{}] });
  render(<SaranStok reorderData={data} onChanged={muat} bolehBuatDraf />);
  fireEvent.click(screen.getByText("Mawar"));
  expect(screen.getByText("Kertas A4")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Buat Draf Mawar" }));
  await waitFor(() =>
    expect(mockBuka).toHaveBeenCalledWith("/pesanan-pembelian"),
  );
  expect(mockBuat).toHaveBeenCalledWith(["v1"]);
  expect(muat).not.toHaveBeenCalled();
});

it("memuat ulang saran bila pembuatan seluruh draf tidak menghasilkan pesanan", async () => {
  const muat = jest.fn();
  mockBuat.mockResolvedValueOnce({ created: [] });
  render(<SaranStok reorderData={data} onChanged={muat} bolehBuatDraf />);
  fireEvent.click(screen.getByRole("button", { name: /Buat Semua Draf/ }));
  expect(await screen.findByRole("alert")).toHaveTextContent(/vendor/);
  expect(mockBuat).toHaveBeenCalledWith(undefined);
  expect(muat).toHaveBeenCalledTimes(1);
  expect(mockBuka).not.toHaveBeenCalled();
});

it("membedakan stok belum dimuat dari stok cukup dan menyembunyikan aksi terbatas", () => {
  const { rerender } = render(
    <SaranStok reorderData={null} onChanged={jest.fn()} />,
  );
  expect(screen.getByRole("status")).toHaveTextContent("Memuat");
  rerender(<SaranStok reorderData={data} onChanged={jest.fn()} />);
  expect(screen.queryByRole("button", { name: /Draf/ })).toBeNull();
  expect(screen.getByRole("link")).toHaveAttribute(
    "href",
    "/pesanan-pembelian",
  );
  rerender(
    <SaranStok
      reorderData={{ total_items: 0, suggestions: [], groups: [] }}
      onChanged={jest.fn()}
    />,
  );
  expect(screen.getByText(/Tidak ada barang/)).toBeVisible();
});

it("mengganti periode kedua peringkat dan menampilkan margin negatif", () => {
  const pilih = jest.fn();
  render(
    <ProdukTerlaris
      periodeTerlaku="90"
      setPeriodeTerlaku={pilih}
      topSellingLoading={false}
      topSelling={{
        dataBarang: [
          {
            nama: "Kartu Nama",
            qtyTerjual: 20,
            omzet: 50000,
            margin: -10000,
            marginPersen: -20,
          },
        ],
        katalogExtra: [],
      }}
    />,
  );
  expect(screen.getByText("Kartu Nama")).toBeVisible();
  expect(screen.getByText(/-20,0%/)).toBeVisible();
  expect(screen.getByRole("button", { name: "90 hari" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  fireEvent.click(screen.getByRole("button", { name: "30 hari" }));
  expect(pilih).toHaveBeenCalledWith("30");
});

it("memakai satuan pembelian terakhir untuk harga dan satuan dasar untuk saran", () => {
  const kemasan = {
    ...barang,
    last_nama_satuan: "dus",
    last_faktor_konversi: 5,
  };
  render(
    <SaranStok
      reorderData={{
        ...data,
        groups: [{ ...data.groups[0], items: [kemasan] }],
      }}
      onChanged={jest.fn()}
    />,
  );
  fireEvent.click(screen.getByText("Mawar"));
  expect(screen.getByText(/50.000 \/ dus/)).toBeVisible();
  expect(screen.getByText("Pesan 3 rim")).toBeVisible();
});
it("mengarahkan barang tanpa vendor aktif ke pembuatan manual", () => {
  render(
    <SaranStok
      reorderData={{
        ...data,
        groups: [{ ...data.groups[0], vendor_id: null, vendor_name: null }],
      }}
      onChanged={jest.fn()}
      bolehBuatDraf
    />,
  );
  expect(screen.queryByRole("button", { name: /Draf/ })).toBeNull();
  expect(screen.getByText("Tanpa saran vendor")).toBeVisible();
  expect(screen.getByRole("link", { name: "Buat Manual" })).toHaveAttribute(
    "href",
    "/pesanan-pembelian",
  );
});
