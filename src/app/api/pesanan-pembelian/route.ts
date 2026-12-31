import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  requireAdminOrManager,
  requireOperationalOrDemo,
} from "@/lib/auth-guard-server";
import {
  createPurchaseOrder,
  getPurchaseOrders,
} from "@/lib/services/purchase-order-service";
import { upsertPesananPembelianSchema } from "@/lib/schemas/operasional";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireOperationalOrDemo();
    const purchaseOrders = await getPurchaseOrders();
    return NextResponse.json({ purchaseOrders });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memuat pesanan pembelian", 500, error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdminOrManager();
    const body = await request.json().catch(() => null);
    const parsed = upsertPesananPembelianSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data pesanan pembelian tidak valid",
          issues: parsed.error.issues,
        },
        { status: 422 },
      );
    }
    const created = await createPurchaseOrder({
      ...parsed.data,
      dibuat_oleh: session.uid,
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal membuat pesanan pembelian", 500, error);
  }
}
