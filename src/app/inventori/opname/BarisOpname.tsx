import { memo } from "react";

export interface BarangOpname {
  id: string;
  barang_id: string;
  barang_nama: string;
  satuan_dasar: string;
  butuh_dimensi_status: number;
  roll_variant_id?: string | null;
  roll_width_m?: number | null;
  system_qty: number;
  system_linear_m?: number | null;
  counted_qty?: number | null;
  counted_linear_m?: number | null;
  catatan?: string | null;
}

export type Perubahan = { fisik?: string; catatan?: string };

export function hitungan(item: BarangOpname) {
  return item.roll_variant_id ? item.counted_linear_m : item.counted_qty;
}

export function nilaiFisik(item: BarangOpname, perubahan?: Perubahan) {
  return (
    perubahan?.fisik ??
    String(
      hitungan(item) ??
        (item.roll_variant_id ? item.system_linear_m : item.system_qty) ??
        0,
    )
  );
}

export function tidakValid(nilai: string) {
  return !nilai.trim() || !Number.isFinite(Number(nilai)) || Number(nilai) < 0;
}

export const angka = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 6,
});
const gayaMasukan =
  "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] disabled:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)] dark:disabled:bg-slate-900";
const label = "mb-1 block text-sm text-slate-600 dark:text-slate-300 lg:hidden";

const BarisOpname = memo(function BarisOpname({
  item,
  perubahan,
  terkunci,
  ubah,
}: {
  item: BarangOpname;
  perubahan?: Perubahan;
  terkunci: boolean;
  ubah: (id: string, nilai: Perubahan) => void;
}) {
  const rol = !!item.roll_variant_id;
  const lebar = Number(item.roll_width_m) || 1;
  const nama = item.barang_nama || item.barang_id;
  const identitas = rol ? nama + " lebar " + angka.format(lebar) + " m" : nama;
  const satuan = rol
    ? "m"
    : Number(item.butuh_dimensi_status) === 1
      ? "m²"
      : item.satuan_dasar || "unit";
  const sistem = Number((rol ? item.system_linear_m : item.system_qty) ?? 0);
  const fisik = nilaiFisik(item, perubahan);
  const salah = tidakValid(fisik);
  const selisih =
    Number(fisik) * (rol ? lebar : 1) - Number(item.system_qty ?? 0);
  const beda = Math.abs(selisih) < 0.000001 ? 0 : selisih;
  return (
    <tr className="border-b border-slate-200 bg-white text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-2 max-lg:items-center max-lg:gap-3 max-lg:p-4 max-lg:[&>td]:p-0">
      <td className="px-4 py-3 wrap-anywhere max-lg:col-span-2">
        <div className="font-bold">{nama}</div>
        {rol && (
          <div className="text-sm text-slate-600 dark:text-slate-300">
            Rol · Lebar {angka.format(lebar)} m
          </div>
        )}
      </td>
      <td className="p-2 lg:text-center">
        <span className={label}>Satuan</span>
        {satuan}
      </td>
      <td className="p-2 font-semibold tabular-nums lg:text-center">
        <span className={label}>Stok Sistem</span>
        {angka.format(sistem)}
        {rol && (
          <div className="text-sm font-normal text-slate-600 dark:text-slate-300">
            {angka.format(Number(item.system_qty))} m²
          </div>
        )}
      </td>
      <td className="p-2">
        <label>
          <span className={label}>Stok Fisik</span>
          <input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            disabled={terkunci}
            aria-label={"Stok fisik " + identitas + " (" + satuan + ")"}
            aria-invalid={salah}
            className={
              gayaMasukan +
              " text-right tabular-nums aria-invalid:border-rose-500 dark:aria-invalid:border-rose-400"
            }
            value={fisik}
            onChange={(e) => ubah(item.id, { fisik: e.target.value })}
          />
        </label>
      </td>
      <td className="p-2 wrap-anywhere lg:text-center">
        <span className={label}>Selisih</span>
        <span
          className={`inline-block rounded-md px-2 py-1 text-sm font-bold tabular-nums ${salah || beda < 0 ? "bg-rose-100 text-rose-900 dark:bg-rose-900 dark:text-rose-100" : beda > 0 ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100" : "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-cyan-200"}`}
        >
          {salah
            ? "Periksa"
            : (beda > 0 ? "+" : "") +
              angka.format(beda) +
              " " +
              (rol ? "m²" : satuan)}
        </span>
      </td>
      <td className="py-3 pl-2 pr-4 max-lg:col-span-2">
        <label>
          <span className={label}>Catatan</span>
          <input
            disabled={terkunci}
            aria-label={"Catatan " + identitas}
            className={gayaMasukan + " text-sm"}
            placeholder="Tanpa catatan"
            value={perubahan?.catatan ?? item.catatan ?? ""}
            onChange={(e) => ubah(item.id, { catatan: e.target.value })}
          />
        </label>
      </td>
    </tr>
  );
});

export default BarisOpname;
