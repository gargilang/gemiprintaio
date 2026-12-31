import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  requireAdminManagerOrDemo,
} from "@/lib/auth-guard-server";
import { getFormalAccountingReport } from "@/lib/services/reports-service";
import { listAccountingPeriods } from "@/lib/services/accounting-periods-service";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/laporan?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&periodeId=...
 *
 * Mengembalikan laporan akuntansi formal (laba rugi, arus kas, ringkasan)
 * serta daftar periode akuntansi. Khusus Admin, Manajer, dan Demo.
 */
export async function GET(request: NextRequest) {
  try {
    await requireAdminManagerOrDemo();
    const params = request.nextUrl.searchParams;
    const today = new Date().toLocaleDateString("sv-SE", {
      timeZone: "Asia/Jakarta",
    });
    const startDate =
      params.get("startDate") || today.slice(0, 7) + "-01";
    const endDate = params.get("endDate") || today;
    const periodeId = params.get("periodeId") || undefined;

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(endDate)
    ) {
      return NextResponse.json(
        { error: "Format tanggal harus YYYY-MM-DD" },
        { status: 422 },
      );
    }

    const [laporan, periode] = await Promise.all([
      getFormalAccountingReport({ startDate, endDate, periodeId }),
      listAccountingPeriods(),
    ]);
    return NextResponse.json({
      startDate,
      endDate,
      periodeId: periodeId ?? null,
      laporan,
      periode,
    });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memuat laporan akuntansi", 500, error);
  }
}
