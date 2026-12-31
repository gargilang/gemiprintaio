import { NextRequest, NextResponse } from "next/server";
import { skemaPencatatanKas } from "@/lib/schemas/buku-kas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import {
  requireAdminOrManager,
  requireAdminManagerOrDemo,
  AuthGuardError,
} from "@/lib/auth-guard-server";
import { db, getDatasetSupabaseClient } from "@/lib/db-unified";
import { resolveRequestDataset } from "@/lib/dataset-context";
import {
  createCashBookEntry,
  pesanPeriodeKasTertutup,
  canDeleteCashBookEntry,
  ensureLatestCashbookMetricsFresh,
} from "@/lib/services/finance-service";
import { listBusinessActors, listActorRoles } from "@/lib/services/business-actor-service";
import { buildRingkasanPengurusCepat } from "@/lib/finance-summary-cache";
import { fetchKeuanganCashBookByPeriod } from "@/lib/server-data-supabase";
import { getLatestPerFormulaKey } from "@/lib/services/transaction-computed-service";

export async function GET() {
  try {
    await requireAdminManagerOrDemo();
    const dataset = await resolveRequestDataset();
    const isDemo = dataset === "demo";
    const { getOrCreateOpenPeriod, listAccountingPeriods, formatPeriodLabel } = await import(
      "@/lib/services/accounting-periods-service"
    );
    const { computePeriodMetrics } = await import(
      "@/lib/services/periode-metrics-service"
    );

    // Dapatkan periode aktif (OPEN). Pada mode demo, jangan pernah membuat periode baru.
    const currentPeriod = isDemo
      ? await listAccountingPeriods().then(
          (list) => list.find((p) => p.status === "OPEN") ?? list[0] ?? null,
        )
      : await getOrCreateOpenPeriod();
    const periodeLabel = currentPeriod
      ? formatPeriodLabel(currentPeriod.period_key)
      : "Mode Demo";

    if (isDemo && !currentPeriod) {
      return NextResponse.json({
        cashBooks: [],
        systemMetrics: {
          omzet: 0,
          biaya_operasional: 0,
          biaya_bahan: 0,
          laba_bersih: 0,
          saldo: 0,
          modal_kas: 0,
          saldo_kasbon: 0,
          kas: 0,
        },
        actorSummarySeed: buildRingkasanPengurusCepat({
          actors: [],
          roles: [],
          latestSystemMetrics: { laba_bersih: 0 },
        }),
        periodeLabel,
        periodeId: null,
        activePeriod: null,
      });
    }

    const activePeriod = currentPeriod!;
    const sb = await getDatasetSupabaseClient(dataset);
    if (sb) {
      if (!isDemo) {
        await ensureLatestCashbookMetricsFresh();
      }
      const [cashBooks, latestMap, periodMetrics, actors, roles] = await Promise.all([
        fetchKeuanganCashBookByPeriod(activePeriod.id),
        getLatestPerFormulaKey(), // saldo, modal_kas, saldo_kasbon, kas tetap global
        computePeriodMetrics(activePeriod.id),
        listBusinessActors({ includeInactive: false }),
        listActorRoles(),
      ]);

      const systemMetrics = {
        // Metrik periode: reset setiap tutup periode
        omzet: periodMetrics.omzet,
        biaya_operasional: periodMetrics.biaya_operasional,
        biaya_bahan: periodMetrics.biaya_bahan,
        laba_bersih: periodMetrics.laba_bersih,
        // Metrik global: tidak reset (kas fisik tidak hilang saat tutup buku)
        saldo: latestMap.saldo ?? 0,
        modal_kas: latestMap.modal_kas ?? 0,
        saldo_kasbon: latestMap.saldo_kasbon ?? 0,
        kas: latestMap.kas ?? 0,
      };

      const cashBooksWithDeletable = (cashBooks || []).map(
        (row: Record<string, unknown>) => ({
          ...row,
          dapat_dihapus: isDemo
            ? false
            : canDeleteCashBookEntry({
                reference_type: (row.reference_type as string) ?? null,
                keperluan: (row.keperluan as string) ?? null,
              }),
        }),
      );

      return NextResponse.json({
        cashBooks: cashBooksWithDeletable,
        systemMetrics,
        actorSummarySeed: buildRingkasanPengurusCepat({
          actors,
          roles,
          latestSystemMetrics: systemMetrics,
        }),
        periodeLabel,
        periodeId: activePeriod.id,
        activePeriod: {
          startDate: activePeriod.start_date,
          endDate: activePeriod.end_date,
        },
      });
    }

    // SQLite fallback (hanya untuk non-demo)
    if (isDemo) {
      return NextResponse.json(
        { error: "Dataset demo tidak tersedia" },
        { status: 503 },
      );
    }
    const cashBooks =
      (await db.queryRaw(
        `SELECT * FROM keuangan
         WHERE periode_id = ?
           AND COALESCE(status_transaksi, 'POSTED') <> 'VOIDED'
         ORDER BY urutan_tampilan DESC, dibuat_pada DESC`,
        [activePeriod.id],
      )) || [];

    const [latestMap, periodMetrics, actors, roles] = await Promise.all([
      getLatestPerFormulaKey(),
      computePeriodMetrics(activePeriod.id),
      listBusinessActors({ includeInactive: false }),
      listActorRoles(),
    ]);

    const systemMetrics = {
      omzet: periodMetrics.omzet,
      biaya_operasional: periodMetrics.biaya_operasional,
      biaya_bahan: periodMetrics.biaya_bahan,
      laba_bersih: periodMetrics.laba_bersih,
      saldo: latestMap.saldo ?? 0,
      modal_kas: latestMap.modal_kas ?? 0,
      saldo_kasbon: latestMap.saldo_kasbon ?? 0,
      kas: latestMap.kas ?? 0,
    };

    const cashBooksWithDeletable = (cashBooks as Record<string, unknown>[]).map(
      (row) => ({
        ...row,
        dapat_dihapus: canDeleteCashBookEntry({
          reference_type: (row.reference_type as string) ?? null,
          keperluan: (row.keperluan as string) ?? null,
        }),
      }),
    );

    return NextResponse.json({
      cashBooks: cashBooksWithDeletable,
      systemMetrics,
      actorSummarySeed: buildRingkasanPengurusCepat({
        actors,
        roles,
        latestSystemMetrics: systemMetrics,
      }),
      periodeLabel,
      periodeId: activePeriod.id,
      activePeriod: {
        startDate: activePeriod.start_date,
        endDate: activePeriod.end_date,
      },
    });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    console.error("GET /api/keuangan/cash-book error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data keuangan" },
      { status: 500 },
    );
  }
}

function isClientValidationMessage(msg: string): boolean {
  return (
    msg.includes("wajib diisi") ||
    msg.includes("Tidak boleh mengisi debit dan kredit") ||
    msg.includes("Debit atau kredit harus diisi")
  );
}

export async function POST(request: NextRequest) {
  try {
    const sesi = await requireAdminOrManager();
    const hasil = skemaPencatatanKas.safeParse(
      await request.json().catch(() => null),
    );
    if (!hasil.success) {
      return NextResponse.json(
        { error: "Periksa tanggal, kategori, dan nominal transaksi." },
        { status: 422 },
      );
    }
    const {
      tanggal,
      kategori_transaksi,
      debit = 0,
      kredit = 0,
      keperluan = "",
      catatan = "",
    } = hasil.data;

    const { cashBook } = await createCashBookEntry({
      tanggal,
      kategori_transaksi,
      debit,
      kredit,
      keperluan,
      catatan,
      dibuat_oleh: sesi.uid,
    });

    return NextResponse.json(
      { message: "Transaksi berhasil ditambahkan", cashBook },
      { status: 201 },
    );
  } catch (error: unknown) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    if (error instanceof Error && error.message === pesanPeriodeKasTertutup) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    console.error("Gagal mencatat transaksi buku kas:", error);
    const msg = error instanceof Error ? error.message : "";
    if (msg && isClientValidationMessage(msg)) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Gagal menambahkan transaksi" },
      { status: 500 },
    );
  }
}
