import { NextRequest, NextResponse } from "next/server";
import {
  AuthGuardError,
  requireBarangManagementRole,
  requireOperationalOrDemo,
} from "@/lib/auth-guard-server";
import {
  deleteSuratJalan,
  getSuratJalanById,
  updateSuratJalan,
  updateSuratJalanStatus,
} from "@/lib/services/surat-jalan-service";
import {
  statusSuratJalanSchema,
  updateSuratJalanSchema,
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
    const sj = await getSuratJalanById(id);
    if (!sj) {
      return NextResponse.json(
        { error: "Surat jalan tidak ditemukan" },
        { status: 404 },
      );
    }
    return NextResponse.json({ data: sj });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memuat rincian surat jalan", 500, error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireBarangManagementRole();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = updateSuratJalanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data pembaruan surat jalan tidak valid",
          issues: parsed.error.issues,
        },
        { status: 422 },
      );
    }
    await updateSuratJalan(id, parsed.data);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal memperbarui surat jalan", 500, error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireBarangManagementRole();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = statusSuratJalanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Status surat jalan tidak valid" },
        { status: 422 },
      );
    }
    await updateSuratJalanStatus({ id, ...parsed.data });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal mengubah status surat jalan", 500, error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireBarangManagementRole();
    const { id } = await params;
    await deleteSuratJalan(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return apiError("Gagal menghapus surat jalan", 500, error);
  }
}
