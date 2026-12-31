import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  requireBarangManagementRole,
  requireOperationalOrDemo,
} from "@/lib/auth-guard-server";
import {
  createSuratJalan,
  getSuratJalan,
} from "@/lib/services/surat-jalan-service";
import { createSuratJalanSchema } from "@/lib/schemas/operasional";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireOperationalOrDemo();
    const limitParam = Number(request.nextUrl.searchParams.get("limit") || 200);
    const limit =
      Number.isFinite(limitParam) && limitParam > 0
        ? Math.min(limitParam, 500)
        : 200;
    const suratJalan = await getSuratJalan(limit);
    return NextResponse.json({ suratJalan });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memuat daftar surat jalan", 500, error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireBarangManagementRole();
    const body = await request.json().catch(() => null);
    const parsed = createSuratJalanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data surat jalan tidak valid", issues: parsed.error.issues },
        { status: 422 },
      );
    }
    const created = await createSuratJalan({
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
    return apiError("Gagal membuat surat jalan", 500, error);
  }
}
