import { NextRequest, NextResponse } from "next/server";
import { AuthGuardError, requireAdminOrManager } from "@/lib/auth-guard-server";
import { convertQuotationToSale } from "@/lib/services/quotation-service";
import { isDateInClosedPeriod } from "@/lib/services/accounting-periods-service";
import { konversiPenawaranSchema } from "@/lib/schemas/operasional";
import { apiError } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminOrManager();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = konversiPenawaranSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data konversi penawaran ke penjualan tidak valid",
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
            "Periode tanggal transaksi sudah ditutup. Gunakan tanggal pada periode terbuka.",
        },
        { status: 422 },
      );
    }
    const sale = await convertQuotationToSale(id, {
      ...parsed.data,
      tanggal,
      kasir_id: session.uid,
    });
    return NextResponse.json({ data: sale }, { status: 201 });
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
      msg.includes("sudah dikonversi") ||
      msg.includes("batal") ||
      msg.includes("kedaluwarsa")
    ) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    return apiError("Gagal mengonversi penawaran ke penjualan", 500, error);
  }
}
