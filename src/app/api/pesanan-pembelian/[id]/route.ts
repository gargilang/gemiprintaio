import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  requireAdminOrManager,
  requireOperationalOrDemo,
} from "@/lib/auth-guard-server";
import {
  deletePurchaseOrderDraft,
  getPurchaseOrderById,
  updatePurchaseOrder,
  updatePurchaseOrderStatus,
} from "@/lib/services/purchase-order-service";
import {
  statusPesananPembelianSchema,
  upsertPesananPembelianSchema,
} from "@/lib/schemas/operasional";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireOperationalOrDemo();
    const { id } = await params;
    const po = await getPurchaseOrderById(id);
    if (!po) {
      return NextResponse.json(
        { error: "Pesanan pembelian tidak ditemukan" },
        { status: 404 },
      );
    }
    return NextResponse.json({ data: po });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memuat rincian pesanan pembelian", 500, error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminOrManager();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = upsertPesananPembelianSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data pembaruan pesanan pembelian tidak valid",
          issues: parsed.error.issues,
        },
        { status: 422 },
      );
    }
    const updated = await updatePurchaseOrder(id, {
      ...parsed.data,
      dibuat_oleh: session.uid,
    });
    return NextResponse.json({ data: updated });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    const msg = error instanceof Error ? error.message : "";
    if (msg.includes("tidak ditemukan") || msg.includes("Hanya")) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    return apiError("Gagal memperbarui pesanan pembelian", 500, error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminOrManager();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = statusPesananPembelianSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Status pesanan pembelian tidak valid" },
        { status: 422 },
      );
    }
    await updatePurchaseOrderStatus(id, parsed.data.status);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal mengubah status pesanan pembelian", 500, error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminOrManager();
    const { id } = await params;
    await deletePurchaseOrderDraft(id);
    return NextResponse.json({ ok: true });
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
      msg.includes("Hanya") ||
      msg.includes("tidak bisa dihapus")
    ) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    return apiError("Gagal menghapus draf pesanan pembelian", 500, error);
  }
}
