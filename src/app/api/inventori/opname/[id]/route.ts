import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  requireAdminOrManager,
  requireOperationalOrDemo,
} from "@/lib/auth-guard-server";
import {
  deleteStockOpname,
  getStockOpnameById,
  updateStockOpnameCounts,
} from "@/lib/services/stock-opname-service";
import { updateOpnameCountsSchema } from "@/lib/schemas/operasional";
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
    const opname = await getStockOpnameById(id);
    if (!opname) {
      return NextResponse.json(
        { error: "Sesi opname stok tidak ditemukan" },
        { status: 404 },
      );
    }
    return NextResponse.json({ data: opname });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memuat rincian opname stok", 500, error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminOrManager();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = updateOpnameCountsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data hitungan opname stok tidak valid",
          issues: parsed.error.issues,
        },
        { status: 422 },
      );
    }
    await updateStockOpnameCounts(id, parsed.data.items);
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
    return apiError("Gagal menyimpan hasil hitung opname stok", 500, error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminOrManager();
    const { id } = await params;
    await deleteStockOpname(id);
    return NextResponse.json({ ok: true });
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
    return apiError("Gagal menghapus opname stok", 500, error);
  }
}
