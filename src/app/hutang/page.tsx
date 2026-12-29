"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useCachedData } from "@/lib/use-cached-data";
import { DebtIcon } from "@/components/icons/PageIcons";
import { SearchIcon } from "@/components/icons/ContentIcons";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import ToastNotifikasi, {
  type NotificationToastProps,
} from "@/components/ToastNotifikasi";
import { getDebtsAction, revertDebtPaymentAction } from "./actions";
import ModalBayarHutang, { type DebtRow } from "./ModalBayarHutang";

type FilterStatus = "SEMUA" | "HUTANG" | "SEBAGIAN";

const money = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

function formatTanggal(raw?: string | null): string {
  if (!raw) return "—";
  const bagian = String(raw).slice(0, 10).split("-").map(Number);
  if (bagian.length !== 3 || bagian.some((n) => !n)) return String(raw);
  return new Date(bagian[0], bagian[1] - 1, bagian[2]).toLocaleDateString(
    "id-ID",
    { day: "2-digit", month: "short", year: "numeric" },
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = String(status || "").toUpperCase();
  if (s === "SEBAGIAN") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-semibold text-slate-950">
        Sebagian
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white">
      Belum Dibayar
    </span>
  );
}

export default function HutangPage() {
  const {
    data: debtsData,
    isLoading,
    error,
    mutate,
  } = useCachedData<DebtRow[]>("hutang-list", getDebtsAction);
  const debts = useMemo(() => debtsData ?? [], [debtsData]);
  const loading = isLoading && !debtsData;

  const [cari, setCari] = useState("");
  const [vendorFilter, setVendorFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("SEMUA");
  const [bayarDebt, setBayarDebt] = useState<DebtRow | null>(null);
  const [reverting, setReverting] = useState(false);
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);
  const [confirmRevert, setConfirmRevert] = useState<DebtRow | null>(null);

  const showNotification = useCallback(
    (type: "success" | "error", message: string) => {
      setNotice({ type, message });
    },
    [],
  );

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const reload = async () => {
    await mutate();
  };

  const vendorOptions = useMemo(() => {
    const names = new Set<string>();
    for (const d of debts) {
      names.add(d.vendor_name?.trim() || "Tanpa Vendor");
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b, "id"));
  }, [debts]);

  // 1) Filter pencarian + vendor sebelum hitung jumlah per status
  const debtsPreStatus = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return debts.filter((d) => {
      const namaVendor = d.vendor_name?.trim() || "Tanpa Vendor";
      if (vendorFilter && namaVendor !== vendorFilter) return false;
      if (q) {
        const hay = `${namaVendor} ${d.nomor_pembelian || ""} ${d.nomor_faktur || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [debts, cari, vendorFilter]);

  const hitunganStatus = useMemo(() => {
    let hutang = 0;
    let sebagian = 0;
    for (const d of debtsPreStatus) {
      const s = String(d.status_pembayaran || "").toUpperCase();
      if (s === "SEBAGIAN") sebagian += 1;
      else hutang += 1;
    }
    return {
      SEMUA: debtsPreStatus.length,
      HUTANG: hutang,
      SEBAGIAN: sebagian,
    };
  }, [debtsPreStatus]);

  // 2) Filter status
  const filtered = useMemo(() => {
    if (statusFilter === "SEMUA") return debtsPreStatus;
    return debtsPreStatus.filter(
      (d) => String(d.status_pembayaran || "").toUpperCase() === statusFilter,
    );
  }, [debtsPreStatus, statusFilter]);

  const filterAktif =
    cari.trim().length > 0 || vendorFilter !== "" || statusFilter !== "SEMUA";

  const ringkasan = useMemo(() => {
    let totalSisa = 0;
    let totalDibayar = 0;
    const vendorSet = new Set<string>();
    for (const d of filtered) {
      totalSisa += Number(d.sisa_hutang || 0);
      totalDibayar += Number(d.jumlah_dibayar || 0);
      vendorSet.add(d.vendor_name?.trim() || "Tanpa Vendor");
    }
    return {
      totalSisa,
      totalDibayar,
      jumlahTagihan: filtered.length,
      jumlahVendor: vendorSet.size,
    };
  }, [filtered]);

  const handleConfirmRevert = async () => {
    if (!confirmRevert || reverting) return;
    setReverting(true);
    try {
      await revertDebtPaymentAction(confirmRevert.id);
      showNotification(
        "success",
        `Pembayaran ${confirmRevert.nomor_pembelian || confirmRevert.nomor_faktur || ""} berhasil direvert.`,
      );
      await reload();
    } catch (err: unknown) {
      showNotification(
        "error",
        err instanceof Error ? err.message : "Gagal merevert pembayaran.",
      );
    } finally {
      setReverting(false);
      setConfirmRevert(null);
    }
  };

  const chipItems: Array<{ id: FilterStatus; label: string; count: number }> = [
    { id: "SEMUA", label: "Semua", count: hitunganStatus.SEMUA },
    { id: "HUTANG", label: "Belum Dibayar", count: hitunganStatus.HUTANG },
    { id: "SEBAGIAN", label: "Sebagian", count: hitunganStatus.SEBAGIAN },
  ];

  return (
    <div className="space-y-6">
      {/* Header merek gemiprint */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800">
        <div className="min-w-0">
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <DebtIcon size={32} className="shrink-0 text-[var(--cyan)]" />
            Hutang Vendor
          </h1>
          <p className="mt-1 text-sm text-blue-50">
            Kas keluar tertunda — daftar tagihan pembelian belum lunas,
            pembayaran bertahap, dan pembatalan pelunasan.
          </p>
        </div>
        <button
          type="button"
          onClick={reload}
          disabled={isLoading}
          className="rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
        >
          {isLoading ? "Memuat..." : "Muat Ulang"}
        </button>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-4 shadow-sm dark:border-slate-700 dark:border-l-rose-400 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Total Sisa Hutang (Kas Keluar)
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {money(ringkasan.totalSisa)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {filterAktif ? "Hasil filter aktif" : "Seluruh hutang aktif"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-[var(--blue)] bg-white p-4 shadow-sm dark:border-slate-700 dark:border-l-blue-400 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Tagihan Terbuka
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {ringkasan.jumlahTagihan}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Dari {ringkasan.jumlahVendor} vendor
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-sm dark:border-slate-700 dark:border-l-amber-400 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Sudah Dicicil
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {money(ringkasan.totalDibayar)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {filterAktif ? "Pada tagihan terfilter" : "Pada tagihan terbuka"}
          </p>
        </div>
      </div>

      {/* Filter & pencarian */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter status hutang"
          >
            {chipItems.map((item) => {
              const aktif = statusFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setStatusFilter(item.id)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                    aktif
                      ? "border-[var(--navy)] bg-[var(--navy)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                      aktif
                        ? "bg-white/20 text-white dark:bg-[var(--navy)]/15 dark:text-[var(--navy)]"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <select
              aria-label="Filter vendor"
              value={vendorFilter}
              onChange={(e) => setVendorFilter(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)] sm:w-52"
            >
              <option value="">Semua Vendor</option>
              {vendorOptions.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-64">
              <SearchIcon
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                placeholder="Cari vendor, PO, atau faktur..."
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-[var(--cyan)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Status galat */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <span>Gagal memuat daftar hutang. Periksa koneksi lalu coba lagi.</span>
          <button
            type="button"
            onClick={reload}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Daftar hutang */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {loading && (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Memuat data hutang...
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="space-y-2 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            <p className="font-medium text-slate-700 dark:text-slate-200">
              {debts.length === 0
                ? "Tidak ada hutang aktif saat ini."
                : "Tidak ada tagihan yang cocok dengan filter."}
            </p>
            {filterAktif && (
              <button
                type="button"
                onClick={() => {
                  setCari("");
                  setVendorFilter("");
                  setStatusFilter("SEMUA");
                }}
                className="text-sm font-semibold text-[var(--blue)] hover:underline dark:text-[var(--cyan)]"
              >
                Atur ulang filter
              </button>
            )}
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-sm">
                <thead className="bg-[var(--navy)] text-left text-xs font-semibold uppercase tracking-wide text-white">
                  <tr>
                    <th className="px-4 py-3">Vendor</th>
                    <th className="px-4 py-3">Pembelian / Faktur</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3 text-right">Total Tagihan</th>
                    <th className="px-4 py-3 text-right">Terbayar</th>
                    <th className="px-4 py-3 text-right">Sisa Hutang</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filtered.map((debt) => {
                    const sudahDibayar = Number(debt.jumlah_dibayar || 0);
                    return (
                      <tr
                        key={debt.id}
                        className="text-slate-800 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60"
                      >
                        <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                          {debt.vendor_name?.trim() || "Tanpa Vendor"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-800 dark:text-slate-100">
                            {debt.nomor_pembelian || debt.nomor_faktur || debt.id}
                          </div>
                          {debt.nomor_pembelian &&
                            debt.nomor_faktur &&
                            debt.nomor_pembelian !== debt.nomor_faktur && (
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                Faktur: {debt.nomor_faktur}
                              </div>
                            )}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {formatTanggal(debt.tanggal)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                          {money(Number(debt.total_jumlah || 0))}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                          {money(sudahDibayar)}
                        </td>
                        <td className="px-4 py-3 text-right font-bold tabular-nums text-rose-700 dark:text-rose-300">
                          {money(Number(debt.sisa_hutang || 0))}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <StatusBadge status={debt.status_pembayaran} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setBayarDebt(debt)}
                              className="rounded-lg bg-[var(--cyan)] px-3 py-1.5 text-xs font-bold text-[var(--navy)] shadow-sm transition hover:bg-cyan-200 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
                            >
                              Bayar
                            </button>
                            {sudahDibayar > 0 && (
                              <button
                                type="button"
                                disabled={reverting}
                                onClick={() => setConfirmRevert(debt)}
                                className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-700 dark:bg-rose-900/30 dark:text-rose-300 dark:hover:bg-rose-900/50"
                              >
                                Revert
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Kartu responsif ponsel / tablet */}
            <div className="divide-y divide-slate-200 dark:divide-slate-800 lg:hidden">
              {filtered.map((debt) => {
                const sudahDibayar = Number(debt.jumlah_dibayar || 0);
                return (
                  <div key={debt.id} className="space-y-2.5 p-4 text-sm">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {debt.vendor_name?.trim() || "Tanpa Vendor"}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {debt.nomor_pembelian || debt.nomor_faktur || debt.id}
                          {debt.tanggal ? ` · ${formatTanggal(debt.tanggal)}` : ""}
                        </p>
                        {debt.nomor_pembelian &&
                          debt.nomor_faktur &&
                          debt.nomor_pembelian !== debt.nomor_faktur && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Faktur: {debt.nomor_faktur}
                            </p>
                          )}
                      </div>
                      <StatusBadge status={debt.status_pembayaran} />
                    </div>

                    <div className="grid grid-cols-2 gap-2 border-y border-slate-100 py-2 text-xs dark:border-slate-800">
                      <div>
                        <p className="text-slate-500 dark:text-slate-400">
                          Total Tagihan
                        </p>
                        <p className="font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                          {money(Number(debt.total_jumlah || 0))}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-500 dark:text-slate-400">
                          Sudah Dibayar
                        </p>
                        <p className="font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                          {money(sudahDibayar)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Sisa Hutang
                      </span>
                      <span className="text-base font-bold tabular-nums text-rose-700 dark:text-rose-300">
                        {money(Number(debt.sisa_hutang || 0))}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setBayarDebt(debt)}
                        className="flex-1 rounded-lg bg-[var(--cyan)] px-3 py-2 text-sm font-bold text-[var(--navy)] shadow-sm transition hover:bg-cyan-200 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
                      >
                        Bayar
                      </button>
                      {sudahDibayar > 0 && (
                        <button
                          type="button"
                          disabled={reverting}
                          onClick={() => setConfirmRevert(debt)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
                        >
                          Revert
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <ModalBayarHutang
        debt={bayarDebt}
        onClose={() => setBayarDebt(null)}
        onSuccess={reload}
        showNotification={showNotification}
      />

      <DialogKonfirmasi
        show={confirmRevert !== null}
        title="Revert Pembayaran Hutang"
        message={`Revert pembayaran ${confirmRevert?.nomor_pembelian || confirmRevert?.nomor_faktur || ""}? Ini akan menghapus pelunasan dan mengembalikan saldo hutang.`}
        confirmText={reverting ? "Memproses..." : "Ya, Revert"}
        cancelText="Batal"
        onConfirm={handleConfirmRevert}
        onCancel={() => {
          if (!reverting) setConfirmRevert(null);
        }}
        type="warning"
      />

      {notice && (
        <ToastNotifikasi type={notice.type} message={notice.message} />
      )}
    </div>
  );
}
