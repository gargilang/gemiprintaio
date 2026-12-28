"use client";

import { useMemo, useState } from "react";
import JudulDaftar from "@/components/JudulDaftar";
import { StockAdjustmentIcon } from "@/components/icons/PageIcons";
import { SearchIcon } from "@/components/icons/ContentIcons";
import { formatQtyMutasi } from "@/lib/format-dimensi";
import { useCachedData } from "@/lib/use-cached-data";
import { getAdjustmentInitAction } from "./actions";
import ModalPenyesuaian from "./ModalPenyesuaian";

const arah = ["Semua", "Penambahan", "Pengurangan"] as const;
const isian =
  "min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-cyan-400";
const tanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const angka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 6 });

export default function PenyesuaianStok() {
  const { data, isLoading, error, mutate } = useCachedData(
    "stock-adjustments-init",
    getAdjustmentInitAction,
  );
  const [buka, setBuka] = useState(false);
  const [tersimpan, setTersimpan] = useState(false);
  const [cari, setCari] = useState("");
  const [awal, setAwal] = useState("");
  const [akhir, setAkhir] = useState("");
  const [jenis, setJenis] = useState<(typeof arah)[number]>("Semua");
  const [menaik, setMenaik] = useState(false);
  const barang = useMemo(
    () => new Map(data?.materials.map((m) => [m.id, m])),
    [data?.materials],
  );
  const hasil = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    return (data?.movements ?? [])
      .filter((m) => {
        const hari = m.tanggal.slice(0, 10);
        return (
          (!awal || hari >= awal) &&
          (!akhir || hari <= akhir) &&
          (!kata ||
            [
              barang.get(m.barang_id)?.nama,
              m.barang_id,
              m.catatan,
              m.dibuat_oleh,
            ].some((v) => v?.toLowerCase().includes(kata)))
        );
      })
      .sort(
        (a, b) =>
          (menaik ? 1 : -1) *
          (a.tanggal.localeCompare(b.tanggal) ||
            String(a.dibuat_pada ?? "").localeCompare(b.dibuat_pada ?? "")),
      );
  }, [data?.movements, barang, awal, akhir, cari, menaik]);
  const jumlah = {
    Semua: hasil.length,
    Penambahan: hasil.filter((m) => m.qty_delta > 0).length,
    Pengurangan: hasil.filter((m) => m.qty_delta < 0).length,
  };
  const daftar =
    jenis === "Semua"
      ? hasil
      : hasil.filter((m) =>
          jenis === "Penambahan" ? m.qty_delta > 0 : m.qty_delta < 0,
        );

  return (
    <div className="space-y-6">
      <JudulDaftar
        ikon={StockAdjustmentIcon}
        judul="Penyesuaian Stok"
        keterangan="Riwayat penyesuaian manual, koreksi, dan barang rusak"
        aksi="Buat Penyesuaian"
        onClick={() => {
          setBuka(true);
          setTersimpan(false);
        }}
      />
      {tersimpan && (
        <p
          role="status"
          className="rounded-lg bg-emerald-100 p-3 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
        >
          Mutasi stok tersimpan.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-blue-100 bg-white p-4 text-sm text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
        <div className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2 sm:flex sm:w-auto">
          <label htmlFor="tanggal-awal">Dari</label>
          <input
            id="tanggal-awal"
            className={isian}
            aria-label="Dari tanggal"
            type="date"
            max={akhir || undefined}
            value={awal}
            onChange={(e) => setAwal(e.target.value)}
          />
          <label htmlFor="tanggal-akhir">Sampai</label>
          <input
            id="tanggal-akhir"
            className={isian}
            aria-label="Sampai tanggal"
            type="date"
            min={awal || undefined}
            value={akhir}
            onChange={(e) => setAkhir(e.target.value)}
          />
        </div>
        <div
          role="group"
          aria-label="Arah perubahan"
          className="flex flex-wrap gap-2"
        >
          {arah.map((a) => (
            <button
              key={a}
              aria-pressed={a === jenis}
              onClick={() => setJenis(a)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 font-medium ${jenis === a ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]" : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"}`}
            >
              {a !== "Semua" && (
                <span
                  aria-hidden
                  className={`size-2 rounded-full ${a === "Penambahan" ? "bg-emerald-500 dark:bg-emerald-500" : "bg-rose-500 dark:bg-rose-500"}`}
                />
              )}
              {a}{" "}
              <span className="font-semibold tabular-nums">{jumlah[a]}</span>
            </button>
          ))}
        </div>
        <label className="relative min-w-48 flex-1">
          <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2" />
          <input
            type="search"
            className={isian + " w-full pl-10"}
            aria-label="Cari barang, alasan, atau ID petugas"
            placeholder="Cari barang atau alasan..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
          />
        </label>
        {(awal || akhir || cari || jenis !== "Semua") && (
          <button
            className="font-semibold text-blue-700 dark:text-cyan-300"
            onClick={() => {
              setAwal("");
              setAkhir("");
              setCari("");
              setJenis("Semua");
            }}
          >
            Atur Ulang
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-rose-800 dark:text-rose-200">
          Gagal memuat riwayat.{" "}
          <button className="underline" onClick={() => void mutate()}>
            Coba Lagi
          </button>
        </p>
      )}
      <div className="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <table className="w-full table-fixed text-left text-sm text-slate-800 dark:text-slate-100 max-lg:block">
          <thead className="sticky top-0 z-10 bg-[var(--navy)] text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:block">
            <tr className="max-lg:block">
              <th
                className="w-[15%] p-3 max-lg:block max-lg:w-full"
                aria-sort={menaik ? "ascending" : "descending"}
              >
                <button onClick={() => setMenaik(!menaik)}>
                  Tanggal <span aria-hidden>{menaik ? "↑" : "↓"}</span>
                </button>
              </th>
              <th className="w-[20%] p-3 max-lg:sr-only">Barang</th>
              <th className="w-[13%] p-2 text-center max-lg:sr-only">
                Sebelum
              </th>
              <th className="w-[16%] p-2 text-center max-lg:sr-only">
                Perubahan
              </th>
              <th className="w-[13%] p-2 text-center max-lg:sr-only">
                Sesudah
              </th>
              <th className="p-3 max-lg:sr-only">Alasan</th>
            </tr>
          </thead>
          <tbody className="max-lg:block">
            {!daftar.length && !error && (
              <tr className="max-lg:block">
                <td colSpan={6} className="p-8 text-center max-lg:block">
                  {isLoading
                    ? "Memuat riwayat..."
                    : data?.movements.length
                      ? "Tidak ada penyesuaian yang sesuai"
                      : "Belum ada penyesuaian stok"}
                </td>
              </tr>
            )}
            {daftar.map((m) => {
              const item = barang.get(m.barang_id);
              const satuan =
                Number(item?.butuh_dimensi_status) === 1
                  ? "m²"
                  : (item?.satuan_dasar ?? "");
              const saldo = (n: number) =>
                n == null ? "—" : angka.format(n) + " " + satuan;
              const rincianRol =
                m.roll_width_m && m.linear_delta_m ? formatQtyMutasi(m) : null;
              const hari = new Date(m.tanggal.slice(0, 10));
              const tipe =
                m.movement_type === "WASTE" ? "Barang rusak" : "Penyesuaian";
              return (
                <tr
                  key={m.id}
                  className="border-t border-slate-200 wrap-anywhere hover:bg-blue-50 dark:border-slate-700 dark:hover:bg-blue-950 max-lg:grid max-lg:grid-cols-3 max-lg:gap-y-3 max-lg:p-4"
                >
                  <td className="p-3 max-lg:col-span-3 max-lg:p-0">
                    {isNaN(hari.getTime()) ? m.tanggal : tanggal.format(hari)}
                  </td>
                  <td className="p-3 max-lg:col-span-3 max-lg:p-0">
                    <div className="text-base font-bold">
                      {item?.nama || m.barang_id}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      {tipe}
                    </div>
                  </td>
                  <td className="text-center font-medium tabular-nums">
                    <span className="block text-xs lg:hidden">Sebelum</span>
                    {saldo(m.qty_before)}
                  </td>
                  <td className="py-3 text-center font-semibold tabular-nums max-lg:py-0">
                    <span className="block text-xs font-medium lg:hidden">
                      Perubahan
                    </span>
                    <span
                      className={`inline-block rounded-md px-2 py-1 ${m.qty_delta < 0 ? "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200" : "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"}`}
                    >
                      {m.qty_delta > 0 ? "+" : ""}
                      {saldo(m.qty_delta)}
                    </span>
                  </td>
                  <td className="text-center font-medium tabular-nums">
                    <span className="block text-xs lg:hidden">Sesudah</span>
                    {saldo(m.qty_after)}
                  </td>
                  <td className="p-3 max-lg:col-span-3 max-lg:p-0">
                    {m.catatan
                      ?.replace(/^\[MANUAL\] /, "")
                      .replace(/^\[CORRECTION\] /, "Koreksi · ")
                      .replace(/^\[WASTE\] /, "Barang rusak · ") || "—"}
                    {(rincianRol || m.dibuat_oleh) && (
                      <details className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        <summary className="cursor-pointer font-medium text-blue-700 dark:text-cyan-300">
                          Rincian
                        </summary>
                        {rincianRol && <p>{rincianRol}</p>}
                        {m.dibuat_oleh && <p>ID petugas · {m.dibuat_oleh}</p>}
                      </details>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {buka && (
        <ModalPenyesuaian
          materials={data?.materials ?? []}
          onClose={() => setBuka(false)}
          onSuccess={() => {
            setBuka(false);
            setTersimpan(true);
            void mutate();
          }}
        />
      )}
    </div>
  );
}
