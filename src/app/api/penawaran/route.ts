import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  requireAdminOrManager,
  requireOperationalOrDemo,
} from "@/lib/auth-guard-server";
import {
  createQuotation,
  getQuotations,
} from "@/lib/services/quotation-service";
import { upsertPenawaranSchema } from "@/lib/schemas/operasional";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireOperationalOrDemo();
    const quotations = await getQuotations();
    return NextResponse.json({ quotations });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memuat daftar penawaran", 500, error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdminOrManager();
    const body = await request.json().catch(() => null);
    const parsed = upsertPenawaranSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data penawaran tidak valid", issues: parsed.error.issues },
        { status: 422 },
      );
    }
    const created = await createQuotation({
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
    return apiError("Gagal membuat penawaran", 500, error);
  }
}
