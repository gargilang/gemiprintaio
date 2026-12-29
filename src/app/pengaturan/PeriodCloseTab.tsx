"use client";

/**
 * Tab "Tutup Periode" di Pengaturan Umum — kelola accounting_periods.
 *
 * Saat pemilik menutup periode (misal setelah lapor pajak), transaksi yang
 * tanggalnya berada di periode CLOSED akan ditolak agar laporan tetap terjaga.
 */

import { useState } from "react";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import ModalFormShell from "@/components/ModalFormShell";
import {
  listAccountingPeriodsAction,
  closePeriodAction,
  reopenPeriodAction,
} from "./period-actions";
import { useCachedData } from "@/lib/use-cached-data";

interface Period {
  id: string;
  period_key: string;
  start_date: string;
  end_date: string;
  status: "OPEN" | "CLOSED";
  closed_at?: string | null;
  closed_by?: string | null;
  catatan?: string | null;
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

export default function PeriodCloseTab() {
  const today = new Date();
  const {
    data: periods = [],
    isLoading: loading,
    mutate: mutatePeriods,
  } = useCachedData<Period[]>(
    "settings:accounting-periods",
    () => listAccountingPeriodsAction() as Promise<Period[]>,
  );
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [catatan, setCatatan] = useState("");
  const [closing, setClosing] = useState(false);
  const [notice, setNotice] = useState<{
    kind: "success" | "error";
    msg: string;
  } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: "warning" | "danger" | "info";
    onConfirm: () => void;
  }>({
    show: false,
    title: "",
    message: "",
    type: "warning",
    onConfirm: () => {},
  });
  const closeConfirm = () => setConfirmState((s) => ({ ...s, show: false }));

  // Modal buka kembali periode (pengganti window.prompt)
  const [reopenTarget, setReopenTarget] = useState<Period | null>(null);
  const [reopenReason, setReopenReason] = useState("");
  const [reopening, setReopening] = useState(false);
  const [reopenError, setReopenError] = useState<string | null>(null);

  const showMsg = (kind: "success" | "error", msg: string) => {
    setNotice({ kind, msg });
    setTimeout(() => setNotice(null), 4500);
  };

  const handleClose = () => {
    setConfirmState({
      show: true,
      title: "Tutup Periode",
      message: `Tutup periode ${MONTHS[month - 1]} ${year}? Setelah ditutup, transaksi bertanggal bulan ini tidak bisa diubah, dibatalkan, atau disesuaikan tanpa membuka kembali periode. Data tetap terlihat di Laporan.`,
      type: "warning",
      onConfirm: async () => {
        setClosing(true);
        try {
          await closePeriodAction({
            year,
            month,
            catatan: catatan.trim() || null,
          });
          showMsg("success", `Periode ${MONTHS[month - 1]} ${year} berhasil ditutup`);
          setCatatan("");
          await mutatePeriods();
        } catch (e: unknown) {
          const pesan =
            e instanceof Error ? e.message : "Gagal menutup periode";
          showMsg("error", pesan);
        } finally {
          setClosing(false);
        }
      },
    });
  };

  const openReopenModal = (period: Period) => {
    setReopenTarget(period);
    setReopenReason("");
    setReopenError(null);
  };

  const closeReopenModal = () => {
    if (reopening) return;
    setReopenTarget(null);
    setReopenReason("");
    setReopenError(null);
  };

  const submitReopen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenTarget) return;
    if (!reopenReason.trim()) {
      setReopenError("Alasan pembukaan kembali wajib diisi");
      return;
    }
    setReopening(true);
    setReopenError(null);
    try {
      const [y, m] = reopenTarget.period_key.split("-").map(Number);
      await reopenPeriodAction({
        year: y,
        month: m,
        alasan: reopenReason.trim(),
      });
      showMsg("success", `Periode ${reopenTarget.period_key} dibuka kembali`);
      setReopenTarget(null);
      setReopenReason("");
      await mutatePeriods();
    } catch (e: unknown) {
      const pesan =
        e instanceof Error ? e.message : "Gagal membuka kembali periode";
      setReopenError(pesan);
    } finally {
      setReopening(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-3 text-white shrink-0">
          <svg
            className="h-6 w-6 text-[var(--cyan)]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)] dark:text-slate-100">
            Tutup Periode
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Finalisasi pembukuan bulanan agar transaksi pada periode tertutup
            terkunci dari perubahan tidak sengaja
          </p>
        </div>
      </div>

      {notice && (
        <div
          role={notice.kind === "error" ? "alert" : "status"}
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            notice.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          }`}
        >
          {notice.msg}
        </div>
      )}

      <section className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
        <h3 className="mb-2 text-sm font-bold text-[var(--navy)] dark:text-blue-100">
          Alur tutup bulan
        </h3>
        <ol className="list-inside list-decimal space-y-1 text-sm text-slate-700 dark:text-blue-200">
          <li>
            Periksa Laporan Kas, Laba Rugi, Margin Penjualan, serta Hutang &amp;
            Piutang.
          </li>
          <li>Pastikan seluruh transaksi pada bulan tersebut sudah sesuai.</li>
          <li>Tutup periode untuk mengunci perubahan pada bulan tersebut.</li>
          <li>Bila perlu koreksi, buka kembali periode disertai alasan.</li>
        </ol>
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-800/60">
        <h3 className="text-base font-bold text-[var(--navy)] dark:text-slate-100">
          Tutup periode baru
        </h3>
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-4">
          <div>
            <label
              htmlFor="periode-bulan"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Bulan
            </label>
            <select
              id="periode-bulan"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className={inputClass}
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
              htmlFor="periode-tahun"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Tahun
            </label>
            <input
              id="periode-tahun"
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="periode-catatan"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Catatan (opsional)
            </label>
            <input
              id="periode-catatan"
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Misal: SPT Masa PPN bulan ini sudah lapor"
              className={inputClass}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          disabled={closing}
          className="rounded-lg bg-[var(--blue)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
        >
          {closing
            ? "Menutup periode..."
            : `Tutup periode ${MONTHS[month - 1]} ${year}`}
        </button>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <div className="bg-[var(--navy)] px-4 py-3 text-sm font-semibold text-white">
          Riwayat Periode
        </div>
        {loading ? (
          <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Memuat periode...
          </div>
        ) : periods.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Belum ada periode tercatat. Sistem akan membuat catatan otomatis
            saat Anda menutup periode pertama.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {periods.map((p) => (
              <li
                key={p.id}
                className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-semibold text-[var(--navy)] dark:text-slate-100">
                    <span className="tabular-nums">{p.period_key}</span>
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
                        p.status === "CLOSED"
                          ? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"
                      }`}
                    >
                      {p.status === "CLOSED" ? "TUTUP" : "BUKA"}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    {p.start_date} → {p.end_date}
                    {p.closed_at && (
                      <>
                        {" · ditutup "}
                        {new Date(p.closed_at).toLocaleString("id-ID")}
                      </>
                    )}
                  </div>
                  {p.catatan && (
                    <div className="mt-1 text-sm italic text-slate-600 dark:text-slate-300">
                      “{p.catatan}”
                    </div>
                  )}
                </div>
                {p.status === "CLOSED" && (
                  <button
                    type="button"
                    onClick={() => openReopenModal(p)}
                    className="self-start rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-50 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-amber-950/40 sm:self-center shrink-0"
                  >
                    Buka Kembali
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <DialogKonfirmasi
        show={confirmState.show}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Ya, Tutup Periode"
        cancelText="Batal"
        onConfirm={() => {
          confirmState.onConfirm();
          closeConfirm();
        }}
        onCancel={closeConfirm}
        type={confirmState.type}
      />

      {/* Modal Alasan Buka Kembali Periode */}
      <ModalFormShell
        open={Boolean(reopenTarget)}
        onClose={closeReopenModal}
        allowDismiss={!reopening}
        maxWidthClass="max-w-md"
        header={
          <div className="flex items-center justify-between bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-5 py-4 text-white shrink-0">
            <h3 className="text-lg font-bold">Buka Kembali Periode</h3>
            <button
              type="button"
              onClick={closeReopenModal}
              disabled={reopening}
              aria-label="Tutup"
              className="rounded-lg p-1.5 hover:bg-white/20 disabled:opacity-50"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        }
        footer={
          <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-700 dark:bg-slate-800 shrink-0">
            <button
              type="button"
              onClick={closeReopenModal}
              disabled={reopening}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              form="reopen-period-form"
              disabled={reopening}
              className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {reopening ? "Membuka..." : "Buka Kembali"}
            </button>
          </div>
        }
      >
        <form
          id="reopen-period-form"
          onSubmit={submitReopen}
          className="space-y-4 p-5"
        >
          {reopenTarget && (
            <p className="text-sm text-slate-700 dark:text-slate-200">
              Periode{" "}
              <span className="font-bold tabular-nums">
                {reopenTarget.period_key}
              </span>{" "}
              akan dibuka kembali agar koreksi transaksi dapat dilakukan. Alasan
              dicatat permanen di log audit.
            </p>
          )}
          {reopenError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
            >
              {reopenError}
            </div>
          )}
          <div>
            <label
              htmlFor="reopen-alasan"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Alasan pembukaan kembali <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="reopen-alasan"
              rows={3}
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="Contoh: Koreksi faktur pembelian yang salah tanggal"
              className={inputClass}
              required
            />
          </div>
        </form>
      </ModalFormShell>
    </div>
  );
}
