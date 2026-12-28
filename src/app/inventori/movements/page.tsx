"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useCachedData } from "@/lib/use-cached-data";
import { sembunyikanPlaceholderBarang } from "@/lib/barang-placeholder";
import { MovementLedgerIcon } from "@/components/icons/PageIcons";
import { getMovementLedgerAction } from "./actions";
import { formatQtyMutasi } from "@/lib/format-dimensi";
import { DocumentIcon, SearchIcon } from "@/components/icons/ContentIcons";
import type { InventoryMovementType } from "@/lib/services/inventory-service";

const jenis: Record<InventoryMovementType, string> = {
  OPENING_BALANCE: "Saldo awal",
  PURCHASE_RECEIPT: "Pembelian",
  SALE_ISSUE: "Penjualan",
  SALE_VOID: "Pembatalan penjualan",
  SALE_RETURN: "Retur penjualan",
  PURCHASE_VOID: "Pembatalan pembelian",
  PURCHASE_RETURN: "Retur pembelian",
  ADJUSTMENT: "Penyesuaian",
  WASTE: "Barang rusak",
  ROLL_CONVERSION_OUT: "Konversi rol keluar",
  ROLL_CONVERSION_IN: "Konversi rol masuk",
  PRODUCTION_ISSUE: "Pemakaian produksi",
  PRODUCTION_WASTE: "Sisa produksi",
};
const isian =
  "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-cyan-400";
const tanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const angka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 6 });
type Mutasi = Awaited<
  ReturnType<typeof getMovementLedgerAction>
>["movements"][number] & { running_balance?: number };

const money = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

type Filters = {
  barang_id: string;
  movement_type: "" | InventoryMovementType;
  source_type: string;
  reference: string;
  date_from: string;
  date_to: string;
};

const initialFilters: Filters = {
  barang_id: "",
  movement_type: "",
  source_type: "",
  reference: "",
  date_from: "",
  date_to: "",
};

function sourceLink(row: Mutasi): string | null {
  const id = row.source_id;
  if (!id) return null;
  switch ((row.source_type || "").toUpperCase()) {
    case "SALE":
      return `/pos?invoice=${id}`;
    case "PURCHASE":
      return `/pembelian?id=${id}`;
    case "SALE_RETURN":
      return `/retur-penjualan#${id}`;
    case "PURCHASE_RETURN":
      return `/retur-pembelian#${id}`;
    case "STOCK_OPNAME":
      return `/inventori/opname#${id}`;
    case "ADJUSTMENT":
    case "WASTE":
      return `/inventori/adjustments#${id}`;
    default:
      return null;
  }
}

function satuanMutasi(row: Mutasi) {
  return Number(row.butuh_dimensi_status) === 1 ? "m²" : row.satuan_dasar?.trim() || "";
}

export default function MovementLedgerPage() {
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [pendingFilters, setPendingFilters] = useState<Filters>(initialFilters);

  const cacheKey = `movement-ledger:${JSON.stringify(filters)}`;
  const {
    data: rawData,
    isLoading,
    mutate,
    error,
  } = useCachedData(cacheKey, () =>
    getMovementLedgerAction({
      ...filters,
      barang_id: filters.barang_id || undefined,
      movement_type: filters.movement_type || undefined,
      source_type: filters.source_type || undefined,
      reference: filters.reference || undefined,
      date_from: filters.date_from || undefined,
      date_to: filters.date_to || undefined,
    }),
  );
  const [cari, setCari] = useState("");
  const [menaik, setMenaik] = useState(false);
  const daftar = useMemo<Mutasi[]>(() => {
    const kata = cari.trim().toLowerCase();
    return (rawData?.movements ?? [])
      .filter(
        (m) => !kata || String(m.barang_nama).toLowerCase().includes(kata),
      )
      .sort(
        (a, b) =>
          (menaik ? 1 : -1) *
          (String(a.tanggal).localeCompare(String(b.tanggal)) ||
            String(a.dibuat_pada ?? "").localeCompare(
              String(b.dibuat_pada ?? ""),
            )),
      );
  }, [rawData?.movements, cari, menaik]);
  const loading = isLoading && !rawData;
  const reload = async () => {
    await mutate();
  };

  function applyFilters() {
    setFilters(pendingFilters);
  }

  function resetFilters() {
    setCari("");
    setPendingFilters(initialFilters);
    setFilters(initialFilters);
  }

  const perubahanBersih = useMemo(() => {
    const jumlah = new Map<string, number>();
    for (const row of daftar) {
      const satuan = satuanMutasi(row) || "tanpa satuan";
      jumlah.set(satuan, (jumlah.get(satuan) ?? 0) + Number(row.qty_delta || 0));
    }
    return Array.from(jumlah, ([satuan, nilai]) => angka.format(nilai) + " " + satuan).join(" · ") || "—";
  }, [daftar]);
  const totalValue = useMemo(
    () =>
      daftar.reduce(
        (sum: number, row: Mutasi) => sum + Number(row.value_delta || 0),
        0,
      ),
    [daftar],
  );

  function exportCsv() {
    if (daftar.length === 0) return;
    const header = [
      "tanggal",
      "barang",
      "movement_type",
      "qty_delta",
      "qty_after",
      "running_balance",
      "roll_width_m",
      "linear_delta_m",
      "unit_cost",
      "value_delta",
      "source_type",
      "source_id",
      "catatan",
    ];
    const escape = (v: unknown) => {
      const s = v === null || v === undefined ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [header.join(",")];
    for (const row of daftar) {
      lines.push(
        [
          row.tanggal,
          row.barang_nama,
          row.movement_type,
          row.qty_delta,
          row.qty_after,
          row.running_balance,
          row.roll_width_m ?? "",
          row.linear_delta_m ?? "",
          row.unit_cost,
          row.value_delta,
          row.source_type,
          row.source_id,
          row.catatan,
        ]
          .map(escape)
          .join(","),
      );
    }
    const blob = new Blob([lines.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `movement-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <MovementLedgerIcon
              size={32}
              className="shrink-0 text-[var(--cyan)] dark:text-[var(--cyan)]"
            />
            Riwayat Mutasi Stok
          </h1>
          <p className="mt-1 text-sm text-blue-50 dark:text-blue-50">
            Telusuri barang masuk, barang keluar, dan saldo setiap transaksi.
          </p>
        </div>
        <button
          className="flex items-center gap-2 rounded-lg bg-[var(--cyan)] px-4 py-2.5 font-semibold text-[var(--navy)] hover:bg-cyan-200 disabled:opacity-60 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
          onClick={exportCsv}
          disabled={!daftar.length}
        >
          <DocumentIcon size={18} /> Ekspor CSV
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters();
        }}
        className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 lg:grid-cols-4"
      >
        <label className="min-w-0 space-y-1 max-sm:col-span-2">
          Dari tanggal
          <input
            className={isian}
            type="date"
            max={pendingFilters.date_to}
            value={pendingFilters.date_from}
            onChange={(e) =>
              setPendingFilters({
                ...pendingFilters,
                date_from: e.target.value,
              })
            }
          />
        </label>
        <label className="min-w-0 space-y-1 max-sm:col-span-2">
          Sampai tanggal
          <input
            className={isian}
            type="date"
            min={pendingFilters.date_from}
            value={pendingFilters.date_to}
            onChange={(e) =>
              setPendingFilters({ ...pendingFilters, date_to: e.target.value })
            }
          />
        </label>
        <label className="min-w-0 space-y-1 max-sm:col-span-2">
          Jenis mutasi
          <select
            className={isian}
            value={pendingFilters.movement_type}
            onChange={(e) =>
              setPendingFilters({
                ...pendingFilters,
                movement_type: e.target.value as Filters["movement_type"],
              })
            }
          >
            <option value="">Semua jenis mutasi</option>
            {Object.entries(jenis).map(([kode, nama]) => (
              <option key={kode} value={kode}>
                {nama}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0 space-y-1 max-sm:col-span-2">
          Barang
          <select
            className={isian}
            value={pendingFilters.barang_id}
            onChange={(e) =>
              setPendingFilters({
                ...pendingFilters,
                barang_id: e.target.value,
              })
            }
          >
            <option value="">Semua barang</option>
            {sembunyikanPlaceholderBarang(rawData?.materials ?? []).map((m) => (
              <option key={m.id} value={m.id}>
                {m.nama}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0 space-y-1 max-lg:col-span-2">
          Kode sumber
          <input
            className={isian}
            placeholder="Contoh: SALE"
            value={pendingFilters.source_type}
            onChange={(e) =>
              setPendingFilters({
                ...pendingFilters,
                source_type: e.target.value,
              })
            }
          />
        </label>
        <label className="col-span-2 space-y-1">
          Referensi
          <input
            className={isian}
            placeholder="ID sumber atau catatan"
            value={pendingFilters.reference}
            onChange={(e) =>
              setPendingFilters({
                ...pendingFilters,
                reference: e.target.value,
              })
            }
          />
        </label>
        <div className="flex flex-wrap items-end gap-2 max-lg:col-span-2">
          <button
            type="button"
            className="grow rounded-lg border border-slate-300 p-2 font-semibold hover:bg-blue-50 dark:border-slate-600 dark:hover:bg-slate-800"
            onClick={resetFilters}
          >
            Atur Ulang
          </button>
          <button
            type="submit"
            className="grow rounded-lg bg-blue-700 p-2 font-semibold text-white hover:bg-blue-800 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
          >
            Terapkan
          </button>
        </div>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--navy)] dark:text-slate-100">
        <div className="relative max-sm:w-full">
          <SearchIcon
            size={18}
            className="absolute left-3 top-2.5 text-slate-500 dark:text-slate-400"
          />
          <input
            type="search"
            className={`${isian} pl-10`}
            aria-label="Cari barang"
            placeholder="Cari barang..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 tabular-nums">
          <span>
            <strong>{daftar.length}</strong> mutasi
          </span>
          <span>
            Perubahan bersih <strong>{perubahanBersih}</strong>
          </span>
          <span>
            Nilai bersih <strong>{money(totalValue)}</strong>
          </span>
        </div>
        <button
          className="rounded-lg border border-blue-200 bg-white px-3 py-2 font-semibold hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:hover:bg-slate-800"
          onClick={reload}
        >
          Muat Ulang
        </button>
      </div>
      {error && (
        <p role="alert" className="text-rose-800 dark:text-rose-200">
          Gagal memuat riwayat mutasi stok. Silakan pilih Muat Ulang.
        </p>
      )}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <table className="w-full table-fixed text-left text-sm max-lg:block">
          <thead className="bg-[var(--navy)] text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:block">
            <tr className="max-lg:block">
              <th
                scope="col"
                className="w-[13%] p-3 max-lg:block max-lg:w-full"
                aria-sort={menaik ? "ascending" : "descending"}
              >
                <button onClick={() => setMenaik(!menaik)}>
                  Tanggal <span aria-hidden>{menaik ? "↑" : "↓"}</span>
                </button>
              </th>
              {[
                "Barang",
                "Jenis Mutasi",
                "Referensi",
                "Masuk",
                "Keluar",
                "Saldo",
              ].map((judul, i) => (
                <th
                  key={judul}
                  scope="col"
                  className={`p-2 max-lg:sr-only ${i >= 3 ? "text-right" : ""}`}
                  style={{
                    width: ["18%", "14%", "19%", "10%", "10%", "16%"][i],
                  }}
                >
                  {judul}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-slate-800 dark:text-slate-100 max-lg:block">
            {!daftar.length && !error && (
              <tr className="max-lg:block">
                <td colSpan={7} className="p-8 text-center max-lg:block">
                  {loading
                    ? "Memuat mutasi..."
                    : "Tidak ada mutasi yang cocok."}
                </td>
              </tr>
            )}
            {daftar.map((row) => {
              const link = sourceLink(row);
              const hari = new Date(String(row.tanggal).slice(0, 10));
              const satuan = satuanMutasi(row);
              const delta = Number(row.qty_delta);
              const saldo = Number(row.running_balance ?? row.qty_after ?? 0);
              return (
                <tr
                  key={row.id}
                  className="border-t border-slate-200 wrap-anywhere hover:bg-blue-50 dark:border-slate-700 dark:hover:bg-blue-950 max-lg:grid max-lg:grid-cols-3 max-lg:items-center max-lg:gap-y-3 max-lg:p-4 max-lg:[&>td]:p-0"
                >
                  <td className="p-3 font-medium max-lg:col-span-3">
                    {isNaN(hari.getTime()) ? row.tanggal : tanggal.format(hari)}
                  </td>
                  <td className="p-2 max-lg:col-span-2">
                    <div className="text-base font-bold">{row.barang_nama}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {satuan}
                    </div>
                    {Boolean(row.roll_width_m && row.linear_delta_m) && (
                      <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {formatQtyMutasi(row)}
                      </div>
                    )}
                  </td>
                  <td className="p-2 max-lg:text-right">
                    <span
                      className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${row.movement_type === "ADJUSTMENT" ? "bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100" : delta < 0 ? "bg-rose-100 text-rose-900 dark:bg-rose-900 dark:text-rose-100" : "bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100"}`}
                    >
                      {jenis[row.movement_type] ?? row.movement_type}
                    </span>
                  </td>
                  <td className="p-2 max-lg:col-span-3">
                    {link ? (
                      <Link
                        prefetch={false}
                        className="font-semibold text-blue-700 hover:underline dark:text-[var(--cyan)]"
                        href={link}
                      >
                        {row.source_id}
                      </Link>
                    ) : (
                      row.source_id || "—"
                    )}
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {row.source_type}
                      {row.catatan && ` · ${row.catatan}`}
                    </div>
                  </td>
                  <td className="p-2 text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-300 max-lg:text-left">
                    <span className="block text-xs lg:hidden">Masuk</span>
                    {delta > 0 ? "+" + angka.format(delta) : "—"}
                  </td>
                  <td className="p-2 text-right font-semibold tabular-nums text-rose-700 dark:text-rose-300 max-lg:text-center">
                    <span className="block text-xs lg:hidden">Keluar</span>
                    {delta < 0 ? angka.format(delta) : "—"}
                  </td>
                  <td className="p-2 text-right tabular-nums">
                    <span className="block text-xs lg:hidden">Saldo</span>
                    <strong>
                      {angka.format(saldo)} {satuan}
                    </strong>
                    <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      Nilai mutasi {money(row.value_delta)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
