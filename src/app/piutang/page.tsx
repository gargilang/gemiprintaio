"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useCachedData, useInvalidate } from "@/lib/use-cached-data";
import { MoneyIcon } from "@/components/icons/PageIcons";
import { SearchIcon } from "@/components/icons/ContentIcons";
import ToastNotifikasi, {
  type NotificationToastProps,
} from "@/components/ToastNotifikasi";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import type { Receivable, ReceivableGroup } from "@/lib/services/pos-queries";
import { getPiutangGroupedAction, revertPiutangAction } from "./actions";
import ModalBayarLumpSum from "./ModalBayarLumpSum";
import ModalIsiNamaPelanggan from "./ModalIsiNamaPelanggan";

const CACHE_KEY = "piutang-grouped";

type FilterStatus = "SEMUA" | "AKTIF" | "SEBAGIAN";

function formatRupiah(n: number): string {
  return Number(n || 0).toLocaleString("id-ID", { maximumFractionDigits: 0 });
}

function formatTanggal(raw?: string | null): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: string }) {
  const s = String(status || "").toUpperCase();
  if (s === "LUNAS") {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
        Lunas
      </span>
    );
  }
  if (s === "SEBAGIAN") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-semibold text-slate-950">
        Sebagian
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white">
      Aktif
    </span>
  );
}

export default function HalamanPiutang() {
  const {
    data: rawData,
    isLoading,
    error,
    mutate,
  } = useCachedData<ReceivableGroup[]>(CACHE_KEY, getPiutangGroupedAction);
  const invalidate = useInvalidate();
  const grup = useMemo(() => rawData ?? [], [rawData]);
  const loading = isLoading && !rawData;

  const [cari, setCari] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("SEMUA");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const [bayarState, setBayarState] = useState<{
    group: ReceivableGroup;
    singleTagihan?: Receivable | null;
  } | null>(null);

  const [isiNamaPenjualanId, setIsiNamaPenjualanId] = useState<string | null>(
    null,
  );

  const [konfirmasiRevert, setKonfirmasiRevert] = useState<{
    saleId: string;
    label: string;
  } | null>(null);
  const [reverting, setReverting] = useState(false);

  const [notice, setNotice] = useState<NotificationToastProps | null>(null);
  const showNotification = useCallback(
    (tipe: "success" | "error", pesan: string) => {
      setNotice({ type: tipe, message: pesan });
    },
    [],
  );

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const toggleExpand = (key: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // 1) Filter pencarian (nama pelanggan, nomor faktur, telepon) sebelum hitungan status
  const grupCari = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return grup;
    return grup.filter((g) => {
      if (g.pelanggan_nama.toLowerCase().includes(q)) return true;
      return g.tagihan.some(
        (t) =>
          String(t.nomor_faktur || "").toLowerCase().includes(q) ||
          String(t.pelanggan_telepon || "").toLowerCase().includes(q) ||
          String(t.id || "").toLowerCase().includes(q),
      );
    });
  }, [grup, cari]);

  // Hitungan status per grup dihitung dari hasil pencarian (sebelum filter status dipilih)
  const hitunganStatus = useMemo(() => {
    let aktif = 0;
    let sebagian = 0;
    for (const g of grupCari) {
      if (g.tagihan.some((t) => String(t.status).toUpperCase() === "AKTIF")) {
        aktif += 1;
      }
      if (g.tagihan.some((t) => String(t.status).toUpperCase() === "SEBAGIAN")) {
        sebagian += 1;
      }
    }
    return {
      SEMUA: grupCari.length,
      AKTIF: aktif,
      SEBAGIAN: sebagian,
    };
  }, [grupCari]);

  // 2) Terapkan filter status
  const grupFiltered = useMemo(() => {
    if (filterStatus === "SEMUA") return grupCari;
    return grupCari.filter((g) =>
      g.tagihan.some((t) => String(t.status).toUpperCase() === filterStatus),
    );
  }, [grupCari, filterStatus]);

  const filterAktif = cari.trim().length > 0 || filterStatus !== "SEMUA";

  const ringkasan = useMemo(() => {
    let totalSisa = 0;
    let totalTagihan = 0;
    let totalSebagian = 0;
    for (const g of grupFiltered) {
      totalSisa += g.total_sisa;
      totalTagihan += g.jumlah_tagihan;
      for (const t of g.tagihan) {
        if (String(t.status).toUpperCase() === "SEBAGIAN") {
          totalSebagian += 1;
        }
      }
    }
    return {
      totalSisa,
      jumlahPelanggan: grupFiltered.length,
      totalTagihan,
      totalSebagian,
    };
  }, [grupFiltered]);

  const reload = async () => {
    await invalidate(CACHE_KEY);
    await mutate();
  };

  const handleRevert = async () => {
    if (!konfirmasiRevert || reverting) return;
    setReverting(true);
    try {
      const res = await revertPiutangAction({ sale_id: konfirmasiRevert.saleId });
      if (res.ok) {
        showNotification("success", "Pembayaran berhasil direvert");
        await reload();
      } else {
        showNotification("error", res.error ?? "Gagal revert pembayaran");
      }
    } catch (err: unknown) {
      showNotification(
        "error",
        err instanceof Error ? err.message : "Terjadi kesalahan",
      );
    } finally {
      setReverting(false);
      setKonfirmasiRevert(null);
    }
  };

  const chipItems: Array<{ id: FilterStatus; label: string; count: number }> = [
    { id: "SEMUA", label: "Semua", count: hitunganStatus.SEMUA },
    { id: "AKTIF", label: "Belum Dibayar", count: hitunganStatus.AKTIF },
    { id: "SEBAGIAN", label: "Sebagian", count: hitunganStatus.SEBAGIAN },
  ];

  return (
    <div className="space-y-6">
      {/* Header merek gemiprint */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800">
        <div className="min-w-0">
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <MoneyIcon size={32} className="shrink-0 text-[var(--cyan)]" />
            Piutang Pelanggan
          </h1>
          <p className="mt-1 text-sm text-blue-50">
            Kas masuk tertunda — dikelompokkan per pelanggan, bayar gabungan
            (FIFO) atau per faktur.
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
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-[var(--gemi)] bg-white p-4 shadow-sm dark:border-slate-700 dark:border-l-[var(--cyan)] dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Total Sisa Piutang
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            Rp {formatRupiah(ringkasan.totalSisa)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {filterAktif ? "Hasil filter aktif" : "Seluruh piutang aktif"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-[var(--blue)] bg-white p-4 shadow-sm dark:border-slate-700 dark:border-l-blue-400 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Pelanggan
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {ringkasan.jumlahPelanggan}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {filterAktif ? "Sesuai pencarian/status" : "Memiliki tagihan terbuka"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-sm dark:border-slate-700 dark:border-l-amber-400 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Tagihan Terbuka
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {ringkasan.totalTagihan}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {ringkasan.totalSebagian} cicilan sebagian
          </p>
        </div>
      </div>

      {/* Filter & pencarian */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter status piutang"
        >
          {chipItems.map((item) => {
            const aktif = filterStatus === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={aktif}
                onClick={() => setFilterStatus(item.id)}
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

        <div className="relative w-full lg:w-80">
          <SearchIcon
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            placeholder="Cari pelanggan, faktur, atau telepon..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="w-full min-w-0 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-[var(--cyan)]"
          />
        </div>
      </div>

      {/* Status galat */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <span>Gagal memuat data piutang. Periksa koneksi lalu coba lagi.</span>
          <button
            type="button"
            onClick={reload}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Daftar pelanggan */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {/* Kepala tabel desktop */}
        <div className="hidden bg-[var(--navy)] px-4 py-3 text-xs font-semibold uppercase tracking-wide text-white lg:grid lg:grid-cols-12 lg:items-center lg:gap-3">
          <div className="col-span-5">Pelanggan</div>
          <div className="col-span-2">Tagihan Terbuka</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2 text-right">Sisa Piutang</div>
          <div className="col-span-1 text-right">Aksi</div>
        </div>

        {loading && (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Memuat data piutang...
          </div>
        )}

        {!loading && !error && grupFiltered.length === 0 && (
          <div className="space-y-2 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            <p className="font-medium text-slate-700 dark:text-slate-200">
              {grup.length === 0
                ? "Tidak ada piutang aktif saat ini."
                : "Tidak ada pelanggan yang cocok dengan filter."}
            </p>
            {filterAktif && (
              <button
                type="button"
                onClick={() => {
                  setCari("");
                  setFilterStatus("SEMUA");
                }}
                className="text-sm font-semibold text-[var(--blue)] hover:underline dark:text-[var(--cyan)]"
              >
                Atur ulang filter
              </button>
            )}
          </div>
        )}

        {!loading && grupFiltered.length > 0 && (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {grupFiltered.map((g) => {
              const isExpanded = expanded.has(g.customerKey);
              const detailId = `piutang-detail-${g.customerKey}`;
              const telepon = g.tagihan.find((t) => t.pelanggan_telepon)
                ?.pelanggan_telepon;
              const jumlahSebagian = g.tagihan.filter(
                (t) => String(t.status).toUpperCase() === "SEBAGIAN",
              ).length;
              const statusGrup =
                jumlahSebagian === g.jumlah_tagihan
                  ? "SEBAGIAN"
                  : jumlahSebagian > 0
                    ? "CAMPURAN"
                    : "AKTIF";

              return (
                <div key={g.customerKey}>
                  {/* Baris grup pelanggan */}
                  <div className="flex flex-col gap-3 p-4 transition hover:bg-slate-50 dark:hover:bg-slate-800/60 lg:grid lg:grid-cols-12 lg:items-center lg:gap-3">
                    <div className="flex min-w-0 items-start gap-2.5 lg:col-span-5">
                      <button
                        type="button"
                        onClick={() => toggleExpand(g.customerKey)}
                        aria-expanded={isExpanded}
                        aria-controls={detailId}
                        aria-label={
                          isExpanded
                            ? `Tutup rincian ${g.pelanggan_nama}`
                            : `Lihat rincian ${g.pelanggan_nama}`
                        }
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:focus:ring-[var(--cyan)]"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleExpand(g.customerKey)}
                            aria-expanded={isExpanded}
                            aria-controls={detailId}
                            className="truncate text-left font-bold text-slate-900 hover:text-[var(--blue)] focus:outline-none focus:underline dark:text-white dark:hover:text-[var(--cyan)]"
                          >
                            {g.pelanggan_nama}
                          </button>
                          {g.is_walk_in && (
                            <span className="inline-flex items-center rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                              Umum
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {telepon ? `${telepon} · ` : ""}
                          {g.jumlah_tagihan} faktur terbuka
                          {g.tagihan[0]?.nomor_faktur
                            ? ` · Faktur terlama: ${g.tagihan[0].nomor_faktur}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm lg:col-span-2 lg:block">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 lg:hidden">
                        Tagihan terbuka
                      </span>
                      <span className="font-medium tabular-nums text-slate-800 dark:text-slate-200">
                        {g.jumlah_tagihan} Faktur
                      </span>
                    </div>

                    <div className="flex items-center justify-between lg:col-span-2 lg:block">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 lg:hidden">
                        Status
                      </span>
                      {statusGrup === "CAMPURAN" ? (
                        <span className="inline-flex items-center rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-semibold text-slate-950">
                          {jumlahSebagian} Sebagian
                        </span>
                      ) : (
                        <StatusBadge status={statusGrup} />
                      )}
                    </div>

                    <div className="flex items-center justify-between lg:col-span-2 lg:block lg:text-right">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 lg:hidden">
                        Sisa piutang
                      </span>
                      <span className="text-base font-bold tabular-nums text-slate-900 dark:text-white">
                        Rp {formatRupiah(g.total_sisa)}
                      </span>
                    </div>

                    <div className="flex justify-end lg:col-span-1">
                      <button
                        type="button"
                        onClick={() => setBayarState({ group: g })}
                        className="w-full rounded-lg bg-[var(--cyan)] px-3 py-1.5 text-sm font-bold text-[var(--navy)] shadow-sm transition hover:bg-cyan-200 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 lg:w-auto"
                      >
                        Bayar
                      </button>
                    </div>
                  </div>

                  {/* Rincian faktur (buka-tutup) */}
                  {isExpanded && (
                    <div
                      id={detailId}
                      className="border-t border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60 sm:p-4"
                    >
                      {/* Desktop table */}
                      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 lg:block">
                        <table className="w-full text-sm">
                          <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <tr>
                              <th className="px-4 py-2.5 text-left font-semibold">
                                Faktur
                              </th>
                              <th className="px-4 py-2.5 text-left font-semibold">
                                Tanggal
                              </th>
                              <th className="px-4 py-2.5 text-right font-semibold">
                                Total Tagihan
                              </th>
                              <th className="px-4 py-2.5 text-right font-semibold">
                                Terbayar
                              </th>
                              <th className="px-4 py-2.5 text-right font-semibold">
                                Sisa
                              </th>
                              <th className="px-4 py-2.5 text-center font-semibold">
                                Status
                              </th>
                              <th className="px-4 py-2.5 text-right font-semibold">
                                Aksi
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {g.tagihan.map((t) => (
                              <tr
                                key={t.id}
                                className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                              >
                                <td className="px-4 py-2.5">
                                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                                    {t.nomor_faktur || t.id}
                                  </div>
                                  {t.metode_pembayaran && (
                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                      Metode asal: {t.metode_pembayaran}
                                    </div>
                                  )}
                                </td>
                                <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">
                                  {formatTanggal(t.dibuat_pada)}
                                </td>
                                <td className="px-4 py-2.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                  Rp {formatRupiah(Number(t.jumlah_piutang))}
                                </td>
                                <td className="px-4 py-2.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                  Rp {formatRupiah(Number(t.jumlah_terbayar))}
                                </td>
                                <td className="px-4 py-2.5 text-right font-bold tabular-nums text-slate-900 dark:text-white">
                                  Rp {formatRupiah(Number(t.sisa_piutang))}
                                </td>
                                <td className="px-4 py-2.5 text-center">
                                  <StatusBadge status={t.status} />
                                </td>
                                <td className="px-4 py-2.5">
                                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setBayarState({
                                          group: g,
                                          singleTagihan: t,
                                        })
                                      }
                                      className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[var(--blue)] transition hover:bg-blue-100 dark:border-cyan-700/60 dark:bg-cyan-950/40 dark:text-[var(--cyan)] dark:hover:bg-cyan-900/50"
                                    >
                                      Bayar Faktur
                                    </button>
                                    {g.is_walk_in &&
                                      g.customerKey === "__tanpa_nama__" && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setIsiNamaPenjualanId(t.id_penjualan)
                                          }
                                          className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
                                        >
                                          Isi Nama
                                        </button>
                                      )}
                                    {Number(t.jumlah_terbayar) > 0 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setKonfirmasiRevert({
                                            saleId: t.id_penjualan,
                                            label: t.nomor_faktur || t.id,
                                          })
                                        }
                                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-700 dark:bg-rose-900/30 dark:text-rose-300 dark:hover:bg-rose-900/50"
                                      >
                                        Revert
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Kartu ponsel / tablet */}
                      <div className="space-y-2.5 lg:hidden">
                        {g.tagihan.map((t) => (
                          <div
                            key={t.id}
                            className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 dark:text-white">
                                  {t.nomor_faktur || t.id}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {formatTanggal(t.dibuat_pada)}
                                  {t.metode_pembayaran
                                    ? ` · ${t.metode_pembayaran}`
                                    : ""}
                                </p>
                              </div>
                              <StatusBadge status={t.status} />
                            </div>
                            <div className="grid grid-cols-2 gap-2 border-y border-slate-100 py-2 text-xs dark:border-slate-800">
                              <div>
                                <p className="text-slate-500 dark:text-slate-400">
                                  Total
                                </p>
                                <p className="font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                                  Rp {formatRupiah(Number(t.jumlah_piutang))}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-slate-500 dark:text-slate-400">
                                  Terbayar
                                </p>
                                <p className="font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                                  Rp {formatRupiah(Number(t.jumlah_terbayar))}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Sisa tagihan
                              </span>
                              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                                Rp {formatRupiah(Number(t.sisa_piutang))}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setBayarState({
                                    group: g,
                                    singleTagihan: t,
                                  })
                                }
                                className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[var(--blue)] dark:border-cyan-700/60 dark:bg-cyan-950/40 dark:text-[var(--cyan)]"
                              >
                                Bayar Faktur
                              </button>
                              {g.is_walk_in &&
                                g.customerKey === "__tanpa_nama__" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setIsiNamaPenjualanId(t.id_penjualan)
                                    }
                                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                                  >
                                    Isi Nama
                                  </button>
                                )}
                              {Number(t.jumlah_terbayar) > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setKonfirmasiRevert({
                                      saleId: t.id_penjualan,
                                      label: t.nomor_faktur || t.id,
                                    })
                                  }
                                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:border-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
                                >
                                  Revert
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal bayar lump-sum / per faktur */}
      <ModalBayarLumpSum
        group={bayarState?.group ?? null}
        singleTagihan={bayarState?.singleTagihan ?? null}
        onClose={() => setBayarState(null)}
        onSuccess={reload}
        showNotification={showNotification}
      />

      {/* Modal isi nama pelanggan */}
      <ModalIsiNamaPelanggan
        penjualanId={isiNamaPenjualanId}
        onClose={() => setIsiNamaPenjualanId(null)}
        onSuccess={reload}
        showNotification={showNotification}
      />

      {/* Dialog konfirmasi revert */}
      <DialogKonfirmasi
        show={konfirmasiRevert !== null}
        title="Revert Pembayaran"
        message={`Yakin ingin merevert pembayaran ${konfirmasiRevert?.label ?? ""}? Piutang akan kembali aktif.`}
        confirmText={reverting ? "Memproses..." : "Ya, Revert"}
        cancelText="Batal"
        type="danger"
        onConfirm={handleRevert}
        onCancel={() => {
          if (!reverting) setKonfirmasiRevert(null);
        }}
      />

      {notice && (
        <ToastNotifikasi type={notice.type} message={notice.message} />
      )}
    </div>
  );
}
