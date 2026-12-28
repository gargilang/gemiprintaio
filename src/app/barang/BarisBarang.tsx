"use client";

import { memo, useState } from "react";
import MenuAksi from "@/components/MenuAksi";
import { AlertIcon, ClockIcon, PackageIcon, PencilIcon, TrashIcon } from "@/components/icons/ContentIcons";
import { StockAdjustmentIcon } from "@/components/icons/PageIcons";
import { getHppPerSatuanDasar, getNamaProdukEfektif } from "@/lib/barang-unit-utils";
import type { Material } from "@/lib/services/materials-service";
import { statusStok } from "./status-stok";

type AksiBarang = (barang: Material) => void;

interface Props {
  material: Material;
  onEdit: AksiBarang;
  onDelete: AksiBarang;
  onViewMovements: AksiBarang;
  onAdjustStock: AksiBarang;
  onWasteMaterial: AksiBarang;
  onConvertRoll: AksiBarang;
}

const warnaStatus = {
  Tersedia: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100",
  Menipis: "bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100",
  Habis: "bg-rose-100 text-rose-900 dark:bg-rose-900 dark:text-rose-100",
  Negatif: "bg-violet-100 text-violet-900 dark:bg-violet-900 dark:text-violet-100",
  "Tidak dilacak": "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
};

const meter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function TombolRincian({ label, nama, terbuka, onClick }: {
  label: string;
  nama: string;
  terbuka: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={terbuka}
      onClick={onClick}
      className="mt-1 inline-flex items-center gap-2 py-1 text-sm font-semibold text-blue-700 hover:underline dark:text-[var(--cyan)]"
    >
      {label}
      <span className="sr-only"> untuk {nama}</span>
      <span aria-hidden="true" className={`size-2 border-r-2 border-b-2 ${terbuka ? "rotate-225" : "rotate-45"}`} />
    </button>
  );
}

const BarisBarang = memo(function BarisBarang({
  material, onEdit, onDelete, onViewMovements, onAdjustStock, onWasteMaterial, onConvertRoll,
}: Props) {
  const [bukaRol, setBukaRol] = useState(false);
  const [bukaProduk, setBukaProduk] = useState(false);
  const status = statusStok(material);
  const dilacak = status !== "Tidak dilacak";
  const rol = dilacak ? material.roll_variants ?? [] : [];
  const produk = material.unit_prices ?? [];
  const hpp = getHppPerSatuanDasar(produk, material.average_cost_per_base_unit);
  const metadata = [material.category_name, material.subcategory_name, material.satuan_dasar];

  return (
    <>
      <tr className="max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-center max-lg:gap-3 max-lg:p-4 max-lg:[&>td]:p-0 border-b border-slate-200 bg-white text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-blue-950/60">
        <td className="px-4 py-4 wrap-anywhere">
          <div className="text-lg font-bold leading-tight">{material.nama}</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {metadata.filter(Boolean).join(" · ")}
          </div>
          {material.spesifikasi && (
            <div className="text-sm text-slate-600 dark:text-slate-300">{material.spesifikasi}</div>
          )}
        </td>
        <td className="px-4 py-4 max-lg:col-span-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {dilacak && (
              <span className="text-lg font-bold tabular-nums">
                {Number(material.jumlah_stok).toLocaleString("id-ID")} {material.satuan_dasar}
              </span>
            )}
            <span className={`rounded-md px-2 py-0.5 text-sm font-semibold ${warnaStatus[status]}`}>
              {status}
            </span>
          </div>
          {rol.length > 0 && (
            <TombolRincian
              label={`${rol.length} ukuran`}
              nama={material.nama}
              terbuka={bukaRol}
              onClick={() => setBukaRol(!bukaRol)}
            />
          )}
        </td>
        <td className="px-4 py-4 max-lg:col-span-2">
          {produk.length === 0 && <span className="text-slate-600 dark:text-slate-300">—</span>}
          {(bukaProduk ? produk : produk.slice(0, 1)).map((unit) => (
            <div key={unit.id ?? getNamaProdukEfektif(unit)} className="not-first:mt-3">
              <div className="font-semibold wrap-anywhere">{getNamaProdukEfektif(unit)}</div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums">
                <span className="whitespace-nowrap font-semibold">
                  <span className="mr-1 font-normal text-slate-600 dark:text-slate-300">Umum</span>
                  Rp {Number(unit.harga_jual || 0).toLocaleString("id-ID")}
                </span>
                {Number(unit.harga_member) > 0 && (
                  <span className="whitespace-nowrap font-semibold text-blue-700 dark:text-[var(--cyan)]">
                    <span className="mr-1 font-normal text-slate-600 dark:text-slate-300">Member</span>
                    Rp {Number(unit.harga_member).toLocaleString("id-ID")}
                  </span>
                )}
              </div>
            </div>
          ))}
          {produk.length > 1 && (
            <TombolRincian
              label={bukaProduk ? "Tutup rincian produk" : `+${produk.length - 1} produk lainnya`}
              nama={material.nama}
              terbuka={bukaProduk}
              onClick={() => setBukaProduk(!bukaProduk)}
            />
          )}
        </td>
        <td className="px-4 py-4 text-right max-lg:col-span-2 max-lg:flex max-lg:flex-wrap max-lg:items-baseline max-lg:gap-2">
          <span className="text-sm lg:hidden">HPP Rata-rata</span>
          <div className="whitespace-nowrap text-lg font-bold tabular-nums">Rp {hpp.toLocaleString("id-ID")}</div>
          <div className="text-sm text-slate-600 dark:text-slate-300">per {material.satuan_dasar}</div>
        </td>
        <td className="px-2 py-4 max-lg:col-start-2 max-lg:row-start-1">
          <MenuAksi
            ambangInline={0}
            labelMenu={`Aksi untuk ${material.nama}`}
            aksi={[
              { label: "Edit", onClick: () => onEdit(material), ikon: <PencilIcon size={20} /> },
              { label: "Riwayat Stok", tampil: dilacak, onClick: () => onViewMovements(material), ikon: <ClockIcon size={20} /> },
              { label: "Penyesuaian Stok", tampil: dilacak, onClick: () => onAdjustStock(material), ikon: <StockAdjustmentIcon size={20} /> },
              { label: "Catat Rusak", tampil: dilacak, onClick: () => onWasteMaterial(material), ikon: <AlertIcon size={20} /> },
              {
                label: "Konversi Roll",
                tampil: dilacak && Number(material.butuh_dimensi_status) === 1,
                onClick: () => onConvertRoll(material),
                ikon: <PackageIcon size={20} />,
              },
              { label: "Hapus", varian: "bahaya", onClick: () => onDelete(material), ikon: <TrashIcon size={20} /> },
            ]}
          />
        </td>
      </tr>
      {bukaRol && rol.length > 0 && (
        <tr className="max-lg:block">
          <td colSpan={5} className="max-lg:block px-4 pb-4 bg-white dark:bg-slate-900">
            <div className="flex flex-wrap items-center gap-4 rounded-lg border-l-4 border-[var(--blue)] bg-blue-50 px-4 py-3 text-[var(--navy)] dark:border-[var(--cyan)] dark:bg-slate-800 dark:text-slate-100">
              <strong>Rincian stok roll<span className="sr-only"> {material.nama}</span></strong>
              <dl className="max-sm:basis-full flex flex-1 flex-wrap gap-x-6 gap-y-2 tabular-nums">
                {rol.map((ukuran) => (
                  <div key={ukuran.id} className="max-sm:w-full max-sm:justify-between flex flex-wrap items-center gap-3 sm:border-l border-blue-200 sm:pl-4 dark:border-slate-600">
                    <dt className="whitespace-nowrap text-slate-600 dark:text-slate-300">Lebar {meter.format(ukuran.lebar_m)} m</dt>
                    <dd className="whitespace-nowrap font-semibold">{meter.format(ukuran.panjang_tersedia_m)} m</dd>
                  </div>
                ))}
              </dl>
            </div>
          </td>
        </tr>
      )}
    </>
  );
});

export default BarisBarang;
