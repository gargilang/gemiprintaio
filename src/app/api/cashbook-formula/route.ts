import { NextRequest, NextResponse } from "next/server";
import {
  deleteFormula,
  listFormulas,
  resetFormulasToDefaults,
  upsertFormula,
} from "@/lib/services/cashbook-formula-service";
import { recalculateCashbookIfAvailable } from "@/lib/services/finance-service";
import { validateAST } from "@/lib/ast/validate";
import { listPartners } from "@/lib/services/cashbook-formula-service";
import {
  requireAdminOrManager,
  requireAdminManagerOrDemo,
  AuthGuardError,
} from "@/lib/auth-guard-server";
import { logAudit } from "@/lib/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminManagerOrDemo();
    const formulas = await listFormulas();
    return NextResponse.json({ formulas });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("GET /api/cashbook-formula error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar rumus" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdminOrManager();
    const body = await request.json();
    const action = String(body?.action || "upsert");

    if (action === "reset") {
      await resetFormulasToDefaults();
      await recalculateCashbookIfAvailable();
      await logAudit({
        userId: session.uid,
        action: "cashbook_formula_reset",
        resourceType: "cashbook_formula",
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "delete") {
      const id = String(body?.id || "");
      if (!id) {
        return NextResponse.json(
          { error: "ID rumus wajib diisi" },
          { status: 400 }
        );
      }
      await deleteFormula(id);
      await recalculateCashbookIfAvailable();
      await logAudit({
        userId: session.uid,
        action: "cashbook_formula_delete",
        resourceType: "cashbook_formula",
        resourceId: id,
      });
      return NextResponse.json({ ok: true });
    }

    // Default: upsert.
    const formula = body?.formula ?? body;
    if (!formula?.column || !formula?.dbColumn || !formula?.name) {
      return NextResponse.json(
        { error: "Nama, kolom hasil, dan kolom DB wajib diisi" },
        { status: 400 }
      );
    }

    const partners = await listPartners();
    const partnerIds = partners.map((p) => p.id);
    const issues = validateAST(formula.ast, [], partnerIds);
    if (issues.length > 0) {
      return NextResponse.json(
        { error: issues[0].message, issues },
        { status: 422 }
      );
    }

    const saved = await upsertFormula({
      id: formula.id,
      name: String(formula.name),
      column: String(formula.column),
      dbColumn: String(formula.dbColumn),
      formulaKey: formula.formulaKey ?? undefined,
      actorId: formula.actorId ?? null,
      formulaGroup: formula.formulaGroup ?? "custom",
      isVisibleInSummary:
        typeof formula.isVisibleInSummary === "boolean"
          ? formula.isVisibleInSummary
          : undefined,
      ast: formula.ast,
      enabled: formula.enabled !== false,
      isSystem: Boolean(formula.isSystem),
      displayOrder: Number(formula.displayOrder ?? 0),
      description: formula.description ?? null,
    });

    await recalculateCashbookIfAvailable();
    await logAudit({
      userId: session.uid,
      action: "cashbook_formula_upsert",
      resourceType: "cashbook_formula",
      resourceId: String(saved?.id || formula.id || ""),
    });
    return NextResponse.json({ ok: true, formula: saved });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("POST /api/cashbook-formula error:", error);
    return NextResponse.json(
      { error: (error as Error).message || "Gagal menyimpan rumus" },
      { status: 500 }
    );
  }
}
