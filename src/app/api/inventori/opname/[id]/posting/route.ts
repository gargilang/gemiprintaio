import { NextRequest, NextResponse } from "next/server";
import { AuthGuardError, requireAdminOrManager } from "@/lib/auth-guard-server";
import {
  getStockOpnameById,
  postStockOpname,
} from "@/lib/services/stock-opname-service";
import { isDateInClosedPeriod } from "@/lib/services/accounting-periods-service";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminOrManager();
    const { id } = await params;
    const opname = await getStockOpnameById(id);
    if (!opname) {
      return NextResponse.json(
        { error: "Sesi opname stok tidak ditemukan" },
        { status: 404 },
      );
    }
    if (opname.tanggal && (await isDateInClosedPeriod(opname.tanggal))) {
      return NextResponse.json(
        {
          error:
            "Periode tanggal opname sudah ditutup. Tidak dapat memposting opname.",
        },
        { status: 422 },
      );
    }
    const hasil = await postStockOpname(id, session.uid);
    return NextResponse.json({ data: hasil });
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
    return apiError("Gagal memposting opname stok", 500, error);
  }
}
