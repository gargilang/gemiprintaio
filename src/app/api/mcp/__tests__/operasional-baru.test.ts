import { NextRequest } from "next/server";
import { getSession } from "@/lib/session";

import { GET as getLaporan } from "@/app/api/laporan/route";
import { GET as getAktivitas } from "@/app/api/aktivitas/route";
import { POST as postPo } from "@/app/api/pesanan-pembelian/route";
import { POST as postTerimaPo } from "@/app/api/pesanan-pembelian/[id]/terima/route";
import { POST as postPenawaran } from "@/app/api/penawaran/route";
import { POST as postKonversiPenawaran } from "@/app/api/penawaran/[id]/konversi/route";
import { POST as postSuratJalan } from "@/app/api/surat-jalan/route";
import { POST as postReturJual } from "@/app/api/retur-penjualan/route";
import { POST as postReturBeli } from "@/app/api/retur-pembelian/route";
import { POST as postOpname } from "@/app/api/inventori/opname/route";

import { createPurchaseOrder, receivePurchaseOrder } from "@/lib/services/purchase-order-service";
import { createSuratJalan } from "@/lib/services/surat-jalan-service";
import { isDateInClosedPeriod } from "@/lib/services/accounting-periods-service";

jest.mock("@/lib/session", () => ({ getSession: jest.fn() }));
jest.mock("@/lib/services/purchase-order-service", () => ({
  getPurchaseOrders: jest.fn(),
  createPurchaseOrder: jest.fn(),
  receivePurchaseOrder: jest.fn(),
}));
jest.mock("@/lib/services/quotation-service", () => ({
  getQuotations: jest.fn(),
  createQuotation: jest.fn(),
  convertQuotationToSale: jest.fn(),
}));
jest.mock("@/lib/services/surat-jalan-service", () => ({
  getSuratJalan: jest.fn(),
  createSuratJalan: jest.fn(),
}));
jest.mock("@/lib/services/return-service", () => ({
  getSalesReturnInit: jest.fn(),
  createSalesReturn: jest.fn(),
  getPurchaseReturnInit: jest.fn(),
  createPurchaseReturn: jest.fn(),
}));
jest.mock("@/lib/services/stock-opname-service", () => ({
  getStockOpnames: jest.fn(),
  createStockOpname: jest.fn(),
}));
jest.mock("@/lib/services/accounting-periods-service", () => ({
  isDateInClosedPeriod: jest.fn(),
  listAccountingPeriods: jest.fn(),
}));
jest.mock("@/lib/services/reports-service", () => ({
  getFormalAccountingReport: jest.fn(),
}));
jest.mock("@/lib/services/audit-log-service", () => ({
  getAuditLog: jest.fn(),
}));

const req = (path: string, method = "POST", body?: Record<string, unknown>) =>
  new NextRequest("https://app.gemiprint.com" + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

beforeEach(() => {
  jest.resetAllMocks();
});

describe("izin server-side untuk endpoint operasional dan laporan baru", () => {
  test.each(["staff", "kasir", "operator", "user"])(
    "peran %s ditolak (403) pada Laporan, Log Audit, PO write, Penawaran write, Retur, dan Opname",
    async (role) => {
      jest.mocked(getSession).mockResolvedValue({ uid: "u1", role });
      expect((await getLaporan(req("/api/laporan", "GET"))).status).toBe(403);
      expect((await getAktivitas(req("/api/aktivitas", "GET"))).status).toBe(403);
      expect((await postPo(req("/api/pesanan-pembelian", "POST", {}))).status).toBe(403);
      expect((await postPenawaran(req("/api/penawaran", "POST", {}))).status).toBe(403);
      expect((await postReturJual(req("/api/retur-penjualan", "POST", {}))).status).toBe(403);
      expect((await postReturBeli(req("/api/retur-pembelian", "POST", {}))).status).toBe(403);
      expect((await postOpname(req("/api/inventori/opname", "POST", {}))).status).toBe(403);
    },
  );

  it("Surat Jalan mengizinkan staff/kasir dengan dibuat_oleh dari sesi dan menolak operator/demo", async () => {
    jest.mocked(getSession).mockResolvedValue({ uid: "op-1", role: "operator" });
    expect(
      (await postSuratJalan(req("/api/surat-jalan", "POST", { items: [{ nama_barang: "Banner", qty: 1 }] }))).status,
    ).toBe(403);

    jest.mocked(getSession).mockResolvedValue({ uid: "staf-1", role: "staff" });
    jest.mocked(createSuratJalan).mockResolvedValue({ id: "sj-1", nomor_sj: "SJ-001" } as never);
    const res = await postSuratJalan(
      req("/api/surat-jalan", "POST", {
        pelanggan_nama: "Budi",
        dibuat_oleh: "palsu",
        items: [{ nama_barang: "Banner", qty: 2 }],
      }),
    );
    expect(res.status).toBe(201);
    expect(createSuratJalan).toHaveBeenCalledWith(
      expect.objectContaining({ dibuat_oleh: "staf-1" }),
    );
  });

  it("PO create menurunkan dibuat_oleh dari sesi dan penerimaan menolak periode tertutup", async () => {
    jest.mocked(getSession).mockResolvedValue({ uid: "mgr-1", role: "manager" });
    jest.mocked(createPurchaseOrder).mockResolvedValue({ id: "po-1", nomor_po: "PO-001" });
    const resCreate = await postPo(
      req("/api/pesanan-pembelian", "POST", {
        vendor_id: "v-1",
        dibuat_oleh: "palsu",
        items: [
          {
            barang_id: "b-1",
            jumlah: 10,
            nama_satuan: "m²",
            faktor_konversi: 1,
            harga_satuan: 12000,
          },
        ],
      }),
    );
    expect(resCreate.status).toBe(201);
    expect(createPurchaseOrder).toHaveBeenCalledWith(
      expect.objectContaining({ dibuat_oleh: "mgr-1" }),
    );

    jest.mocked(isDateInClosedPeriod).mockResolvedValue(true);
    const resClosed = await postTerimaPo(
      req("/api/pesanan-pembelian/po-1/terima", "POST", {
        tanggal: "2025-01-10",
        metode_pembayaran: "CASH",
        items: [{ purchase_order_item_id: "poi-1", qty: 5 }],
      }),
      { params: Promise.resolve({ id: "po-1" }) },
    );
    expect(resClosed.status).toBe(422);
    expect(receivePurchaseOrder).not.toHaveBeenCalled();

    const resConvClosed = await postKonversiPenawaran(
      req("/api/penawaran/q-1/konversi", "POST", {
        tanggal: "2025-01-10",
        metode_pembayaran: "CASH",
        jumlah_dibayar: 100000,
      }),
      { params: Promise.resolve({ id: "q-1" }) },
    );
    expect(resConvClosed.status).toBe(422);
  });
});
