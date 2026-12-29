"use client";

import { useEffect, useState } from "react";
import ModalFormShell from "@/components/ModalFormShell";
import { DebtIcon } from "@/components/icons/PageIcons";
import { AlertIcon, TutupIcon } from "@/components/icons/ContentIcons";
import { payDebtAction } from "./actions";

export interface DebtRow {
  id: string;
  nomor_pembelian?: string | null;
  nomor_faktur?: string | null;
  tanggal?: string | null;
  total_jumlah?: number | null;
  jumlah_dibayar?: number | null;
  status_pembayaran: string;
  sisa_hutang: number;
  vendor_name?: string | null;
}

interface Props {
  debt: DebtRow | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  showNotification: (tipe: "success" | "error", pesan: string) => void;
}

const METODE_OPTIONS = [
  { value: "TRANSFER", label: "Transfer Bank" },
  { value: "CASH", label: "Tunai" },
  { value: "QRIS", label: "QRIS" },
  { value: "DEBIT", label: "Kartu Debit" },
];

function formatRupiah(n: number): string {
  return Number(n || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 });
}

function getTodayKey(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
}

export default function ModalBayarHutang({
  debt,
  onClose,
  onSuccess,
  showNotification,
}: Props) {
  const [jumlah, setJumlah] = useState("");
  const [metode, setMetode] = useState("TRANSFER");
  const [tanggal, setTanggal] = useState(getTodayKey);
  const [referensi, setReferensi] = useState("");
  const [catatan, setCatatan] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isOpen = debt !== null;
  const debtId = debt?.id ?? "";

  useEffect(() => {
    if (!isOpen) return;
    setJumlah("");
    setMetode("TRANSFER");
    setTanggal(getTodayKey());
    setReferensi("");
    setCatatan("");
    setErrorMsg(null);
  }, [isOpen, debtId]);

  const totalTagihan = Number(debt?.total_jumlah || 0);
  const sudahDibayar = Number(debt?.jumlah_dibayar || 0);
  const sisaHutang = Number(debt?.sisa_hutang || 0);
  const jumlahNum = Number(jumlah.replace(/[^0-9]/g, "")) || 0;
  const melebihiSisa = jumlahNum > sisaHutang;
  const sisaSetelahBayar = Math.max(0, sisaHutang - jumlahNum);

  const handleSubmit = async () => {
    if (!debt || submitting) return;
    setErrorMsg(null);

    if (!Number.isFinite(jumlahNum) || jumlahNum <= 0) {
      setErrorMsg("Nominal pembayaran harus lebih dari 0.");
      return;
    }
    if (jumlahNum > sisaHutang) {
      setErrorMsg(
        `Nominal melebihi sisa hutang (Rp ${formatRupiah(sisaHutang)}).`,
      );
      return;
    }
    if (!tanggal) {
      setErrorMsg("Tanggal pembayaran wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      await payDebtAction({
        purchase_id: debt.id,
        jumlah_bayar: jumlahNum,
        tanggal_bayar: tanggal,
        metode_pembayaran: metode,
        referensi: referensi.trim() || undefined,
        catatan: catatan.trim() || undefined,
      });
      showNotification(
        "success",
        `Pembayaran hutang ${debt.nomor_pembelian || debt.nomor_faktur || ""} sebesar Rp ${formatRupiah(jumlahNum)} tersimpan.`,
      );
      await onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Gagal menyimpan pembayaran hutang.";
      setErrorMsg(msg);
      showNotification("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalFormShell
      open={isOpen}
      onClose={onClose}
      allowDismiss={!submitting}
      maxWidthClass="max-w-xl"
      header={
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-5 py-4 text-white sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-lg bg-white/15 p-2">
              <DebtIcon size={22} className="text-[var(--cyan)]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold leading-tight sm:text-lg">
                Bayar Hutang Vendor
              </h2>
              {debt && (
                <p className="truncate text-xs text-blue-100 sm:text-sm">
                  {debt.vendor_name || "Tanpa Vendor"} · Kas Keluar
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup"
            className="shrink-0 rounded-lg p-2 text-white/90 transition hover:bg-white/15 disabled:opacity-50"
          >
            <TutupIcon size={20} />
          </button>
        </div>
      }
      footer={
        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-5 py-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || jumlahNum <= 0 || melebihiSisa}
            className="w-full rounded-lg bg-[var(--cyan)] px-5 py-2 text-sm font-bold text-[var(--navy)] shadow-sm transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 sm:w-auto"
          >
            {submitting ? "Menyimpan..." : "Simpan Pembayaran"}
          </button>
        </div>
      }
    >
      {debt && (
        <div className="space-y-5 p-5 sm:p-6">
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <AlertIcon size={18} className="mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Ringkasan tagihan */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-slate-700">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Dokumen Pembelian
                </p>
                <p className="font-bold text-slate-900 dark:text-white">
                  {debt.nomor_pembelian || debt.nomor_faktur || debt.id}
                </p>
                {debt.nomor_pembelian &&
                  debt.nomor_faktur &&
                  debt.nomor_pembelian !== debt.nomor_faktur && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Faktur: {debt.nomor_faktur}
                    </p>
                  )}
              </div>
              <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800 dark:bg-rose-900/40 dark:text-rose-200">
                Kas Keluar
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs sm:grid-cols-3">
              <div>
                <p className="text-slate-500 dark:text-slate-400">Total Tagihan</p>
                <p className="mt-0.5 whitespace-nowrap font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                  Rp {formatRupiah(totalTagihan)}
                </p>
              </div>
              <div className="text-right sm:text-left">
                <p className="text-slate-500 dark:text-slate-400">Terbayar</p>
                <p className="mt-0.5 whitespace-nowrap font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                  Rp {formatRupiah(sudahDibayar)}
                </p>
              </div>
              <div className="col-span-2 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-700 sm:col-span-1 sm:block sm:border-t-0 sm:pt-0 sm:text-right">
                <p className="text-slate-500 dark:text-slate-400">Sisa Hutang</p>
                <p className="whitespace-nowrap text-sm font-bold tabular-nums text-rose-700 dark:text-rose-300 sm:mt-0.5">
                  Rp {formatRupiah(sisaHutang)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="hutang-jumlah"
                className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Nominal Bayar (Rp)
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="hutang-jumlah"
                  type="number"
                  min={0}
                  max={sisaHutang}
                  step="any"
                  inputMode="numeric"
                  value={jumlah}
                  onChange={(e) => {
                    setJumlah(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="0"
                  className="w-full min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setJumlah(String(sisaHutang));
                    if (errorMsg) setErrorMsg(null);
                  }}
                  className="shrink-0 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-sm font-semibold text-[var(--blue)] transition hover:bg-blue-100 dark:border-cyan-700/60 dark:bg-cyan-950/40 dark:text-[var(--cyan)] dark:hover:bg-cyan-900/50"
                >
                  Bayar Lunas
                </button>
              </div>
              {melebihiSisa ? (
                <p className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                  Nominal melebihi sisa hutang Rp {formatRupiah(sisaHutang)}.
                </p>
              ) : jumlahNum > 0 ? (
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                  Sisa setelah bayar:{" "}
                  <strong className="tabular-nums text-slate-900 dark:text-white">
                    {sisaSetelahBayar === 0
                      ? "Lunas (Rp 0)"
                      : `Rp ${formatRupiah(sisaSetelahBayar)}`}
                  </strong>
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="hutang-metode"
                className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Metode Pembayaran
              </label>
              <select
                id="hutang-metode"
                value={metode}
                onChange={(e) => setMetode(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              >
                {METODE_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="hutang-tanggal"
                className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Tanggal Pembayaran
              </label>
              <input
                id="hutang-tanggal"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="hutang-referensi"
                className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Referensi / No. Bukti{" "}
                <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <input
                id="hutang-referensi"
                type="text"
                value={referensi}
                onChange={(e) => setReferensi(e.target.value)}
                placeholder="Mis. No. bukti transfer bank"
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="hutang-catatan"
                className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Catatan{" "}
                <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <textarea
                id="hutang-catatan"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                rows={2}
                placeholder="Mis. Pelunasan bertahap PO bulan ini"
                className="w-full min-w-0 resize-none rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              />
            </div>
          </div>
        </div>
      )}
    </ModalFormShell>
  );
}
