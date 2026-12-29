"use client";

/**
 * Laporan PPN Bulanan — output untuk dasar input ke Coretax DJP.
 *
 * Menampilkan dua bagian terpisah:
 *   1. PPN Keluaran (penjualan kena PPN) dengan kolom NSFP dan NPWP pelanggan.
 *   2. PPN Masukan (pembelian kena PPN) dengan kolom faktur pajak vendor dan
 *      penanda dapat_dikreditkan.
 *
 * Catatan: ini bukan e-faktur. NSFP tetap di-input ke Coretax sendiri.
 */

import { useEffect, useMemo, useState } from "react";
import { getPpnReportAction } from "@/app/laporan-ppn/actions";
import { formatNpwp } from "@/lib/ppn-helpers";
import { DocumentIcon, UnduhIcon } from "@/components/icons/ContentIcons";

interface KeluaranRow {
  penjualan_id: string;
  nomor_faktur: string;
  tanggal_faktur_pajak: string | null;
  tanggal_transaksi: string;
  nsfp: string | null;
  pelanggan_nama: string | null;
  pelanggan_npwp: string | null;
  dpp_total: number;
  ppn_total: number;
  total_jumlah: number;
  status_transaksi: string;
}

interface MasukanRow {
  pembelian_id: string;
  nomor_pembelian: string | null;
  nomor_faktur_pajak_vendor: string | null;
  tanggal_faktur_pajak: string | null;
  tanggal_transaksi: string;
  vendor_nama: string | null;
  vendor_npwp: string | null;
  dpp_total: number;
  ppn_total: number;
  total_jumlah: number;
  dapat_dikreditkan: number;
}

interface Report {
  keluaran: KeluaranRow[];
  masukan: MasukanRow[];
  total_dpp_keluaran: number;
  total_ppn_keluaran: number;
  total_dpp_masukan: number;
  total_ppn_masukan: number;
  total_ppn_masukan_kreditable: number;
  ppn_terhutang: number;
}

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function fmt(n: number): string {
  return Number(n || 0).toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function formatTanggal(raw?: string | null): string {
  if (!raw) return "—";
  const bagian = String(raw).slice(0, 10).split("-").map(Number);
  if (bagian.length !== 3 || bagian.some((n) => !n)) return String(raw);
  return new Date(bagian[0], bagian[1] - 1, bagian[2]).toLocaleDateString(
    "id-ID",
    { day: "2-digit", month: "short", year: "numeric" },
  );
}

interface Props {
  /** Saat dipasang di dalam tab /aktivitas, hindari judul halaman ganda. */
  embedded?: boolean;
}

export default function LaporanPpnPanel({ embedded = false }: Props) {
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [appliedMasa, setAppliedMasa] = useState<{
    year: number;
    month: number;
  } | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async (targetYear = year, targetMonth = month) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPpnReportAction({
        year: targetYear,
        month: targetMonth,
      });
      setReport(data as Report);
      setAppliedMasa({ year: targetYear, month: targetMonth });
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat laporan PPN.",
      );
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(today.getFullYear(), today.getMonth() + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const masaBerubah =
    appliedMasa !== null &&
    (appliedMasa.year !== year || appliedMasa.month !== month);

  const exportCsv = () => {
    if (!report || !appliedMasa) return;
    const rows: string[] = [];
    rows.push(
      [
        "Bagian",
        "Tanggal Faktur Pajak",
        "Tanggal Transaksi",
        "NSFP / No. Faktur Pajak Vendor",
        "Nomor Faktur / Pembelian",
        "Nama Lawan Transaksi",
        "NPWP Lawan",
        "DPP",
        "PPN",
        "Total",
        "Keterangan",
      ]
        .map((c) => `"${c}"`)
        .join(","),
    );
    for (const r of report.keluaran) {
      rows.push(
        [
          "KELUARAN",
          r.tanggal_faktur_pajak || "",
          r.tanggal_transaksi,
          r.nsfp || "",
          r.nomor_faktur,
          r.pelanggan_nama || "",
          r.pelanggan_npwp || "",
          r.dpp_total,
          r.ppn_total,
          r.total_jumlah,
          r.status_transaksi,
        ]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(","),
      );
    }
    for (const r of report.masukan) {
      rows.push(
        [
          "MASUKAN",
          r.tanggal_faktur_pajak || "",
          r.tanggal_transaksi,
          r.nomor_faktur_pajak_vendor || "",
          r.nomor_pembelian || "",
          r.vendor_nama || "",
          r.vendor_npwp || "",
          r.dpp_total,
          r.ppn_total,
          r.total_jumlah,
          r.dapat_dikreditkan ? "Kreditable" : "Non-kreditable",
        ]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(","),
      );
    }
    const blob = new Blob(["\uFEFF" + rows.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-ppn-${appliedMasa.year}-${String(appliedMasa.month).padStart(2, "0")}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800">
          <div className="min-w-0">
            <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
              <DocumentIcon size={32} className="shrink-0 text-[var(--cyan)]" />
              Laporan PPN
            </h1>
            <p className="mt-1 text-sm text-blue-50">
              Rekap PPN Keluaran (penjualan) dan PPN Masukan (pembelian) per
              Masa Pajak untuk cross-check Coretax DJP.
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!report || loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--cyan)] px-4 py-2.5 text-sm font-bold text-[var(--navy)] shadow-sm transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UnduhIcon size={16} />
            Ekspor CSV
          </button>
        </div>
      )}

      {/* Kontrol Masa Pajak */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="ppn-bulan"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Masa Pajak (Bulan)
            </label>
            <select
              id="ppn-bulan"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="ppn-tahun"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Tahun Pajak
            </label>
            <input
              id="ppn-tahun"
              type="number"
              min={2020}
              max={2100}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
            />
          </div>
          <button
            type="button"
            onClick={() => load()}
            disabled={loading}
            className="rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
          >
            {loading ? "Memuat..." : "Tampilkan"}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!report || loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--blue)] bg-blue-50 px-4 py-2 text-sm font-semibold text-[var(--blue)] transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[var(--cyan)] dark:bg-cyan-950/40 dark:text-[var(--cyan)] dark:hover:bg-cyan-900/50"
          >
            <UnduhIcon size={15} />
            Ekspor CSV
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          {appliedMasa && (
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Masa pajak termuat: {MONTHS[appliedMasa.month - 1]}{" "}
              {appliedMasa.year}
            </span>
          )}
          {masaBerubah && (
            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
              Pilihan berubah — klik Tampilkan untuk memperbarui
            </span>
          )}
          <span>
            Bukan e-faktur resmi; gunakan untuk cross-check Coretax DJP.
          </span>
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

      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          Memuat laporan PPN...
        </div>
      )}

      {report && !loading && (
        <>
          {/* Ringkasan */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard
              label="DPP Keluaran"
              hint="Dasar Pengenaan Pajak penjualan"
              value={report.total_dpp_keluaran}
              accent="navy"
            />
            <SummaryCard
              label="PPN Keluaran"
              hint={`${report.keluaran.length} faktur penjualan kena PPN`}
              value={report.total_ppn_keluaran}
              accent="emerald"
            />
            <SummaryCard
              label="PPN Masukan Kreditable"
              hint={`Dari total Rp ${fmt(report.total_ppn_masukan)}`}
              value={report.total_ppn_masukan_kreditable}
              accent="blue"
            />
            <SummaryCard
              label={
                report.ppn_terhutang >= 0
                  ? "PPN Kurang Bayar"
                  : "PPN Lebih Bayar"
              }
              hint="PPN Keluaran − Masukan Kreditable"
              value={Math.abs(report.ppn_terhutang)}
              accent={report.ppn_terhutang >= 0 ? "amber" : "slate"}
            />
          </div>

          {/* PPN Keluaran */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/80">
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">
                  PPN Keluaran — Penjualan ({report.keluaran.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Total DPP Rp {fmt(report.total_dpp_keluaran)}
                </p>
              </div>
              <span className="text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                Total PPN: Rp {fmt(report.total_ppn_keluaran)}
              </span>
            </div>

            {report.keluaran.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Tidak ada penjualan kena PPN pada masa pajak ini.
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full text-sm">
                    <thead className="bg-[var(--navy)] text-xs font-semibold uppercase tracking-wide text-white">
                      <tr>
                        <th className="px-4 py-2.5 text-left">Tgl Faktur</th>
                        <th className="px-4 py-2.5 text-left">NSFP</th>
                        <th className="px-4 py-2.5 text-left">Faktur</th>
                        <th className="px-4 py-2.5 text-left">Pelanggan</th>
                        <th className="px-4 py-2.5 text-left">NPWP</th>
                        <th className="px-4 py-2.5 text-right">DPP (Rp)</th>
                        <th className="px-4 py-2.5 text-right">PPN (Rp)</th>
                        <th className="px-4 py-2.5 text-right">Total (Rp)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800 dark:divide-slate-800 dark:text-slate-200">
                      {report.keluaran.map((r) => (
                        <tr
                          key={r.penjualan_id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/60"
                        >
                          <td className="px-4 py-2.5 whitespace-nowrap">
                            {formatTanggal(
                              r.tanggal_faktur_pajak || r.tanggal_transaksi,
                            )}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                            {r.nsfp || "—"}
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white">
                            {r.nomor_faktur}
                          </td>
                          <td className="px-4 py-2.5">
                            {r.pelanggan_nama || "—"}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                            {r.pelanggan_npwp
                              ? formatNpwp(r.pelanggan_npwp)
                              : "—"}
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums">
                            {fmt(r.dpp_total)}
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums">
                            {fmt(r.ppn_total)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-bold tabular-nums text-slate-900 dark:text-white">
                            {fmt(r.total_jumlah)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="border-t border-slate-200 bg-slate-50 font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white">
                      <tr>
                        <td colSpan={5} className="px-4 py-2.5 text-right">
                          Total Keluaran
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {fmt(report.total_dpp_keluaran)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {fmt(report.total_ppn_keluaran)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {fmt(
                            report.total_dpp_keluaran +
                              report.total_ppn_keluaran,
                          )}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Kartu ponsel / tablet */}
                <div className="divide-y divide-slate-200 dark:divide-slate-800 lg:hidden">
                  {report.keluaran.map((r) => (
                    <div key={r.penjualan_id} className="space-y-1.5 p-4 text-sm">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {r.nomor_faktur}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {formatTanggal(
                              r.tanggal_faktur_pajak || r.tanggal_transaksi,
                            )}{" "}
                            · {r.pelanggan_nama || "Tanpa Nama"}
                          </p>
                        </div>
                        <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                          Rp {fmt(r.total_jumlah)}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-slate-600 dark:text-slate-400">
                        NSFP: {r.nsfp || "—"}
                        {r.pelanggan_npwp
                          ? ` · NPWP: ${formatNpwp(r.pelanggan_npwp)}`
                          : ""}
                      </p>
                      <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                        <span className="tabular-nums">
                          DPP: Rp {fmt(r.dpp_total)}
                        </span>
                        <span className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                          PPN: Rp {fmt(r.ppn_total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* PPN Masukan */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/80">
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">
                  PPN Masukan — Pembelian ({report.masukan.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Total DPP Rp {fmt(report.total_dpp_masukan)}
                </p>
              </div>
              <span className="text-sm font-bold tabular-nums text-[var(--blue)] dark:text-[var(--cyan)]">
                Kreditable: Rp {fmt(report.total_ppn_masukan_kreditable)} / Rp{" "}
                {fmt(report.total_ppn_masukan)}
              </span>
            </div>

            {report.masukan.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Tidak ada pembelian kena PPN pada masa pajak ini.
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full text-sm">
                    <thead className="bg-[var(--navy)] text-xs font-semibold uppercase tracking-wide text-white">
                      <tr>
                        <th className="px-4 py-2.5 text-left">Tgl Faktur</th>
                        <th className="px-4 py-2.5 text-left">
                          No. Faktur Vendor
                        </th>
                        <th className="px-4 py-2.5 text-left">No. Pembelian</th>
                        <th className="px-4 py-2.5 text-left">Vendor</th>
                        <th className="px-4 py-2.5 text-left">NPWP</th>
                        <th className="px-4 py-2.5 text-right">DPP (Rp)</th>
                        <th className="px-4 py-2.5 text-right">PPN (Rp)</th>
                        <th className="px-4 py-2.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800 dark:divide-slate-800 dark:text-slate-200">
                      {report.masukan.map((r) => (
                        <tr
                          key={r.pembelian_id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/60"
                        >
                          <td className="px-4 py-2.5 whitespace-nowrap">
                            {formatTanggal(
                              r.tanggal_faktur_pajak || r.tanggal_transaksi,
                            )}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                            {r.nomor_faktur_pajak_vendor || "—"}
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white">
                            {r.nomor_pembelian || "—"}
                          </td>
                          <td className="px-4 py-2.5">
                            {r.vendor_nama || "—"}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                            {r.vendor_npwp ? formatNpwp(r.vendor_npwp) : "—"}
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums">
                            {fmt(r.dpp_total)}
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums">
                            {fmt(r.ppn_total)}
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            {r.dapat_dikreditkan ? (
                              <span className="inline-flex items-center rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                                Kreditable
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                                Non-kreditable
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="border-t border-slate-200 bg-slate-50 font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white">
                      <tr>
                        <td colSpan={5} className="px-4 py-2.5 text-right">
                          Total Masukan
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {fmt(report.total_dpp_masukan)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {fmt(report.total_ppn_masukan)}
                        </td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Kartu ponsel / tablet */}
                <div className="divide-y divide-slate-200 dark:divide-slate-800 lg:hidden">
                  {report.masukan.map((r) => (
                    <div key={r.pembelian_id} className="space-y-1.5 p-4 text-sm">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {r.nomor_pembelian || "—"}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {formatTanggal(
                              r.tanggal_faktur_pajak || r.tanggal_transaksi,
                            )}{" "}
                            · {r.vendor_nama || "Tanpa Vendor"}
                          </p>
                        </div>
                        {r.dapat_dikreditkan ? (
                          <span className="inline-flex items-center rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                            Kreditable
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                            Non-kreditable
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-xs text-slate-600 dark:text-slate-400">
                        FP Vendor: {r.nomor_faktur_pajak_vendor || "—"}
                        {r.vendor_npwp
                          ? ` · NPWP: ${formatNpwp(r.vendor_npwp)}`
                          : ""}
                      </p>
                      <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                        <span className="tabular-nums">
                          DPP: Rp {fmt(r.dpp_total)}
                        </span>
                        <span className="font-semibold tabular-nums text-[var(--blue)] dark:text-[var(--cyan)]">
                          PPN: Rp {fmt(r.ppn_total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  hint,
  value,
  accent,
}: {
  label: string;
  hint?: string;
  value: number;
  accent: "navy" | "emerald" | "blue" | "amber" | "slate";
}) {
  const borderCls = {
    navy: "border-l-[var(--navy)] dark:border-l-[var(--cyan)]",
    emerald: "border-l-emerald-500 dark:border-l-emerald-400",
    blue: "border-l-[var(--blue)] dark:border-l-blue-400",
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
      <p className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
        Rp {fmt(value)}
      </p>
      {hint && (
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      )}
    </div>
  );
}
