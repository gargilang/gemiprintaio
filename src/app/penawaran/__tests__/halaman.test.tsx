import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useCachedData } from "@/lib/use-cached-data";
import { openPrintDocument } from "@/lib/print-fonts";
import { createQuotationAction } from "../actions";
import PenawaranPage from "../page";

jest.mock("@/lib/use-cached-data", () => ({ useCachedData: jest.fn() }));
jest.mock("@/lib/faktur-print", () => ({
  generateFakturHTML: jest.fn(() => "<html></html>"),
  patchQuotationHTML: jest.fn((html: string) => html),
}));
jest.mock("@/lib/print-embed-client", () => ({
  preparePrintHtml: jest.fn(async (html: string) => html),
}));
jest.mock("@/lib/print-fonts", () => ({ openPrintDocument: jest.fn() }));
jest.mock("../actions", () => ({
  getPenawaranInitAction: jest.fn(),
  createQuotationAction: jest.fn(),
  updateQuotationAction: jest.fn(),
  updateQuotationStatusAction: jest.fn(),
  deleteQuotationDraftAction: jest.fn(),
  convertQuotationToSaleAction: jest.fn(),
}));

const dataTiruan = {
  shop: { nama_toko: "gemiprint" },
  customers: [{ id: "c-1", nama: "PT Maju Bersama", alamat: "Jakarta Selatan" }],
  materials: [
    {
      id: "m-1",
      nama: "Flexi 340 Gsm",
      butuh_dimensi_status: 1,
      unit_prices: [
        { id: "u-1", nama_satuan: "m²", faktor_konversi: 1, harga_jual: 25000, default_status: 1 },
      ],
    },
    {
      id: "m-2",
      nama: "Stand Roll Up 60/160",
      butuh_dimensi_status: 0,
      unit_prices: [
        { id: "u-2", nama_satuan: "Set", faktor_konversi: 1, harga_jual: 175000, default_status: 1 },
      ],
    },
  ],
  quotations: [
    {
      id: "q-1",
      nomor_penawaran: "QUO-001",
      tanggal: "2026-01-10",
      berlaku_sampai: "2026-01-17",
      pelanggan_id: "c-1",
      pelanggan_nama_snapshot: "PT Maju Bersama",
      pelanggan_kota: "Jakarta Selatan",
      status: "DRAFT",
      total_jumlah: 500000,
      catatan: "Syarat DP 50%",
      items: [
        {
          id: "i-1",
          barang_id: "m-1",
          barang_nama: "Flexi 340 Gsm",
          jumlah: 20,
          nama_satuan: "m²",
          harga_satuan: 25000,
          lebar: 2,
          panjang: 5,
          jumlah_lembar: 2,
        },
      ],
    },
    {
      id: "q-2",
      nomor_penawaran: "QUO-002",
      tanggal: "2026-01-12",
      pelanggan_nama_snapshot: "CV Kreasi",
      status: "ACCEPTED",
      total_jumlah: 900000,
      items: [],
    },
    {
      id: "q-3",
      nomor_penawaran: "QUO-003",
      tanggal: "2026-01-05",
      pelanggan_nama_snapshot: "Toko Lama",
      status: "EXPIRED",
      total_jumlah: 300000,
      items: [],
    },
    {
      id: "q-4",
      nomor_penawaran: "QUO-004",
      tanggal: "2026-01-14",
      pelanggan_nama_snapshot: "PT Selesai",
      status: "CONVERTED",
      total_jumlah: 700000,
      items: [],
    },
  ],
};

describe("Halaman Penawaran", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    (useCachedData as jest.Mock).mockReturnValue({
      data: dataTiruan,
      isLoading: false,
      error: null,
      mutate: jest.fn(),
    });
    render(<PenawaranPage />);
  });

  it("menggabungkan pencarian dan filter status termasuk Diterima dan Kedaluwarsa", () => {
    const grup = within(screen.getByRole("group", { name: "Filter status penawaran" }));
    expect(grup.getByRole("button", { name: /Semua 4/ })).toBeInTheDocument();
    expect(grup.getByRole("button", { name: /Diterima 1/ })).toBeInTheDocument();
    expect(grup.getByRole("button", { name: /Kedaluwarsa 1/ })).toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "kreasi" } });
    expect(grup.getByRole("button", { name: /Semua 1/ })).toBeInTheDocument();
    expect(grup.getByRole("button", { name: /Draf 0/ })).toBeInTheDocument();

    fireEvent.click(grup.getByRole("button", { name: /Diterima 1/ }));
    expect(screen.getByText("QUO-002")).toBeVisible();
    expect(screen.queryByText("QUO-001")).toBeNull();
  });

  it("menampilkan rincian dimensi & syarat dan membatasi aksi dokumen dikonversi/kedaluwarsa", () => {
    fireEvent.click(screen.getByRole("button", { name: "Rincian QUO-001" }));
    expect(screen.getAllByText("Syarat DP 50%")).toHaveLength(2);
    expect(screen.getAllByText(/2 lbr · 2 m × 5 m/)).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Aksi untuk QUO-004" }));
    expect(screen.queryByRole("menuitem", { name: "Konversi ke Faktur" })).toBeNull();
    expect(screen.queryByRole("menuitem", { name: "Ubah" })).toBeNull();
    expect(screen.getByRole("menuitem", { name: "Cetak" })).toBeVisible();
    fireEvent.keyDown(document, { key: "Escape" });

    fireEvent.click(screen.getByRole("button", { name: "Aksi untuk QUO-003" }));
    expect(screen.queryByRole("menuitem", { name: "Konversi ke Faktur" })).toBeNull();
    expect(screen.getByRole("menuitem", { name: "Cetak" })).toBeVisible();
  });

  it("membuka editor saat Buat Penawaran/Ubah, mempertahankan draf saat gagal simpan, dan batal kembali ke filter", async () => {
    const grup = within(screen.getByRole("group", { name: "Filter status penawaran" }));
    fireEvent.click(grup.getByRole("button", { name: /Draf 1/ }));
    fireEvent.click(screen.getByRole("button", { name: "Buat Penawaran" }));

    expect(screen.getByRole("heading", { name: "Buat Penawaran" })).toBeVisible();
    fireEvent.click(screen.getByPlaceholderText("Cari dan pilih barang..."));
    fireEvent.click(screen.getByRole("option", { name: "Stand Roll Up 60/160" }));
    fireEvent.change(screen.getByLabelText("Catatan penawaran"), {
      target: { value: "Catatan tetap ada" },
    });

    (createQuotationAction as jest.Mock).mockRejectedValueOnce(new Error("Gagal server tiruan"));
    fireEvent.click(screen.getByRole("button", { name: "Simpan Penawaran" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Gagal server tiruan"));
    expect(screen.getByLabelText("Catatan penawaran")).toHaveValue("Catatan tetap ada");

    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(screen.queryByRole("heading", { name: "Buat Penawaran" })).toBeNull();
    expect(grup.getByRole("button", { name: /Draf 1/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("menyiapkan cetak dan membuka dialog konversi dengan Escape", async () => {
    fireEvent.click(screen.getByRole("button", { name: "Aksi untuk QUO-001" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Cetak" }));
    await waitFor(() => expect(openPrintDocument).toHaveBeenCalled());

    fireEvent.click(screen.getByRole("button", { name: "Aksi untuk QUO-002" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Konversi ke Faktur" }));
    expect(screen.getByRole("heading", { name: "Konversi QUO-002" })).toBeVisible();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("heading", { name: "Konversi QUO-002" })).toBeNull();
  });
});
