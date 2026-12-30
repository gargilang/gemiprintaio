import { NextResponse } from "next/server";
import { getDebts } from "@/lib/services/purchases-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Purchases with HUTANG / SEBAGIAN status */
export async function GET() {
  try {
    const debts = await getDebts();
    return NextResponse.json({ debts });
  } catch (error: any) {
    console.error("Error fetching debts:", error);
    return NextResponse.json(
      { error: error.message || "Gagal memuat data hutang" },
      { status: 500 }
    );
  }
}
