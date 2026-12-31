import { NextRequest, NextResponse } from "next/server";
import { AuthGuardError, requireAdminOrManager } from "@/lib/auth-guard-server";
import { receivePurchaseOrder } from "@/lib/services/purchase-order-service";
import { isDateInClosedPeriod } from "@/lib/services/accounting-periods-service";
import { terimaPesananPembelianSchema } from "@/lib/schemas/operasional";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminOrManager();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = terimaPesananPembelianSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data penerimaan pesanan pembelian tidak valid",
          issues: parsed.error.issues,
        },
        { status: 422 },
      );
    }
    const tanggal =
      parsed.data.tanggal || new Date().toISOString().split("T")[0];
    if (await isDateInClosedPeriod(tanggal)) {
      return NextResponse.json(
        {
          error:
            "Periode tanggal penerimaan sudah ditutup. Gunakan tanggal pada periode terbuka.",
        },
        { status: 422 },
      );
    }
    const hasil = await receivePurchaseOrder({
      ...parsed.data,
      purchase_order_id: id,
      tanggal,
      dibuat_oleh: session.uid,
      diterima_oleh: parsed.data.diterima_oleh || session.uid,
    });
    return NextResponse.json({ data: hasil }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    const msg = error instanceof Error ? error.message : "";
    if (
      msg.includes("tidak ditemukan") ||
      msg.includes("melebihi") ||
      msg.includes("wajib") ||
      msg.includes("Minimal")
    ) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    return apiError("Gagal menerima pesanan pembelian", 500, error);
  }
}
