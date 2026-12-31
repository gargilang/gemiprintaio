import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  requireAdminOrManager,
  requireOperationalOrDemo,
} from "@/lib/auth-guard-server";
import {
  deleteQuotationDraft,
  getQuotationById,
  updateQuotation,
  updateQuotationStatus,
} from "@/lib/services/quotation-service";
import {
  statusPenawaranSchema,
  upsertPenawaranSchema,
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
    const penawaran = await getQuotationById(id);
    if (!penawaran) {
      return NextResponse.json(
        { error: "Penawaran tidak ditemukan" },
        { status: 404 },
      );
    }
    return NextResponse.json({ data: penawaran });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memuat rincian penawaran", 500, error);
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
    const parsed = upsertPenawaranSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data pembaruan penawaran tidak valid",
          issues: parsed.error.issues,
        },
        { status: 422 },
      );
    }
    await updateQuotation(id, parsed.data);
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
    return apiError("Gagal memperbarui penawaran", 500, error);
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
    const parsed = statusPenawaranSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Status penawaran tidak valid" },
        { status: 422 },
      );
    }
    await updateQuotationStatus(id, parsed.data.status);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal mengubah status penawaran", 500, error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminOrManager();
    const { id } = await params;
    await deleteQuotationDraft(id);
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
    return apiError("Gagal menghapus draf penawaran", 500, error);
  }
}
