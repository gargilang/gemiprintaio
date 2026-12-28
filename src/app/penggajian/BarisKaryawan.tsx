import MenuAksi, { type AksiItem } from "@/components/MenuAksi";
import { formatRupiah } from "@/lib/format-id";
import type { RingkasanKaryawan } from "./actions";

const TIPE_LABEL: Record<string, string> = {
  GAJI_POKOK: "Gaji Pokok",
  TUNJANGAN: "Tunjangan",
  KOMISI: "Komisi",
  BONUS: "Bonus",
};

const TIPE_CHIP: Record<string, string> = {
  GAJI_POKOK:
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200",
  TUNJANGAN:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  KOMISI: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-200",
  BONUS: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
};

export default function BarisKaryawan({
  karyawan: k,
  aksi,
}: {
  karyawan: RingkasanKaryawan;
  aksi: AksiItem[];
}) {
  const inisial = k.nama
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((bagian) => Array.from(bagian)[0])
    .join("")
    .toUpperCase();
  return (
    <tr className="border-b border-slate-200 bg-white text-[var(--navy)] transition-colors last:border-b-0 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-center max-lg:gap-3 max-lg:p-4 max-lg:[&>td]:p-0">
      <td className="px-4 py-4 max-lg:col-span-2">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[var(--blue)] to-blue-800 text-sm font-bold text-white dark:from-blue-600 dark:to-blue-900 dark:text-white"
          >
            {inisial}
          </span>
          <div className="min-w-0 wrap-anywhere">
            <div className="text-lg font-bold leading-tight">{k.nama}</div>
            <div className="mt-1 text-sm text-slate-600 dark:text-slate-300 lg:hidden">
              {k.role_label}
            </div>
          </div>
        </div>
      </td>
      <td className="px-3 py-4 wrap-anywhere text-slate-600 dark:text-slate-300 max-lg:hidden">
        {k.role_label}
      </td>
      <td className="px-3 py-4 max-lg:col-span-2">
        <div className="flex flex-wrap gap-1.5 text-sm font-medium">
          {k.profit_share_percent == null && !k.tipe_komponen.length && (
            <span className="text-slate-600 dark:text-slate-300">
              Kompensasi belum diatur
            </span>
          )}
          {k.profit_share_percent != null && (
            <span className="rounded-md bg-amber-100 px-2 py-1 text-amber-900 dark:bg-amber-900 dark:text-amber-100">
              Bagi Hasil {k.profit_share_percent}%
            </span>
          )}
          {k.tipe_komponen.map((tipe) => (
            <span
              key={tipe}
              className={`rounded-md px-2 py-1 wrap-anywhere ${TIPE_CHIP[tipe] ?? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}
            >
              {TIPE_LABEL[tipe] ?? tipe}
            </span>
          ))}
        </div>
      </td>
      <td className="px-3 py-4 text-right font-semibold tabular-nums wrap-anywhere max-lg:col-span-2 max-lg:flex max-lg:justify-between max-lg:gap-2">
        <span className="text-sm font-normal text-slate-600 dark:text-slate-300 lg:hidden">
          Saldo Kasbon
        </span>
        {formatRupiah(k.saldo_pinjaman > 0 ? k.saldo_pinjaman : 0)}
      </td>
      <td className="py-4 lg:text-center">
        <span
          className={`inline-flex rounded-md px-2 py-1 text-sm font-semibold ${
            k.is_active === 1
              ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100"
              : "bg-rose-100 text-rose-900 dark:bg-rose-900 dark:text-rose-100"
          }`}
        >
          {k.is_active === 1 ? "Aktif" : "Nonaktif"}
        </span>
      </td>
      <td className="py-4">
        <div className="flex justify-center">
          <MenuAksi labelMenu={`Aksi untuk ${k.nama}`} aksi={aksi} />
        </div>
      </td>
    </tr>
  );
}
