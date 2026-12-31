import { NextRequest, NextResponse } from "next/server";
import { AuthGuardError, requireAdminOrManager } from "@/lib/auth-guard-server";
import { cancelStockOpname } from "@/lib/services/stock-opname-service";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminOrManager();
    const { id } = await params;
    await cancelStockOpname(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    const msg = error instanceof Error ? error.message : "";
    if (msg.includes("tidak ditemukan") || msg.includes("DRAFT")) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    return apiError("Gagal membatalkan opname stok", 500, error);
  }
}
