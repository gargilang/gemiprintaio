import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { getAuditLogAction } from "../actions";
import { getPpnReportAction } from "@/app/laporan-ppn/actions";
import AktivitasPage from "../page";

const replaceMock = jest.fn();
const searchParamsStable = new URLSearchParams();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
  useSearchParams: () => searchParamsStable,
}));
jest.mock("../actions", () => ({ getAuditLogAction: jest.fn() }));
jest.mock("@/app/laporan-ppn/actions", () => ({ getPpnReportAction: jest.fn() }));

const auditTiruan = [
  {
    id: "ev-1",
    kind: "PURCHASE_VOID",
    occurred_at: "2026-01-20T10:15:30Z",
    title: "Pembelian dibatalkan: PB-001",
    reason: "Alasan sangat panjang karena vendor salah kirim spesifikasi bahan banner dan perlu revisi faktur.",
    actor_id: "uid-admin-1",
    ref_id: "pb-1",
    amount: 2500000,
    amount_label: "Total",
  },
  {
    id: "ev-2",
    kind: "ADJUSTMENT",
    occurred_at: "2026-01-20T10:15:10Z",
    title: "Adjustment stok: Flexi 340",
    reason: "Koreksi opname",
    actor_id: "uid-gudang-2",
    ref_id: "brg-1",
    amount: 2,
    amount_label: "Qty -2",
  },
];

const ppnTiruan = {
  keluaran: [
    {
      penjualan_id: "pj-1",
      nomor_faktur: "INV-PPN-01",
      tanggal_faktur_pajak: "2026-01-12",
      tanggal_transaksi: "2026-01-12",
      nsfp: "010.000-26.00000001",
      pelanggan_nama: "PT Sinar Kreatif",
      pelanggan_npwp: "0123456789012345",
      dpp_total: 1000000,
      ppn_total: 110000,
      total_jumlah: 1110000,
      status_transaksi: "POSTED",
    },
  ],
  masukan: [
    {
      pembelian_id: "pb-1",
      nomor_pembelian: "PB-PPN-01",
      nomor_faktur_pajak_vendor: "010.000-26.00000099",
      tanggal_faktur_pajak: "2026-01-08",
      tanggal_transaksi: "2026-01-08",
      vendor_nama: "PT Media Print",
      vendor_npwp: "9876543210987654",
      dpp_total: 500000,
      ppn_total: 55000,
      total_jumlah: 555000,
      dapat_dikreditkan: 1,
    },
  ],
  total_dpp_keluaran: 1000000,
  total_ppn_keluaran: 110000,
  total_dpp_masukan: 500000,
  total_ppn_masukan: 55000,
  total_ppn_masukan_kreditable: 55000,
  ppn_terhutang: 55000,
};

describe("Halaman Log Audit & Tab Laporan PPN", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getAuditLogAction as jest.Mock).mockResolvedValue(auditTiruan);
    (getPpnReportAction as jest.Mock).mockResolvedValue(ppnTiruan);
  });

  it("mendukung pencarian, hitungan jenis aktual, dan rincian alasan panjang", async () => {
    render(<AktivitasPage />);
    await waitFor(() =>
      expect(screen.getAllByText(/PB-001/).length).toBeGreaterThan(0),
    );

    expect(screen.getByRole("button", { name: /Semua\s*2/i })).toBeVisible();
    fireEvent.change(screen.getByLabelText("Pencarian"), {
      target: { value: "uid-admin-1" },
    });
    expect(screen.getByRole("button", { name: /Semua\s*1/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /Pembelian dibatalkan\s*1/i })).toBeVisible();

    fireEvent.click(screen.getAllByRole("button", { name: "Rincian" })[0]);
    expect(screen.getAllByText(/vendor salah kirim spesifikasi/i).length).toBeGreaterThan(0);
    expect(screen.getByText("2026-01-20T10:15:30Z")).toBeVisible();
  });

  it("menampilkan tab Laporan PPN dengan pemisahan Keluaran, Masukan Kreditable, dan PPN Kurang Bayar", async () => {
    render(<AktivitasPage />);
    fireEvent.click(screen.getByRole("tab", { name: "Laporan PPN" }));

    expect(replaceMock).toHaveBeenCalledWith("/aktivitas?tab=ppn", { scroll: false });
    await waitFor(() =>
      expect(screen.getByText("PPN Kurang Bayar")).toBeVisible(),
    );
    expect(screen.getByText(/PPN Keluaran — Penjualan \(1\)/i)).toBeVisible();
    expect(screen.getByText(/PPN Masukan — Pembelian \(1\)/i)).toBeVisible();
    expect(screen.getAllByText("Kreditable").length).toBeGreaterThan(0);
    expect(screen.getAllByText("INV-PPN-01").length).toBeGreaterThan(0);
  });
});
