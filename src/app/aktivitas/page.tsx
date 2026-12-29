"use client";

/**
 * Halaman Log Audit — catatan permanen hanya-baca dan tab Laporan PPN.
 */

import { Fragment, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LaporanPpnPanel from "@/components/LaporanPpnPanel";
import { getAuditLogAction } from "./actions";
import { SearchIcon } from "@/components/icons/ContentIcons";
import { AuditLogIcon } from "@/components/icons/PageIcons";

interface AuditEvent {
  id: string;
  kind: "PURCHASE_VOID" | "SALE_VOID" | "ADJUSTMENT" | "WASTE" | "NSFP_CANCEL";
  occurred_at: string;
  title: string;
  reason?: string | null;
  actor_id?: string | null;
  ref_id?: string | null;
  amount?: number | null;
  amount_label?: string | null;
}

const KIND_META: Record<
  AuditEvent["kind"],
  { label: string; badgeClass: string }
> = {
  PURCHASE_VOID: {
    label: "Pembelian dibatalkan",
    badgeClass:
      "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
  },
  SALE_VOID: {
    label: "Penjualan dibatalkan",
    badgeClass:
      "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200",
  },
  ADJUSTMENT: {
    label: "Penyesuaian stok",
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  },
  WASTE: {
    label: "Barang rusak",
    badgeClass: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
  },
  NSFP_CANCEL: {
    label: "NSFP batal",
    badgeClass:
      "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100",
  },
};

const KIND_ORDER: AuditEvent["kind"][] = [
  "PURCHASE_VOID",
  "SALE_VOID",
  "ADJUSTMENT",
  "WASTE",
  "NSFP_CANCEL",
];

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatAmountSummary(event: AuditEvent): string | null {
  if (!event.amount_label) return null;
  if (
    event.amount != null &&
    (event.kind === "PURCHASE_VOID" || event.kind === "SALE_VOID")
  ) {
    return `${event.amount_label}: Rp ${Number(event.amount).toLocaleString("id-ID")}`;
  }
  return event.amount_label;
}

type AuditTab = "activity" | "ppn";

export default function AktivitasPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabFromUrl: AuditTab =
    searchParams.get("tab") === "ppn" ? "ppn" : "activity";
  const [activeTab, setActiveTab] = useState<AuditTab>(tabFromUrl);
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterKind, setFilterKind] = useState<"ALL" | AuditEvent["kind"]>(
    "ALL",
  );
  const [cari, setCari] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [appliedRange, setAppliedRange] = useState<{
    from: string;
    to: string;
  }>({ from: "", to: "" });
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const load = async (rangeFrom = from, rangeTo = to) => {
    setLoading(true);
    setError(null);
    try {
      const rows = await getAuditLogAction({
        from: rangeFrom || undefined,
        to: rangeTo || undefined,
        limit: 500,
      });
      setEvents(rows as AuditEvent[]);
      setAppliedRange({ from: rangeFrom, to: rangeTo });
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat log aktivitas.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load("", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setActiveTab(tabFromUrl);
  }, [tabFromUrl]);

  const toggleExpand = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // 1) Filter pencarian sebelum hitung jumlah per jenis
  const eventsBySearch = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return events;
    return events.filter((e) => {
      const hay = `${e.title} ${e.reason || ""} ${e.actor_id || ""} ${e.ref_id || ""} ${KIND_META[e.kind].label}`.toLowerCase();
      return hay.includes(q);
    });
  }, [events, cari]);

  const hitunganJenis = useMemo(() => {
    const counts: Record<"ALL" | AuditEvent["kind"], number> = {
      ALL: eventsBySearch.length,
      PURCHASE_VOID: 0,
      SALE_VOID: 0,
      ADJUSTMENT: 0,
      WASTE: 0,
      NSFP_CANCEL: 0,
    };
    for (const e of eventsBySearch) {
      counts[e.kind] += 1;
    }
    return counts;
  }, [eventsBySearch]);

  // 2) Filter jenis
  const filtered = useMemo(() => {
    if (filterKind === "ALL") return eventsBySearch;
    return eventsBySearch.filter((e) => e.kind === filterKind);
  }, [eventsBySearch, filterKind]);

  const rangeChanged = appliedRange.from !== from || appliedRange.to !== to;

  const handleReset = () => {
    setCari("");
    setFilterKind("ALL");
    setFrom("");
    setTo("");
    void load("", "");
  };

  const handleTabChange = (tabId: AuditTab) => {
    setActiveTab(tabId);
    router.replace(tabId === "ppn" ? "/aktivitas?tab=ppn" : "/aktivitas", {
      scroll: false,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header merek gemiprint */}
      <div className="space-y-4 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
              <AuditLogIcon size={32} className="shrink-0 text-[var(--cyan)]" />
              {activeTab === "ppn" ? "Laporan PPN" : "Log Audit"}
            </h1>
            <p className="mt-1 text-sm text-blue-50">
              {activeTab === "ppn"
                ? "Rekap PPN Keluaran (penjualan) dan PPN Masukan (pembelian) per Masa Pajak untuk cross-check Coretax DJP."
                : "Catatan permanen hanya-baca atas pembatalan transaksi, penyesuaian stok, barang rusak, dan pembatalan NSFP."}
            </p>
          </div>
        </div>

        {/* Tab navigasi */}
        <div
          role="tablist"
          aria-label="Bagian log audit"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "activity"}
            onClick={() => handleTabChange("activity")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === "activity"
                ? "bg-[var(--cyan)] text-[var(--navy)] shadow-sm"
                : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            Aktivitas Audit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ppn"}
            onClick={() => handleTabChange("ppn")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === "ppn"
                ? "bg-[var(--cyan)] text-[var(--navy)] shadow-sm"
                : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            Laporan PPN
          </button>
        </div>
      </div>

      {activeTab === "ppn" ? (
        <LaporanPpnPanel embedded />
      ) : (
        <>
          {/* Filter rentang tanggal & pencarian */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="audit-dari"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                >
                  Dari Tanggal
                </label>
                <input
                  id="audit-dari"
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
                />
              </div>
              <div>
                <label
                  htmlFor="audit-sampai"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                >
                  Sampai Tanggal
                </label>
                <input
                  id="audit-sampai"
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
                />
              </div>
              <div>
                <label
                  htmlFor="audit-cari"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                >
                  Pencarian
                </label>
                <div className="relative">
                  <SearchIcon
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="audit-cari"
                    type="search"
                    placeholder="Pelaku, referensi, atau keterangan..."
                    value={cari}
                    onChange={(e) => setCari(e.target.value)}
                    className="w-full min-w-0 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-[var(--cyan)]"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => load()}
                  disabled={loading}
                  className="flex-1 rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
                >
                  {loading ? "Memuat..." : "Terapkan"}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={loading}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Atur Ulang
                </button>
              </div>
            </div>

            {/* Filter jenis berhitungan aktual */}
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter jenis aktivitas"
            >
              {(["ALL", ...KIND_ORDER] as const).map((k) => {
                const aktif = filterKind === k;
                const label = k === "ALL" ? "Semua" : KIND_META[k].label;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => setFilterKind(k)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      aktif
                        ? "border-[var(--navy)] bg-[var(--navy)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                        aktif
                          ? "bg-white/20 text-white dark:bg-[var(--navy)]/15 dark:text-[var(--navy)]"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {hitunganJenis[k]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Menampilkan{" "}
                <strong className="tabular-nums text-slate-700 dark:text-slate-200">
                  {filtered.length}
                </strong>{" "}
                aktivitas
                {appliedRange.from || appliedRange.to
                  ? ` (rentang ${appliedRange.from || "awal"} s.d. ${appliedRange.to || "sekarang"})`
                  : " (hingga 500 terbaru)"}
              </span>
              {rangeChanged && (
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                  Rentang tanggal berubah — klik Terapkan
                </span>
              )}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => load()}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* Tabel / daftar aktivitas */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            {loading ? (
              <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                Memuat log aktivitas...
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                Tidak ada catatan aktivitas yang cocok dengan filter ini.
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full text-sm">
                    <thead className="bg-[var(--navy)] text-left text-xs font-semibold uppercase tracking-wide text-white">
                      <tr>
                        <th className="px-4 py-3">Waktu ↓</th>
                        <th className="px-4 py-3">Pelaku</th>
                        <th className="px-4 py-3">Tindakan</th>
                        <th className="px-4 py-3">Referensi / Nilai</th>
                        <th className="px-4 py-3">Keterangan</th>
                        <th className="px-4 py-3 text-right">Rincian</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800 dark:divide-slate-800 dark:text-slate-200">
                      {filtered.map((event) => {
                        const meta = KIND_META[event.kind];
                        const isExpanded = expanded.has(event.id);
                        const detailId = `audit-detail-${event.id}`;
                        const amountText = formatAmountSummary(event);
                        return (
                          <Fragment key={event.id}>
                            <tr className="align-top hover:bg-slate-50 dark:hover:bg-slate-800/60">
                              <td className="px-4 py-3 whitespace-nowrap text-xs tabular-nums text-slate-600 dark:text-slate-300">
                                {formatDateTime(event.occurred_at)}
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                                {event.actor_id ? (
                                  <span className="font-mono break-all">
                                    {event.actor_id}
                                  </span>
                                ) : (
                                  <span className="text-slate-400 dark:text-slate-500">
                                    Tidak tercatat
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                                >
                                  {meta.label}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                                  {event.ref_id || "—"}
                                </div>
                                {amountText && (
                                  <div className="mt-0.5 tabular-nums text-slate-500 dark:text-slate-400">
                                    {amountText}
                                  </div>
                                )}
                              </td>
                              <td className="max-w-sm px-4 py-3">
                                <p className="font-semibold text-slate-900 dark:text-white line-clamp-1">
                                  {event.title}
                                </p>
                                {event.reason && (
                                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                                    {event.reason}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  aria-expanded={isExpanded}
                                  aria-controls={detailId}
                                  onClick={() => toggleExpand(event.id)}
                                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus:ring-[var(--cyan)]"
                                >
                                  {isExpanded ? "Tutup" : "Rincian"}
                                </button>
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr className="bg-slate-50/80 dark:bg-slate-950/60">
                                <td colSpan={6} className="px-4 py-3">
                                  <div
                                    id={detailId}
                                    className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                                  >
                                    <div>
                                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Objek / Judul Lengkap
                                      </p>
                                      <p className="mt-0.5 break-words font-semibold text-slate-900 dark:text-white">
                                        {event.title}
                                      </p>
                                    </div>
                                    {event.reason && (
                                      <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                          Alasan / Catatan Lengkap
                                        </p>
                                        <p className="mt-0.5 whitespace-pre-wrap break-words rounded-lg border-l-4 border-[var(--gemi)] bg-slate-50 px-3 py-2 text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
                                          {event.reason}
                                        </p>
                                      </div>
                                    )}
                                    <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 dark:text-slate-400 sm:grid-cols-3">
                                      <div>
                                        <span className="font-semibold">
                                          ID Entri:{" "}
                                        </span>
                                        <span className="font-mono break-all">
                                          {event.id}
                                        </span>
                                      </div>
                                      <div>
                                        <span className="font-semibold">
                                          Referensi:{" "}
                                        </span>
                                        <span className="font-mono break-all">
                                          {event.ref_id || "—"}
                                        </span>
                                      </div>
                                      <div>
                                        <span className="font-semibold">
                                          Waktu ISO:{" "}
                                        </span>
                                        <span className="font-mono break-all">
                                          {event.occurred_at}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Kartu responsif ponsel / tablet */}
                <div className="divide-y divide-slate-200 dark:divide-slate-800 lg:hidden">
                  {filtered.map((event) => {
                    const meta = KIND_META[event.kind];
                    const isExpanded = expanded.has(event.id);
                    const detailId = `audit-detail-mob-${event.id}`;
                    const amountText = formatAmountSummary(event);
                    return (
                      <div key={event.id} className="space-y-2 p-4 text-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                            {formatDateTime(event.occurred_at)}
                          </span>
                        </div>
                        <p className="break-words font-bold text-slate-900 dark:text-white">
                          {event.title}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                          <span>
                            Pelaku:{" "}
                            <span className="font-mono text-slate-800 dark:text-slate-200">
                              {event.actor_id || "Tidak tercatat"}
                            </span>
                          </span>
                          {event.ref_id && (
                            <span>
                              Ref:{" "}
                              <span className="font-mono text-slate-800 dark:text-slate-200">
                                {event.ref_id}
                              </span>
                            </span>
                          )}
                          {amountText && (
                            <span className="tabular-nums font-medium text-slate-700 dark:text-slate-300">
                              {amountText}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={detailId}
                          onClick={() => toggleExpand(event.id)}
                          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {isExpanded ? "Tutup Rincian" : "Lihat Rincian"}
                        </button>
                        {isExpanded && (
                          <div
                            id={detailId}
                            className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/70"
                          >
                            {event.reason && (
                              <p className="whitespace-pre-wrap break-words text-slate-700 dark:text-slate-200">
                                {event.reason}
                              </p>
                            )}
                            <p className="font-mono break-all text-slate-500 dark:text-slate-400">
                              ID: {event.id}
                            </p>
                            <p className="font-mono break-all text-slate-500 dark:text-slate-400">
                              ISO: {event.occurred_at}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
