import { NextRequest, NextResponse } from "next/server";
import {
  requireBarangManagementRole,
  AuthGuardError,
} from "@/lib/auth-guard-server";
import { convertRollVariant } from "@/lib/services/inventory-service";
import { isDateInClosedPeriod } from "@/lib/services/accounting-periods-service";
import { konversiRolSchema } from "@/lib/schemas/inventori";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/inventori/konversi-rol
 *
 * Memotong / mengonversi varian rol sumber ke beberapa lebar rol tujuan
 * secara atomik dan netral terhadap biaya rata-rata (AVCO).
 */
export async function POST(request: NextRequest) {
  try {
    const session = await requireBarangManagementRole();
    const body = await request.json().catch(() => null);
    const parsed = konversiRolSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data konversi rol tidak valid",
          issues: parsed.error.issues,
        },
        { status: 422 },
      );
    }

    const data = parsed.data;
    const tanggal = data.tanggal || new Date().toISOString().split("T")[0];
    if (await isDateInClosedPeriod(tanggal)) {
      return NextResponse.json(
        {
          error:
            "Periode tanggal konversi sudah ditutup. Gunakan tanggal dalam periode terbuka.",
        },
        { status: 422 },
      );
    }

    const hasil = await convertRollVariant({
      source_roll_variant_id: data.source_roll_variant_id,
      target_widths_m: data.target_widths_m,
      length_m: data.length_m ?? null,
      reason: data.reason ?? null,
      tanggal,
      dibuat_oleh: session.uid,
    });

    return NextResponse.json({ data: hasil }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    const pesan = error instanceof Error ? error.message : "";
    if (
      pesan.includes("wajib") ||
      pesan.includes("tidak ditemukan") ||
      pesan.includes("harus sama") ||
      pesan.includes("melebihi stok") ||
      pesan.includes("lebih dari 0")
    ) {
      return NextResponse.json({ error: pesan }, { status: 400 });
    }
    return apiError("Gagal melakukan konversi rol", 500, error);
  }
}
