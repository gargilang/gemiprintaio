"use client";

import { useEffect, useMemo, useState } from "react";
import ModalFormShell from "@/components/ModalFormShell";
import { MoneyIcon } from "@/components/icons/PageIcons";
import { AlertIcon, TutupIcon } from "@/components/icons/ContentIcons";
import type { Receivable, ReceivableGroup } from "@/lib/services/pos-queries";
import { bayarPiutangLumpSumAction, bayarPiutangSatuAction } from "./actions";

interface Props {
  group: ReceivableGroup | null;
  /** Bila diisi, modal hanya membayar satu tagihan ini. */
  singleTagihan?: Receivable | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  showNotification: (tipe: "success" | "error", pesan: string) => void;
}

const METODE_OPTIONS = [
  { value: "CASH", label: "Tunai" },
  { value: "TRANSFER", label: "Transfer Bank" },
  { value: "QRIS", label: "QRIS" },
  { value: "DEBIT", label: "Kartu Debit" },
];

function formatRupiah(n: number): string {
  return Number(n || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 });
}

function getTodayKey(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
}

export default function ModalBayarLumpSum({
  group,
  singleTagihan = null,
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

  const isOpen = group !== null;
  const isSingle = singleTagihan !== null;

  const targetKey = group ? `${group.customerKey}:${singleTagihan?.id ?? "all"}` : "";

  useEffect(() => {
    if (!isOpen) return;
    setJumlah("");
    setMetode("TRANSFER");
    setTanggal(getTodayKey());
    setReferensi("");
    setCatatan("");
    setErrorMsg(null);
  }, [isOpen, targetKey]);

  const tagihan = useMemo(
    () => (isSingle && singleTagihan ? [singleTagihan] : group?.tagihan ?? []),
    [group, isSingle, singleTagihan],
  );
  const totalSisa = useMemo(
    () =>
      isSingle && singleTagihan
        ? Number(singleTagihan.sisa_piutang) || 0
        : group?.total_sisa ?? 0,
    [group, isSingle, singleTagihan],
  );
  const jumlahNum = Number(jumlah.replace(/[^0-9]/g, "")) || 0;

  /** Pratinjau alokasi FIFO berdasarkan jumlah yang diketik. */
  const pratinjau = useMemo(() => {
    let sisa = jumlahNum;
    return tagihan.map((t) => {
      const sisaItem = Number(t.sisa_piutang) || 0;
      const bayar = Math.min(sisa, sisaItem);
      sisa = Math.max(0, sisa - bayar);
      const lunas = bayar >= sisaItem && sisaItem > 0;
      return {
        id: t.id,
        nomor_faktur: t.nomor_faktur,
        sisa_piutang: sisaItem,
        dibayar: bayar,
        lunas,
        tidak_tersentuh: bayar === 0,
      };
    });
  }, [tagihan, jumlahNum]);

  const kelebihan = jumlahNum > totalSisa ? jumlahNum - totalSisa : 0;

  const handleSubmit = async () => {
    if (!group || submitting) return;
    setErrorMsg(null);

    if (!Number.isFinite(jumlahNum) || jumlahNum <= 0) {
      setErrorMsg("Jumlah pembayaran harus lebih dari 0.");
      return;
    }

    if (isSingle && singleTagihan && jumlahNum > totalSisa) {
      setErrorMsg(
        `Jumlah pembayaran melebihi sisa tagihan (Rp ${formatRupiah(totalSisa)}).`,
      );
      return;
    }

    if (!tanggal) {
      setErrorMsg("Tanggal pembayaran wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      if (isSingle && singleTagihan) {
        const res = await bayarPiutangSatuAction({
          piutang_id: singleTagihan.id,
          jumlah_bayar: jumlahNum,
          metode_pembayaran: metode,
          tanggal_bayar: tanggal,
          referensi: referensi.trim() || undefined,
          catatan: catatan.trim() || undefined,
        });

        if (res.ok) {
          showNotification(
            "success",
            `Pembayaran faktur ${singleTagihan.nomor_faktur || singleTagihan.id} sebesar Rp ${formatRupiah(jumlahNum)} berhasil disimpan.`,
          );
          await onSuccess();
          onClose();
        } else {
          const msg = res.error ?? "Gagal menyimpan pembayaran.";
          setErrorMsg(msg);
          showNotification("error", msg);
        }
      } else {
        const res = await bayarPiutangLumpSumAction({
          tagihan_ids: group.tagihan.map((t) => t.id),
          jumlah_bayar: jumlahNum,
          metode_pembayaran: metode,
          tanggal_bayar: tanggal,
          referensi: referensi.trim() || undefined,
          catatan: catatan.trim() || undefined,
        });

        if (res.ok) {
          const lunas = res.alokasi.filter(
            (a) => a.status_baru === "LUNAS",
          ).length;
          showNotification(
            "success",
            `Pembayaran Rp ${formatRupiah(res.total_dialokasikan)} berhasil. ${lunas} tagihan lunas.${res.sisa_uang > 0 ? ` Kelebihan Rp ${formatRupiah(res.sisa_uang)} tidak disimpan.` : ""}`,
          );
          await onSuccess();
          onClose();
        } else {
          const msg = res.error ?? "Gagal menyimpan pembayaran.";
          setErrorMsg(msg);
          showNotification("error", msg);
        }
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan tak terduga saat menyimpan pembayaran.";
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
      maxWidthClass="max-w-2xl"
      header={
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-5 py-4 text-white sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-lg bg-white/15 p-2">
              <MoneyIcon size={22} className="text-[var(--cyan)]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold leading-tight sm:text-lg">
                {isSingle ? "Bayar Satu Faktur" : "Terima Pembayaran"}
              </h2>
              {group && (
                <p className="truncate text-xs text-blue-100 sm:text-sm">
                  {group.pelanggan_nama}
                  {isSingle && singleTagihan
                    ? ` · ${singleTagihan.nomor_faktur || singleTagihan.id}`
                    : ` · Kas Masuk (${group.jumlah_tagihan} tagihan)`}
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
            disabled={submitting || jumlahNum <= 0}
            className="w-full rounded-lg bg-[var(--cyan)] px-5 py-2 text-sm font-bold text-[var(--navy)] shadow-sm transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 sm:w-auto"
          >
            {submitting ? "Menyimpan..." : "Simpan Pembayaran"}
          </button>
        </div>
      }
    >
      {group && (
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
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              {isSingle
                ? "Rincian Tagihan"
                : `Tagihan (${group.jumlah_tagihan}) — dialokasikan urut terlama (FIFO)`}
            </h3>
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
              <div className="hidden sm:block">
                <table className="w-full text-sm">
                  <thead className="bg-[var(--navy)] text-white">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold">Faktur</th>
                      <th className="px-3 py-2 text-right font-semibold">
                        Sisa Piutang
                      </th>
                      <th className="px-3 py-2 text-right font-semibold">
                        Pratinjau Alokasi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {pratinjau.map((p) => (
                      <tr key={p.id}>
                        <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-200">
                          {p.nomor_faktur || p.id}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums text-slate-700 dark:text-slate-300">
                          Rp {formatRupiah(p.sisa_piutang)}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {p.tidak_tersentuh ? (
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                              —
                            </span>
                          ) : p.lunas ? (
                            <span className="inline-flex items-center rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white">
                              Lunas
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                              +Rp {formatRupiah(p.dibayar)}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-slate-200 bg-slate-50 font-bold dark:border-slate-700 dark:bg-slate-800/80">
                    <tr>
                      <td className="px-3 py-2 text-slate-800 dark:text-slate-100">
                        Total Sisa
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-slate-900 dark:text-white">
                        Rp {formatRupiah(totalSisa)}
                      </td>
                      <td className="px-3 py-2 text-right text-xs tabular-nums text-blue-700 dark:text-cyan-300">
                        {jumlahNum > 0
                          ? `Bayar Rp ${formatRupiah(Math.min(jumlahNum, totalSisa))}`
                          : "—"}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Tampilan ringkas ponsel */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800 sm:hidden">
                {pratinjau.map((p) => (
                  <div key={p.id} className="space-y-1 px-3 py-2.5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {p.nomor_faktur || p.id}
                      </span>
                      {p.tidak_tersentuh ? (
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          —
                        </span>
                      ) : p.lunas ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white">
                          Lunas
                        </span>
                      ) : (
                        <span className="text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-300">
                          +Rp {formatRupiah(p.dibayar)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span>Sisa piutang</span>
                      <span className="tabular-nums font-medium text-slate-800 dark:text-slate-200">
                        Rp {formatRupiah(p.sisa_piutang)}
                      </span>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between bg-slate-50 px-3 py-2.5 text-sm font-bold dark:bg-slate-800/80">
                  <span className="text-slate-800 dark:text-slate-100">
                    Total Sisa
                  </span>
                  <span className="tabular-nums text-slate-900 dark:text-white">
                    Rp {formatRupiah(totalSisa)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Formulir pembayaran */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="piutang-jumlah"
                className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Jumlah Dibayar (Rp)
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="piutang-jumlah"
                  type="number"
                  min={0}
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
                    setJumlah(String(totalSisa));
                    if (errorMsg) setErrorMsg(null);
                  }}
                  className="shrink-0 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-sm font-semibold text-[var(--blue)] transition hover:bg-blue-100 dark:border-cyan-700/60 dark:bg-cyan-950/40 dark:text-[var(--cyan)] dark:hover:bg-cyan-900/50"
                >
                  Lunas Semua
                </button>
              </div>
              {kelebihan > 0 && !isSingle && (
                <p className="mt-1.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                  Perhatian: kelebihan Rp {formatRupiah(kelebihan)} tidak disimpan
                  sebagai saldo pelanggan.
                </p>
              )}
              {kelebihan > 0 && isSingle && (
                <p className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                  Nominal melebihi sisa tagihan Rp {formatRupiah(totalSisa)}.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="piutang-metode"
                className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Metode Pembayaran
              </label>
              <select
                id="piutang-metode"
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
                htmlFor="piutang-tanggal"
                className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Tanggal Pembayaran
              </label>
              <input
                id="piutang-tanggal"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="piutang-referensi"
                className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Referensi Bukti{" "}
                <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <input
                id="piutang-referensi"
                type="text"
                value={referensi}
                onChange={(e) => setReferensi(e.target.value)}
                placeholder="Mis. No. resi transfer / kode QRIS"
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="piutang-catatan"
                className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Catatan{" "}
                <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <textarea
                id="piutang-catatan"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                rows={2}
                placeholder="Mis. Transfer ke BCA a/n Budi"
                className="w-full min-w-0 resize-none rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              />
            </div>
          </div>
        </div>
      )}
    </ModalFormShell>
  );
}
