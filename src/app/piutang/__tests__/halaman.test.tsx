import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useCachedData, useInvalidate } from "@/lib/use-cached-data";
import { bayarPiutangSatuAction } from "../actions";
import HalamanPiutang from "../page";

jest.mock("next/navigation", () => ({ usePathname: () => "/piutang" }));
jest.mock("@/components/ToastNotifikasi", () => ({
  __esModule: true,
  default: ({ message }: { message: string }) => <div role="status">{message}</div>,
}));
jest.mock("@/lib/use-cached-data", () => ({
  useCachedData: jest.fn(),
  useInvalidate: jest.fn(),
}));
jest.mock("@/app/pelanggan/actions", () => ({ getPelangganAction: jest.fn().mockResolvedValue([]) }));
jest.mock("../actions", () => ({
  getPiutangGroupedAction: jest.fn(),
  bayarPiutangLumpSumAction: jest.fn(),
  bayarPiutangSatuAction: jest.fn(),
  revertPiutangAction: jest.fn(),
  isiNamaPelangganAction: jest.fn(),
}));

const dataTiruan = [
  {
    customerKey: "c1",
    pelanggan_id: "c1",
    pelanggan_nama: "CV Warna Kreatif",
    is_walk_in: false,
    total_sisa: 3000000,
    jumlah_tagihan: 2,
    tagihan: [
      {
        id: "pt-1",
        id_penjualan: "pj-1",
        nomor_faktur: "INV-001",
        dibuat_pada: "2026-01-10T08:00:00Z",
        jumlah_piutang: 2000000,
        jumlah_terbayar: 500000,
        sisa_piutang: 1500000,
        status: "SEBAGIAN",
        pelanggan_telepon: "081234567890",
        metode_pembayaran: "NET30",
      },
      {
        id: "pt-2",
        id_penjualan: "pj-2",
        nomor_faktur: "INV-002",
        dibuat_pada: "2026-01-12T09:00:00Z",
        jumlah_piutang: 1500000,
        jumlah_terbayar: 0,
        sisa_piutang: 1500000,
        status: "AKTIF",
        metode_pembayaran: "NET30",
      },
    ],
  },
  {
    customerKey: "__tanpa_nama__",
    pelanggan_id: null,
    pelanggan_nama: "Pelanggan Umum",
    is_walk_in: true,
    total_sisa: 500000,
    jumlah_tagihan: 1,
    tagihan: [
      {
        id: "pt-3",
        id_penjualan: "pj-3",
        nomor_faktur: "INV-003",
        dibuat_pada: "2026-01-15T10:00:00Z",
        jumlah_piutang: 500000,
        jumlah_terbayar: 0,
        sisa_piutang: 500000,
        status: "AKTIF",
      },
    ],
  },
];

describe("Halaman Piutang", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useInvalidate as jest.Mock).mockReturnValue(jest.fn());
    (useCachedData as jest.Mock).mockReturnValue({
      data: dataTiruan,
      isLoading: false,
      error: null,
      mutate: jest.fn(),
    });
    render(<HalamanPiutang />);
  });

  it("menampilkan filter status berhitungan, rincian faktur, dan aksi Revert/Isi Nama sesuai kondisi", () => {
    expect(screen.getByRole("button", { name: /Semua\s*2/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /Belum Dibayar\s*2/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /Sebagian\s*1/i })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Lihat rincian CV Warna Kreatif" }));
    expect(screen.getAllByText("INV-001").length).toBeGreaterThan(0);
    // Hanya INV-001 yang sudah punya pembayaran sehingga tombol Revert hanya 1 pasang (desktop+mobile)
    expect(screen.getAllByRole("button", { name: "Revert" }).length).toBe(2);

    fireEvent.click(screen.getByRole("button", { name: "Lihat rincian Pelanggan Umum" }));
    expect(screen.getAllByRole("button", { name: "Isi Nama" }).length).toBeGreaterThan(0);
  });

  it("memvalidasi pembayaran per faktur dan mempertahankan draf saat simpan gagal", async () => {
    fireEvent.click(screen.getByRole("button", { name: "Lihat rincian CV Warna Kreatif" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Bayar Faktur" })[0]);

    const inputNominal = screen.getByLabelText("Jumlah Dibayar (Rp)");
    fireEvent.change(inputNominal, { target: { value: "2000000" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Pembayaran" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/melebihi sisa tagihan/i);

    fireEvent.change(inputNominal, { target: { value: "500000" } });
    fireEvent.change(screen.getByLabelText(/Catatan/i), { target: { value: "Cicilan ke-2" } });
    (bayarPiutangSatuAction as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      error: "Periode akuntansi tertutup",
    });

    fireEvent.click(screen.getByRole("button", { name: "Simpan Pembayaran" }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Periode akuntansi tertutup"),
    );
    expect(screen.getByLabelText(/Catatan/i)).toHaveValue("Cicilan ke-2");
    expect(inputNominal).toHaveValue(500000);
  });
});
