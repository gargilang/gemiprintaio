import { NextRequest } from "next/server";
import { POST } from "../route";
import { getSession } from "@/lib/session";
import { createCashBookEntry } from "@/lib/services/finance-service";
import { isDateInClosedPeriod } from "@/lib/services/accounting-periods-service";
import { db } from "@/lib/db-unified";

jest.mock("@/lib/session", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/db-unified", () => ({
  db: { insert: jest.fn() },
  getDatasetSupabaseClient: jest.fn(),
}));
jest.mock("@/lib/server-data-supabase", () => ({}));
jest.mock("@/lib/services/business-actor-service", () => ({}));
jest.mock("@/lib/services/transaction-computed-service", () => ({}));
jest.mock("@/lib/services/cashbook-formula-service", () => ({}));
jest.mock("@/lib/services/accounting-periods-service", () => ({
  isDateInClosedPeriod: jest.fn(),
}));
jest.mock("@/lib/services/finance-service", () => ({
  ...jest.requireActual("@/lib/services/finance-service"),
  createCashBookEntry: jest.fn(),
}));

function catat(data: Record<string, unknown> = {}) {
  return POST(
    new NextRequest("https://app.gemiprint.com/api/keuangan/cash-book", {
      method: "POST",
      headers: { "x-session-uid": "palsu" },
      body: JSON.stringify({
        tanggal: "2026-10-01",
        kategori_transaksi: "TINTA",
        kredit: "20000",
        dibuat_oleh: "palsu",
        ...data,
      }),
    }),
  );
}

beforeEach(() => {
  jest.resetAllMocks();
  jest
    .mocked(createCashBookEntry)
    .mockResolvedValue({ id: "1", cashBook: null });
});

it("menolak staf tanpa menyimpan transaksi", async () => {
  jest.mocked(getSession).mockResolvedValue({ uid: "pegawai", role: "staff" });
  expect((await catat()).status).toBe(403);
  expect(createCashBookEntry).not.toHaveBeenCalled();
});

it.each(["admin", "manager"])(
  "mengambil identitas %s dari sesi terverifikasi",
  async (role) => {
    jest.mocked(getSession).mockResolvedValue({ uid: "penyetuju", role });
    expect((await catat()).status).toBe(201);
    expect(createCashBookEntry).toHaveBeenCalledWith(
      expect.objectContaining({ dibuat_oleh: "penyetuju", kredit: 20000 }),
    );
  },
);

it("menolak masukan tanggal atau nominal yang tidak sah", async () => {
  jest.mocked(getSession).mockResolvedValue({ uid: "u", role: "manager" });
  for (const data of [
    { tanggal: "2026-02-30" },
    { kredit: "NaN" },
    { kredit: -50 },
  ]) {
    expect((await catat(data)).status).toBe(422);
  }
  expect(createCashBookEntry).not.toHaveBeenCalled();
});

it("layanan menolak periode yang sudah ditutup sebelum mencatat transaksi", async () => {
  jest.mocked(getSession).mockResolvedValue({ uid: "u", role: "admin" });
  jest.mocked(isDateInClosedPeriod).mockResolvedValue(true);
  const layanan = jest.requireActual<
    typeof import("@/lib/services/finance-service")
  >("@/lib/services/finance-service");
  jest
    .mocked(createCashBookEntry)
    .mockImplementationOnce(layanan.createCashBookEntry);
  const respons = await catat();
  expect(isDateInClosedPeriod).toHaveBeenCalledWith("2026-10-01");
  expect(respons.status).toBe(422);
  expect((await respons.json()).error).toMatch(/periode.*terbuka/i);
  expect(db.insert).not.toHaveBeenCalled();
});
