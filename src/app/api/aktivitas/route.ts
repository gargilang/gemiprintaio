import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  requireAdminManagerOrDemo,
} from "@/lib/auth-guard-server";
import { getAuditLog } from "@/lib/services/audit-log-service";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/aktivitas?limit=100&from=YYYY-MM-DD&to=YYYY-MM-DD
 *
 * Membaca log audit aktivitas aplikasi (khusus Admin, Manajer, dan Demo).
 */
export async function GET(request: NextRequest) {
  try {
    await requireAdminManagerOrDemo();
    const params = request.nextUrl.searchParams;
    const limitRaw = Number(params.get("limit") || 100);
    const limit =
      Number.isFinite(limitRaw) && limitRaw > 0
        ? Math.min(limitRaw, 500)
        : 100;
    const from = params.get("from") || undefined;
    const to = params.get("to") || undefined;

    const logs = await getAuditLog({ limit, from, to });
    return NextResponse.json({ logs });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memuat log audit aktivitas", 500, error);
  }
}
