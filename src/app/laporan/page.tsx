"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import ToastNotifikasi, {
  NotificationToastProps,
} from "@/components/ToastNotifikasi";
import { ChartIcon } from "@/components/icons/PageIcons";
import {
  ClipboardIcon,
  DocumentIcon,
  UnduhIcon,
} from "@/components/icons/ContentIcons";
import { getFormalAccountingReportAction } from "./actions";
import ModalLaporanBulanan from "./ModalLaporanBulanan";
import { fetchSessionUser, getCachedSessionUser } from "@/lib/client-session";

interface User {
  id: string;
  role: string;
  aktif_status: number;
}

type ReportType = "cash" | "profit-loss" | "inventory" | "pos" | "receivables";

interface FormalAccountingReport {
  cashReport: {
    totalDebit: number;
    totalCredit: number;
    netCashFlow: number;
    endingBalance: number;
    omzet: number;
    operationalExpenses: number;
    cogs: number;
    netProfit: number;
    cashOnHand: number;
    rows: Array<{
      date: string;
      category: string;
      description: string;
      debit: number;
      credit: number;
      balance: number;
      omzet: number;
      operationalExpenses: number;
      cogs: number;
      netProfit: number;
    }>;
  };
  profitLoss: {
    revenue: number;
    cogs: number;
    grossProfit: number;
    grossMargin: number;
    operationalExpenses: number;
    netProfit: number;
    netMargin: number;
    salesCount: number;
  };
  inventory: {
    trackedItems: number;
    lowStockItems: number;
    inventoryValue: number;
    items: Array<{
      id: string;
      name: string;
      stock: number;
      unit: string;
      averageCost: number;
      value: number;
      lowStock: boolean;
    }>;
  };
  salesMargin: {
    invoiceCount: number;
    averageMargin: number;
    rows: Array<{
      invoice: string;
      date: string;
      customerName: string;
      revenue: number;
      cogs: number;
      grossProfit: number;
      grossMargin: number;
      itemCount: number;
    }>;
  };
  receivables: {
    count: number;
    totalOutstanding: number;
    rows: Array<{
      invoice: string;
      customerName: string;
      amount: number;
      paid: number;
      remaining: number;
      status: string;
      date: string;
    }>;
  };
  payables: {
    count: number;
    totalOutstanding: number;
    rows: Array<{
      purchaseNumber: string;
      invoiceNumber: string;
      vendorName: string;
      amount: number;
      paid: number;
      remaining: number;
      status: string;
      date: string;
    }>;
  };
}

function getMonthStart(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

function getTodayKey(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
}

function getLastMonthRange(): { start: string; end: string } {
  const now = new Date();
  const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0);
  const prevStart = new Date(prevEnd.getFullYear(), prevEnd.getMonth(), 1);
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { start: fmt(prevStart), end: fmt(prevEnd) };
}

function getYearStart(): string {
  return `${new Date().getFullYear()}-01-01`;
}

function formatDateLabel(raw: string): string {
  const bagian = String(raw || "").slice(0, 10).split("-").map(Number);
  if (bagian.length !== 3 || bagian.some((n) => !n)) return raw;
  return new Date(bagian[0], bagian[1] - 1, bagian[2]).toLocaleDateString(
    "id-ID",
    { day: "2-digit", month: "short", year: "numeric" },
  );
}

function csvEscape(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

function labelStatusTagihan(raw: string): string {
  const s = String(raw || "").toUpperCase();
  if (s === "LUNAS") return "Lunas";
  if (s === "SEBAGIAN") return "Sebagian";
  if (s === "HUTANG") return "Belum Dibayar";
  if (s === "AKTIF") return "Aktif";
  return raw || "—";
}

const REPORT_TABS: Array<{
  id: ReportType;
  title: string;
  description: string;
}> = [
  {
    id: "cash",
    title: "Laporan Kas",
    description: "Transaksi kas, saldo akhir, omzet, biaya, dan laba.",
  },
  {
    id: "profit-loss",
    title: "Laba Rugi",
    description: "Omzet, HPP, laba kotor, biaya operasional, dan laba bersih.",
  },
  {
    id: "inventory",
    title: "Persediaan",
    description: "Stok, HPP rata-rata, dan nilai persediaan saat ini.",
  },
  {
    id: "pos",
    title: "Margin Penjualan",
    description: "Faktur, HPP snapshot, laba kotor, dan margin.",
  },
  {
    id: "receivables",
    title: "Hutang & Piutang",
    description: "Ringkasan hutang vendor dan piutang pelanggan aktif.",
  },
];

export default function ReportsPage() {
  const router = useRouter();
  const initialUser =
    typeof window !== "undefined"
      ? (getCachedSessionUser() as User | null)
      : null;
  const [currentUser, setCurrentUser] = useState<User | null>(initialUser);
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);
  const [selectedReportType, setSelectedReportType] =
    useState<ReportType>("cash");
  const [startDate, setStartDate] = useState(getMonthStart);
  const [endDate, setEndDate] = useState(getTodayKey);
  const [appliedPeriod, setAppliedPeriod] = useState<{
    startDate: string;
    endDate: string;
  } | null>(null);
  const [formalReport, setFormalReport] =
    useState<FormalAccountingReport | null>(null);
  const [loadingFormalReport, setLoadingFormalReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [showModalLaporan, setShowModalLaporan] = useState(false);
  const loading = currentUser === null;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const user = await fetchSessionUser();
      if (cancelled) return;
      if (!user) {
        router.push("/auth/login");
        return;
      }

      if (
        user.role !== "admin" &&
        user.role !== "manager" &&
        user.role !== "demo"
      ) {
        router.push("/beranda");
        return;
      }

      setCurrentUser({
        id: user.id,
        role: user.role,
        aktif_status: user.aktif_status,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const showMsg = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
  };

  const periodeBerubah =
    appliedPeriod !== null &&
    (appliedPeriod.startDate !== startDate || appliedPeriod.endDate !== endDate);

  const activeTabMeta = useMemo(
    () =>
      REPORT_TABS.find((t) => t.id === selectedReportType) ?? REPORT_TABS[0],
    [selectedReportType],
  );

  const handleLoadFormalReport = async (override?: {
    start: string;
    end: string;
  }) => {
    const from = override?.start ?? startDate;
    const to = override?.end ?? endDate;
    if (!from || !to) {
      showMsg("error", "Tanggal awal dan tanggal akhir wajib diisi");
      return;
    }
    if (from > to) {
      showMsg(
        "error",
        "Tanggal awal tidak boleh lebih besar dari tanggal akhir",
      );
      return;
    }

    setLoadingFormalReport(true);
    setReportError(null);
    try {
      const report = await getFormalAccountingReportAction({
        startDate: from,
        endDate: to,
      });
      setFormalReport(report as FormalAccountingReport);
      setAppliedPeriod({ startDate: from, endDate: to });
      showMsg("success", "Laporan diperbarui");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Gagal memuat laporan akuntansi.";
      setReportError(msg);
      showMsg("error", msg);
    } finally {
      setLoadingFormalReport(false);
    }
  };

  const handleExportCsv = () => {
    if (!formalReport || !appliedPeriod) return;
    const lines: string[] = [];
    const pushRow = (cells: unknown[]) => {
      lines.push(cells.map(csvEscape).join(","));
    };

    const suffix = `${appliedPeriod.startDate}_${appliedPeriod.endDate}`;

    if (selectedReportType === "cash") {
      pushRow(["Tanggal", "Kategori", "Keterangan", "Debit", "Kredit", "Saldo"]);
      for (const r of formalReport.cashReport.rows) {
        pushRow([r.date, r.category, r.description, r.debit, r.credit, r.balance]);
      }
    } else if (selectedReportType === "profit-loss") {
      pushRow(["Uraian", "Jumlah (Rp)", "Keterangan"]);
      pushRow([
        "Omzet / Pendapatan",
        formalReport.profitLoss.revenue,
        `${formalReport.profitLoss.salesCount} faktur`,
      ]);
      pushRow(["HPP (Harga Pokok Penjualan)", formalReport.profitLoss.cogs, ""]);
      pushRow([
        "Laba Kotor",
        formalReport.profitLoss.grossProfit,
        `Margin ${formalReport.profitLoss.grossMargin.toFixed(2)}%`,
      ]);
      pushRow([
        "Biaya Operasional",
        formalReport.profitLoss.operationalExpenses,
        "",
      ]);
      pushRow([
        "Laba Bersih",
        formalReport.profitLoss.netProfit,
        `Net margin ${formalReport.profitLoss.netMargin.toFixed(2)}%`,
      ]);
    } else if (selectedReportType === "inventory") {
      pushRow(["Barang", "Stok", "Satuan", "HPP Rata-rata", "Nilai", "Stok Menipis"]);
      for (const item of formalReport.inventory.items) {
        pushRow([
          item.name,
          item.stock,
          item.unit,
          item.averageCost,
          item.value,
          item.lowStock ? "Ya" : "Tidak",
        ]);
      }
    } else if (selectedReportType === "pos") {
      pushRow(["Faktur", "Tanggal", "Pelanggan", "Omzet", "HPP", "Laba Kotor", "Margin (%)"]);
      for (const r of formalReport.salesMargin.rows) {
        pushRow([
          r.invoice,
          r.date,
          r.customerName,
          r.revenue,
          r.cogs,
          r.grossProfit,
          r.grossMargin.toFixed(2),
        ]);
      }
    } else if (selectedReportType === "receivables") {
      pushRow(["Jenis", "Nomor", "Pihak", "Tanggal", "Total", "Terbayar", "Sisa", "Status"]);
      for (const r of formalReport.receivables.rows) {
        pushRow([
          "PIUTANG",
          r.invoice,
          r.customerName,
          r.date,
          r.amount,
          r.paid,
          r.remaining,
          labelStatusTagihan(r.status),
        ]);
      }
      for (const p of formalReport.payables.rows) {
        pushRow([
          "HUTANG",
          p.purchaseNumber || p.invoiceNumber,
          p.vendorName,
          p.date,
          p.amount,
          p.paid,
          p.remaining,
          labelStatusTagihan(p.status),
        ]);
      }
    }

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-${selectedReportType}-${suffix}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--blue)] border-t-transparent dark:border-[var(--cyan)] dark:border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header merek gemiprint */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800">
        <div className="min-w-0">
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <ChartIcon size={32} className="shrink-0 text-[var(--cyan)]" />
            Pusat Laporan
          </h1>
          <p className="mt-1 text-sm text-blue-50">
            Laporan resmi usaha gemiprint — dihitung langsung dari transaksi,
            HPP snapshot, persediaan, piutang, hutang, dan buku kas.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModalLaporan(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--cyan)] px-4 py-2.5 text-sm font-bold text-[var(--navy)] shadow-sm transition hover:bg-cyan-200 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
        >
          <DocumentIcon size={18} />
          Laporan Bulanan A4
        </button>
      </div>

      {/* Tab jenis laporan */}
      <div
        role="tablist"
        aria-label="Jenis laporan"
        className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-900"
      >
        {REPORT_TABS.map((tab) => {
          const active = selectedReportType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedReportType(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-[var(--navy)] text-white shadow-sm dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {tab.title}
            </button>
          );
        })}
      </div>

      {/* Bar periode & ekspor (selalu mendahului ringkasan) */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-end">
            <div>
              <label
                htmlFor="laporan-dari"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Dari Tanggal
              </label>
              <input
                id="laporan-dari"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              />
            </div>
            <div>
              <label
                htmlFor="laporan-sampai"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Sampai Tanggal
              </label>
              <input
                id="laporan-sampai"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              />
            </div>
            <button
              type="button"
              onClick={() => handleLoadFormalReport()}
              disabled={loadingFormalReport}
              className="rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 sm:col-span-2 lg:col-span-1"
            >
              {loadingFormalReport ? "Memuat..." : "Muat Laporan"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const s = getMonthStart();
                const e = getTodayKey();
                setStartDate(s);
                setEndDate(e);
                void handleLoadFormalReport({ start: s, end: e });
              }}
              className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Bulan Ini
            </button>
            <button
              type="button"
              onClick={() => {
                const { start, end } = getLastMonthRange();
                setStartDate(start);
                setEndDate(end);
                void handleLoadFormalReport({ start, end });
              }}
              className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Bulan Lalu
            </button>
            <button
              type="button"
              onClick={() => {
                const s = getYearStart();
                const e = getTodayKey();
                setStartDate(s);
                setEndDate(e);
                void handleLoadFormalReport({ start: s, end: e });
              }}
              className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Tahun Ini
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!formalReport || loadingFormalReport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--blue)] bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[var(--blue)] transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[var(--cyan)] dark:bg-cyan-950/40 dark:text-[var(--cyan)] dark:hover:bg-cyan-900/50"
            >
              <UnduhIcon size={14} />
              Ekspor CSV
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{activeTabMeta.description}</span>
          {appliedPeriod && (
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Data termuat: {formatDateLabel(appliedPeriod.startDate)} –{" "}
              {formatDateLabel(appliedPeriod.endDate)}
            </span>
          )}
          {periodeBerubah && (
            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
              Tanggal diubah — klik Muat Laporan untuk memperbarui
            </span>
          )}
        </div>
      </div>

      {/* Status galat */}
      {reportError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <span>{reportError}</span>
          <button
            type="button"
            onClick={() => handleLoadFormalReport()}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Isi laporan */}
      {!formalReport ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white/80 p-10 text-center dark:border-slate-700 dark:bg-slate-900/80">
          <ClipboardIcon
            size={44}
            className="mx-auto mb-3 text-slate-300 dark:text-slate-600"
          />
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            {loadingFormalReport
              ? "Sedang menghitung laporan..."
              : "Pilih periode lalu klik Muat Laporan"}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Kamu juga bisa memilih pintasan Bulan Ini, Bulan Lalu, atau Tahun
            Ini di atas.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {selectedReportType === "cash" && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <MetricCard
                  label="Saldo Akhir"
                  value={formatRupiah(formalReport.cashReport.endingBalance)}
                  accent="navy"
                />
                <MetricCard
                  label="Kas Masuk (Debit)"
                  value={formatRupiah(formalReport.cashReport.totalDebit)}
                  accent="emerald"
                />
                <MetricCard
                  label="Kas Keluar (Kredit)"
                  value={formatRupiah(formalReport.cashReport.totalCredit)}
                  accent="rose"
                />
                <MetricCard
                  label="Omzet"
                  value={formatRupiah(formalReport.cashReport.omzet)}
                  accent="blue"
                />
                <MetricCard
                  label="Total Biaya (Operasional + HPP)"
                  value={formatRupiah(
                    formalReport.cashReport.operationalExpenses +
                      formalReport.cashReport.cogs,
                  )}
                  detail={`Operasional ${formatRupiah(formalReport.cashReport.operationalExpenses)} · HPP ${formatRupiah(formalReport.cashReport.cogs)}`}
                  accent="slate"
                />
                <MetricCard
                  label="Laba Bersih"
                  value={formatRupiah(formalReport.cashReport.netProfit)}
                  accent="amber"
                />
              </div>
              <FormalTable
                columns={[
                  { label: "Tanggal" },
                  { label: "Kategori" },
                  { label: "Keterangan" },
                  { label: "Debit", align: "right" },
                  { label: "Kredit", align: "right" },
                  { label: "Saldo", align: "right" },
                ]}
                rows={formalReport.cashReport.rows.map((row) => [
                  formatDateLabel(row.date),
                  row.category,
                  row.description,
                  formatRupiah(row.debit),
                  formatRupiah(row.credit),
                  formatRupiah(row.balance),
                ])}
              />
            </>
          )}

          {selectedReportType === "profit-loss" && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <MetricCard
                  label="Pendapatan / Omzet"
                  value={formatRupiah(formalReport.profitLoss.revenue)}
                  detail={`${formalReport.profitLoss.salesCount} faktur penjualan`}
                  accent="emerald"
                />
                <MetricCard
                  label="Total HPP + Biaya Operasional"
                  value={formatRupiah(
                    formalReport.profitLoss.cogs +
                      formalReport.profitLoss.operationalExpenses,
                  )}
                  detail={`HPP ${formatRupiah(formalReport.profitLoss.cogs)}`}
                  accent="rose"
                />
                <MetricCard
                  label="Laba Bersih"
                  value={formatRupiah(formalReport.profitLoss.netProfit)}
                  detail={`Net margin ${formalReport.profitLoss.netMargin.toFixed(2)}%`}
                  accent="blue"
                />
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="border-b border-slate-200 bg-[var(--navy)] px-4 py-3 text-white dark:border-slate-700">
                  <h2 className="text-sm font-bold uppercase tracking-wide">
                    Rincian Laba Rugi
                  </h2>
                </div>
                <div className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                  <StatementRow
                    label="Pendapatan / Omzet"
                    detail={`${formalReport.profitLoss.salesCount} faktur`}
                    value={formatRupiah(formalReport.profitLoss.revenue)}
                    bold
                  />
                  <StatementRow
                    label="Harga Pokok Penjualan (HPP)"
                    value={`− ${formatRupiah(formalReport.profitLoss.cogs)}`}
                    indent
                  />
                  <StatementRow
                    label="Laba Kotor"
                    detail={`Margin kotor ${formalReport.profitLoss.grossMargin.toFixed(2)}%`}
                    value={formatRupiah(formalReport.profitLoss.grossProfit)}
                    bold
                    tone="blue"
                  />
                  <StatementRow
                    label="Biaya Operasional"
                    value={`− ${formatRupiah(formalReport.profitLoss.operationalExpenses)}`}
                    indent
                  />
                  <StatementRow
                    label="Laba Bersih"
                    detail={`Net margin ${formalReport.profitLoss.netMargin.toFixed(2)}%`}
                    value={formatRupiah(formalReport.profitLoss.netProfit)}
                    bold
                    tone={
                      formalReport.profitLoss.netProfit >= 0
                        ? "emerald"
                        : "rose"
                    }
                  />
                </div>
              </div>
            </>
          )}

          {selectedReportType === "inventory" && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <MetricCard
                  label="Nilai Persediaan"
                  value={formatRupiah(formalReport.inventory.inventoryValue)}
                  accent="emerald"
                />
                <MetricCard
                  label="Item Dilacak"
                  value={String(formalReport.inventory.trackedItems)}
                  accent="blue"
                />
                <MetricCard
                  label="Stok Menipis"
                  value={String(formalReport.inventory.lowStockItems)}
                  accent={
                    formalReport.inventory.lowStockItems > 0 ? "rose" : "slate"
                  }
                />
              </div>
              <FormalTable
                columns={[
                  { label: "Barang" },
                  { label: "Stok", align: "right" },
                  { label: "HPP Rata-rata", align: "right" },
                  { label: "Nilai", align: "right" },
                ]}
                rows={formalReport.inventory.items.map((item) => [
                  item.lowStock ? `${item.name} (Menipis)` : item.name,
                  `${item.stock.toLocaleString("id-ID")} ${item.unit}`,
                  formatRupiah(item.averageCost),
                  formatRupiah(item.value),
                ])}
              />
            </>
          )}

          {selectedReportType === "pos" && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <MetricCard
                  label="Faktur"
                  value={String(formalReport.salesMargin.invoiceCount)}
                  accent="blue"
                />
                <MetricCard
                  label="Rata-rata Margin"
                  value={`${formalReport.salesMargin.averageMargin.toFixed(2)}%`}
                  accent="navy"
                />
                <MetricCard
                  label="Laba Kotor"
                  value={formatRupiah(formalReport.profitLoss.grossProfit)}
                  accent="emerald"
                />
              </div>
              <FormalTable
                columns={[
                  { label: "Faktur" },
                  { label: "Pelanggan" },
                  { label: "Omzet", align: "right" },
                  { label: "HPP", align: "right" },
                  { label: "Laba", align: "right" },
                  { label: "Margin", align: "right" },
                ]}
                rows={formalReport.salesMargin.rows.map((row) => [
                  row.invoice,
                  row.customerName,
                  formatRupiah(row.revenue),
                  formatRupiah(row.cogs),
                  formatRupiah(row.grossProfit),
                  `${row.grossMargin.toFixed(2)}%`,
                ])}
              />
            </>
          )}

          {selectedReportType === "receivables" && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <MetricCard
                  label="Piutang Belum Lunas (Kas Masuk)"
                  value={formatRupiah(
                    formalReport.receivables.totalOutstanding,
                  )}
                  detail={`${formalReport.receivables.count} faktur terbuka`}
                  accent="emerald"
                />
                <MetricCard
                  label="Hutang Vendor (Kas Keluar)"
                  value={formatRupiah(formalReport.payables.totalOutstanding)}
                  detail={`${formalReport.payables.count} tagihan terbuka`}
                  accent="rose"
                />
              </div>
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <FormalTable
                  title="Piutang Pelanggan"
                  columns={[
                    { label: "Faktur" },
                    { label: "Pelanggan" },
                    { label: "Sisa", align: "right" },
                    { label: "Status" },
                  ]}
                  rows={formalReport.receivables.rows.map((row) => [
                    row.invoice,
                    row.customerName,
                    formatRupiah(row.remaining),
                    labelStatusTagihan(row.status),
                  ])}
                />
                <FormalTable
                  title="Hutang Vendor"
                  columns={[
                    { label: "Pembelian" },
                    { label: "Vendor" },
                    { label: "Sisa", align: "right" },
                    { label: "Status" },
                  ]}
                  rows={formalReport.payables.rows.map((row) => [
                    row.purchaseNumber || row.invoiceNumber,
                    row.vendorName,
                    formatRupiah(row.remaining),
                    labelStatusTagihan(row.status),
                  ])}
                />
              </div>
            </>
          )}
        </div>
      )}

      {showModalLaporan && (
        <ModalLaporanBulanan
          onClose={() => setShowModalLaporan(false)}
          showNotification={showMsg}
        />
      )}

      {notice && (
        <ToastNotifikasi type={notice.type} message={notice.message} />
      )}
    </div>
  );
}

function StatementRow({
  label,
  detail,
  value,
  bold = false,
  indent = false,
  tone = "default",
}: {
  label: string;
  detail?: string;
  value: string;
  bold?: boolean;
  indent?: boolean;
  tone?: "default" | "blue" | "emerald" | "rose";
}) {
  const toneCls = {
    default: "bg-white dark:bg-slate-900",
    blue: "bg-blue-50/70 dark:bg-blue-950/30",
    emerald: "bg-emerald-50/80 dark:bg-emerald-950/30",
    rose: "bg-rose-50/80 dark:bg-rose-950/30",
  }[tone];

  const valCls = {
    default: "text-slate-900 dark:text-slate-100",
    blue: "text-[var(--blue)] dark:text-[var(--cyan)]",
    emerald: "text-emerald-700 dark:text-emerald-300",
    rose: "text-rose-700 dark:text-rose-300",
  }[tone];

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 ${toneCls}`}
    >
      <div className={indent ? "pl-4" : ""}>
        <p
          className={
            bold
              ? "font-bold text-slate-900 dark:text-white"
              : "text-slate-700 dark:text-slate-300"
          }
        >
          {label}
        </p>
        {detail && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{detail}</p>
        )}
      </div>
      <span
        className={`tabular-nums ${bold ? "text-base font-bold" : "font-medium"} ${valCls}`}
      >
        {value}
      </span>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
  accent,
}: {
  label: string;
  value: string;
  detail?: string;
  accent: "navy" | "blue" | "emerald" | "rose" | "amber" | "slate";
}) {
  const borderCls = {
    navy: "border-l-[var(--navy)] dark:border-l-[var(--cyan)]",
    blue: "border-l-[var(--blue)] dark:border-l-blue-400",
    emerald: "border-l-emerald-500 dark:border-l-emerald-400",
    rose: "border-l-rose-500 dark:border-l-rose-400",
    amber: "border-l-amber-500 dark:border-l-amber-400",
    slate: "border-l-slate-400 dark:border-l-slate-500",
  }[accent];

  return (
    <div
      className={`rounded-xl border border-slate-200 border-l-4 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 ${borderCls}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
        {value}
      </p>
      {detail && (
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {detail}
        </p>
      )}
    </div>
  );
}

function FormalTable({
  title,
  columns,
  rows,
}: {
  title?: string;
  columns: Array<{ label: string; align?: "left" | "right" }>;
  rows: string[][];
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      {title && (
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
          {title} ({rows.length})
        </div>
      )}

      {rows.length === 0 ? (
        <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Tidak ada data untuk periode ini.
        </div>
      ) : (
        <>
          {/* Desktop */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead className="bg-[var(--navy)] text-xs font-semibold uppercase tracking-wide text-white">
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.label}
                      className={`px-4 py-3 ${col.align === "right" ? "text-right" : "text-left"}`}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800 dark:divide-slate-800 dark:text-slate-200">
                {rows.map((row, i) => (
                  <tr
                    key={i}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className={`px-4 py-3 ${
                          columns[j]?.align === "right"
                            ? "text-right tabular-nums"
                            : "text-left"
                        } ${j === 0 ? "font-semibold text-slate-900 dark:text-white" : ""}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Kartu ponsel */}
          <div className="divide-y divide-slate-200 dark:divide-slate-800 md:hidden">
            {rows.map((row, i) => (
              <div key={i} className="space-y-1.5 p-4 text-sm">
                <p className="font-bold text-slate-900 dark:text-white">
                  {row[0]}
                </p>
                <div className="grid grid-cols-1 gap-1">
                  {row.slice(1).map((cell, idx) => {
                    const col = columns[idx + 1];
                    return (
                      <div
                        key={idx}
                        className="flex items-start justify-between gap-3 text-xs"
                      >
                        <span className="shrink-0 text-slate-500 dark:text-slate-400">
                          {col?.label}
                        </span>
                        <span
                          className={`text-right font-medium text-slate-800 dark:text-slate-200 ${
                            col?.align === "right" ? "tabular-nums" : ""
                          }`}
                        >
                          {cell}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
