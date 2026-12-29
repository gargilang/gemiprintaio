import { fireEvent, render, screen, within } from "@testing-library/react";
import { useCachedData } from "@/lib/use-cached-data";
import PurchaseOrdersPage from "../page";

jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn() }));
jest.mock("@/lib/faktur-print", () => ({ printPurchaseOrder: jest.fn() }));
jest.mock("@/lib/print-embed-client", () => ({
  preparePrintHtml: jest.fn(async (html: string) => html),
}));
jest.mock("../actions", () => ({
  getPurchaseOrdersInitAction: jest.fn(),
  createPurchaseOrderAction: jest.fn(),
  updatePurchaseOrderAction: jest.fn(),
  updatePurchaseOrderStatusAction: jest.fn(),
  deletePurchaseOrderDraftAction: jest.fn(),
  receivePurchaseOrderAction: jest.fn(),
}));

const dataTiruan = {
  shop: null,
  materials: [
    {
      id: "m-1",
      nama: "Flexi 340 Gsm",
      butuh_dimensi_status: 1,
      unit_prices: [{ id: "u-1", nama_satuan: "m²", faktor_konversi: 1, harga_beli: 15000, default_status: 1 }],
    },
    {
      id: "m-2",
      nama: "Tinta Solvent",
      butuh_dimensi_status: 0,
      unit_prices: [{ id: "u-2", nama_satuan: "botol", faktor_konversi: 1, harga_beli: 120000, default_status: 1 }],
    },
  ],
  vendors: [{ id: "v-1", nama_perusahaan: "CV Sinar Media" }],
  purchaseOrders: [
    {
      id: "po-1",
      nomor_po: "PO-001",
      tanggal: "2026-01-20",
      vendor_id: "v-1",
      vendor_name: "CV Sinar Media",
      status: "DRAFT",
      total_jumlah: 600000,
      items: [
        { id: "i-1", barang_id: "m-2", barang_nama: "Tinta Solvent", jumlah: 5, qty_received: 0, nama_satuan: "botol", harga_satuan: 120000 },
      ],
    },
    {
      id: "po-2",
      nomor_po: "PO-002",
      tanggal: "2026-01-22",
      vendor_id: "v-1",
      vendor_name: "CV Sinar Media",
      status: "PARTIAL_RECEIVED",
      total_jumlah: 1500000,
      items: [
        { id: "i-2", barang_id: "m-1", barang_nama: "Flexi 340 Gsm", jumlah: 60, qty_received: 60, nama_satuan: "m²", lebar: 1.2, panjang: 50, jumlah_roll: 1, harga_satuan: 15000 },
        { id: "i-3", barang_id: "m-2", barang_nama: "Tinta Solvent", jumlah: 5, qty_received: 2, nama_satuan: "botol", harga_satuan: 120000 },
      ],
    },
    {
      id: "po-3",
      nomor_po: "PO-003",
      tanggal: "2026-01-24",
      vendor_id: "v-1",
      vendor_name: "CV Sinar Media",
      status: "RECEIVED",
      total_jumlah: 1200000,
      items: [
        { id: "i-4", barang_id: "m-2", barang_nama: "Tinta Solvent", jumlah: 10, qty_received: 10, nama_satuan: "botol", harga_satuan: 120000 },
      ],
    },
  ],
};

describe("Halaman Pesanan Pembelian", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    (useCachedData as jest.Mock).mockReturnValue({
      data: dataTiruan,
      isLoading: false,
      error: null,
      mutate: jest.fn(),
    });
    render(<PurchaseOrdersPage />);
  });

  it("mengenali PARTIAL_RECEIVED di lencana, hitungan filter, dan hasil penyaringan", () => {
    const grup = within(screen.getByRole("group", { name: "Filter status pesanan pembelian" }));
    expect(grup.getByRole("button", { name: /Semua 3/ })).toBeInTheDocument();
    expect(grup.getByRole("button", { name: /Sebagian 1/ })).toBeInTheDocument();

    fireEvent.click(grup.getByRole("button", { name: /Sebagian 1/ }));
    expect(screen.getByText("PO-002")).toBeVisible();
    expect(screen.queryByText("PO-001")).toBeNull();
    // Satuan campuran (m² dan botol) tidak dijumlahkan sebagai satu angka.
    expect(screen.getByText("1 dari 2 barang selesai")).toBeVisible();
  });

  it("membuka modal terima barang dengan sisa dan memvalidasi kelebihan jumlah", () => {
    fireEvent.click(screen.getByRole("button", { name: "Aksi untuk PO-002" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Terima Barang" }));

    expect(screen.getByRole("heading", { name: "Terima Barang · PO-002" })).toBeVisible();
    expect(screen.getByText("Sisa 3 botol")).toBeVisible();

    fireEvent.change(screen.getByLabelText("Terima Tinta Solvent"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Posting Penerimaan" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/melebihi sisa/i);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("heading", { name: "Terima Barang · PO-002" })).toBeNull();
  });

  it("menampilkan editor saat Buat Pesanan dan menjaga filter saat dibatalkan", () => {
    const grup = within(screen.getByRole("group", { name: "Filter status pesanan pembelian" }));
    fireEvent.click(grup.getByRole("button", { name: /Draf 1/ }));
    fireEvent.click(screen.getByRole("button", { name: "Buat Pesanan" }));

    expect(screen.getByRole("heading", { name: "Buat Pesanan Pembelian" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(screen.queryByRole("heading", { name: "Buat Pesanan Pembelian" })).toBeNull();
    expect(grup.getByRole("button", { name: /Draf 1/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("tidak menampilkan Terima Barang pada PO yang sudah selesai", () => {
    fireEvent.click(screen.getByRole("button", { name: "Aksi untuk PO-003" }));
    expect(screen.queryByRole("menuitem", { name: "Terima Barang" })).toBeNull();
    expect(screen.getByRole("menuitem", { name: "Cetak Pesanan" })).toBeVisible();
  });
});
