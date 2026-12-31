import { NextRequest } from "next/server";
import { getSession } from "@/lib/session";

import { GET as getCashBook } from "@/app/api/keuangan/cash-book/route";
import { GET as getSummaryV2 } from "@/app/api/keuangan/summary-v2/route";
import { GET as getCategories } from "@/app/api/keuangan/categories/route";
import { GET as getConfig } from "@/app/api/keuangan/config/route";
import { GET as getFormulaSchema } from "@/app/api/keuangan/formula-schema/route";
import { GET as getRingkasanHutangPiutang } from "@/app/api/keuangan/ringkasan-hutang-piutang/route";
import { GET as getCashbookFormula } from "@/app/api/cashbook-formula/route";
import { GET as getCashbookPartner } from "@/app/api/cashbook-partner/route";
import { GET as getActorRoles } from "@/app/api/actor-roles/route";
import { GET as getBusinessActors } from "@/app/api/business-actors/route";
import { GET as getKomponen } from "@/app/api/penggajian/komponen/route";
import { GET as getPinjaman } from "@/app/api/penggajian/pinjaman/route";
import { GET as getProses } from "@/app/api/penggajian/proses/route";
import { GET as getRingkasanKasbon } from "@/app/api/penggajian/ringkasan-kasbon/route";
import { GET as getFinishingManage } from "@/app/api/finishing-options/manage/route";
import { POST as postKonversiRol } from "@/app/api/inventori/konversi-rol/route";

import { convertRollVariant } from "@/lib/services/inventory-service";
import { isDateInClosedPeriod } from "@/lib/services/accounting-periods-service";

jest.mock("@/lib/session", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/services/inventory-service", () => ({
  convertRollVariant: jest.fn(),
}));
jest.mock("@/lib/services/accounting-periods-service", () => ({
  isDateInClosedPeriod: jest.fn(),
}));

beforeEach(() => {
  jest.resetAllMocks();
});

describe("penegakan izin server-side untuk seluruh rute baca sensitif", () => {
  const req = (path: string) =>
    new NextRequest("https://app.gemiprint.com" + path, { method: "GET" });

  const ruteSensitif: Array<[string, () => Promise<Response>]> = [
    ["GET /api/keuangan/cash-book", () => getCashBook()],
    ["GET /api/keuangan/summary-v2", () => getSummaryV2(req("/api/keuangan/summary-v2"))],
    ["GET /api/keuangan/categories", () => getCategories()],
    ["GET /api/keuangan/config", () => getConfig()],
    ["GET /api/keuangan/formula-schema", () => getFormulaSchema()],
    ["GET /api/keuangan/ringkasan-hutang-piutang", () => getRingkasanHutangPiutang()],
    ["GET /api/cashbook-formula", () => getCashbookFormula()],
    ["GET /api/cashbook-partner", () => getCashbookPartner()],
    ["GET /api/actor-roles", () => getActorRoles()],
    ["GET /api/business-actors", () => getBusinessActors(req("/api/business-actors"))],
    ["GET /api/penggajian/komponen", () => getKomponen(req("/api/penggajian/komponen?actor_id=a"))],
    ["GET /api/penggajian/pinjaman", () => getPinjaman(req("/api/penggajian/pinjaman"))],
    ["GET /api/penggajian/proses", () => getProses()],
    ["GET /api/penggajian/ringkasan-kasbon", () => getRingkasanKasbon()],
    ["GET /api/finishing-options/manage", () => getFinishingManage()],
  ];

  test.each(["staff", "kasir", "operator", "user"])(
    "peran %s ditolak (403) pada seluruh rute baca Keuangan, Penggajian, dan Finishing Manage",
    async (role) => {
      jest.mocked(getSession).mockResolvedValue({ uid: "u1", role });
      for (const [nama, panggil] of ruteSensitif) {
        const res = await panggil();
        expect({ nama, status: res.status }).toEqual({ nama, status: 403 });
      }
    },
  );
});

describe("POST /api/inventori/konversi-rol", () => {
  const kirim = (body: Record<string, unknown>) =>
    postKonversiRol(
      new NextRequest("https://app.gemiprint.com/api/inventori/konversi-rol", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    );

  test.each(["operator", "user", "demo"])(
    "menolak peran %s dengan 403",
    async (role) => {
      jest.mocked(getSession).mockResolvedValue({ uid: "u1", role });
      const res = await kirim({
        source_roll_variant_id: "rv-1",
        target_widths_m: [1.5, 1.5],
      });
      expect(res.status).toBe(403);
      expect(convertRollVariant).not.toHaveBeenCalled();
    },
  );

  it("menolak periode tertutup dengan 422", async () => {
    jest.mocked(getSession).mockResolvedValue({ uid: "staf-1", role: "staff" });
    jest.mocked(isDateInClosedPeriod).mockResolvedValue(true);
    const res = await kirim({
      source_roll_variant_id: "rv-1",
      target_widths_m: [1.5, 1.5],
      tanggal: "2026-01-10",
    });
    expect(res.status).toBe(422);
    expect(convertRollVariant).not.toHaveBeenCalled();
  });

  it("menjalankan konversi rol dan menurunkan dibuat_oleh dari sesi", async () => {
    jest.mocked(getSession).mockResolvedValue({ uid: "staf-1", role: "staff" });
    jest.mocked(isDateInClosedPeriod).mockResolvedValue(false);
    jest.mocked(convertRollVariant).mockResolvedValue({
      ok: true,
      source_width_m: 3,
      length_m: 50,
      target_widths_m: [1.5, 1.5],
    });
    const res = await kirim({
      source_roll_variant_id: "rv-1",
      target_widths_m: [1.5, 1.5],
      length_m: 50,
      tanggal: "2026-12-31",
      dibuat_oleh: "palsu",
    });
    expect(res.status).toBe(201);
    expect(convertRollVariant).toHaveBeenCalledWith(
      expect.objectContaining({
        source_roll_variant_id: "rv-1",
        target_widths_m: [1.5, 1.5],
        length_m: 50,
        tanggal: "2026-12-31",
        dibuat_oleh: "staf-1",
      }),
    );
  });
});
