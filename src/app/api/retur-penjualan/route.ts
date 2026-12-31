import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  requireAdminOrManager,
  requireOperationalOrDemo,
} from "@/lib/auth-guard-server";
import {
  createSalesReturn,
  getSalesReturnInit,
} from "@/lib/services/return-service";
import { isDateInClosedPeriod } from "@/lib/services/accounting-periods-service";
import { returPenjualanSchema } from "@/lib/schemas/operasional";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireOperationalOrDemo();
    const data = await getSalesReturnInit();
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memuat data retur penjualan", 500, error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdminOrManager();
    const body = await request.json().catch(() => null);
    const parsed = returPenjualanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data retur penjualan tidak valid",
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
            "Periode tanggal retur sudah ditutup. Gunakan tanggal pada periode terbuka.",
        },
        { status: 422 },
      );
    }
    const created = await createSalesReturn({
      ...parsed.data,
      tanggal,
      actor_id: session.uid,
    });
    return NextResponse.json({ data: created }, { status: 201 });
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
      msg.includes("wajib") ||
      msg.includes("melebihi") ||
      msg.includes("dibatalkan") ||
      msg.includes("Minimal")
    ) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    return apiError("Gagal mencatat retur penjualan", 500, error);
  }
}
