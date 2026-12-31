import { NextResponse } from "next/server";
import {
  requireAdminManagerOrDemo,
  AuthGuardError,
} from "@/lib/auth-guard-server";
import { getFinanceConfig } from "@/lib/services/finance-config-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminManagerOrDemo();
    const config = await getFinanceConfig();
    return NextResponse.json(config);
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("GET /api/finance/config error:", error);
    return NextResponse.json(
      { error: "Gagal memuat konfigurasi keuangan" },
      { status: 500 }
    );
  }
}
