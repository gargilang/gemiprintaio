import { AuthGuardError } from "@/lib/auth-guard-error";

let mockRole = "demo";
const mockQueryOne = jest.fn();
const mockGenerateNomor = jest.fn();
const mockGetData = jest.fn();
const mockSimpan = jest.fn();

jest.mock("@/lib/auth-guard-server", () => ({
  AuthGuardError: jest.requireActual("@/lib/auth-guard-error").AuthGuardError,
  requireAdminManagerOrDemo: async () => {
    if (!["admin", "manager", "demo"].includes(mockRole)) {
      throw new AuthGuardError(
        "Kamu tidak memiliki izin untuk melakukan tindakan ini.",
        403,
      );
    }
    return { uid: `u-${mockRole}`, role: mockRole };
  },
}));

jest.mock("@/lib/db-unified", () => ({
  db: {
    queryOne: (...args: unknown[]) => mockQueryOne(...args),
  },
}));

jest.mock("@/lib/services/laporan-bulanan-service", () => ({
  generateNomorLaporan: (...args: unknown[]) => mockGenerateNomor(...args),
  getLaporanBulananData: (...args: unknown[]) => mockGetData(...args),
  simpanLaporanBulanan: (...args: unknown[]) => mockSimpan(...args),
}));

jest.mock("@/lib/services/reports-service", () => ({
  getFormalAccountingReport: jest.fn(),
}));

jest.mock("@/lib/services/accounting-periods-service", () => ({
  listAccountingPeriods: jest.fn().mockResolvedValue([]),
}));

jest.mock("@/lib/laporan-bulanan-print", () => ({
  generateLaporanBulananHTML: (data: { nomor_laporan: string }) =>
    `<html><body>${data.nomor_laporan}</body></html>`,
}));

jest.mock("@/lib/print-fonts-server", () => ({
  embedGemiprintFontsInHtml: (html: string) => html,
}));

import { generateLaporanBulananAction } from "../actions";

describe("generateLaporanBulananAction", () => {
  const validParams = {
    accounting_period_id: "demo-per-202611",
    kata_pembuka: "Pembuka simulasi",
    kata_penutup: "Penutup simulasi",
    simpan_riwayat: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockRole = "demo";
    mockQueryOne.mockResolvedValue({
      data: { period_key: "2026-11", status: "CLOSED" },
      error: null,
    });
    mockGenerateNomor.mockResolvedValue("LPR/2026/11/001");
    mockGetData.mockResolvedValue({ nomor_laporan: "LPR/2026/11/001" });
    mockSimpan.mockResolvedValue(undefined);
  });

  it("mengizinkan akun demo membuka pratinjau maupun cetak tanpa menulis ke database", async () => {
    const previewHtml = await generateLaporanBulananAction({
      ...validParams,
      simpan_riwayat: false,
    });
    expect(previewHtml).toContain("LPR/2026/11/001");
    expect(mockSimpan).not.toHaveBeenCalled();

    const printHtml = await generateLaporanBulananAction({
      ...validParams,
      simpan_riwayat: true,
    });
    expect(printHtml).toContain("LPR/2026/11/001");
    expect(mockSimpan).not.toHaveBeenCalled();
  });

  it("menyimpan riwayat laporan untuk admin saat simpan_riwayat bernilai true", async () => {
    mockRole = "admin";
    const html = await generateLaporanBulananAction({
      ...validParams,
      simpan_riwayat: true,
    });
    expect(html).toContain("LPR/2026/11/001");
    expect(mockSimpan).toHaveBeenCalledTimes(1);
  });

  it("menolak peran non-admin/manajer/demo seperti staff", async () => {
    mockRole = "staff";
    await expect(
      generateLaporanBulananAction(validParams),
    ).rejects.toMatchObject({ status: 403 });
  });
});
