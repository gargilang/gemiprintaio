"use client";

import { IkonPanahGrup } from "@/components/icons/IkonNavigasi";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PackageIcon, ChartIcon } from "@/components/icons/PageIcons";
import {
  generateDraftPurchaseOrdersAction,
  type PeriodeTerlaku,
  type ReorderSuggestionsResponse,
  type TopSellingProductsResult,
  type ProdukTerlaku,
} from "./actions";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const jumlah = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const persen = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const panel =
  "min-w-0 rounded-2xl border border-blue-100 bg-white text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";
const kepala =
  "flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5";
const judul =
  "flex items-center gap-2 text-xl font-bold text-[var(--navy)] dark:text-slate-100";
const redup = "text-sm text-slate-600 dark:text-slate-300";
const tautan =
  "text-base font-semibold text-blue-700 hover:underline dark:text-cyan-300";

export function SaranStok({
  reorderData,
  onChanged,
  bolehBuatDraf = false,
}: {
  reorderData: ReorderSuggestionsResponse | null;
  onChanged: () => void;
  bolehBuatDraf?: boolean;
}) {
  const router = useRouter();
  const [membuat, setMembuat] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const grup = reorderData?.groups ?? [];
  const banyakVendor = grup.filter((g) => g.vendor_id).length;

  async function buatDraf(id?: string) {
    if (!bolehBuatDraf || membuat !== null) return;
    setGalat(null);
    setMembuat(id ?? "semua");
    try {
      const hasil = await generateDraftPurchaseOrdersAction(
        id ? [id] : undefined,
      );
      if (hasil.created.length) {
        // Memuat ulang saran di sini dapat membatalkan navigasi. Beranda menyegarkan data saat dibuka kembali.
        router.push("/pesanan-pembelian");
      } else {
        setGalat(
          "Tidak ada draf pesanan pembelian yang dibuat. Pastikan vendor sudah aktif.",
        );
        onChanged();
      }
    } catch (e) {
      setGalat(
        e instanceof Error
          ? e.message
          : "Gagal membuat draf pesanan pembelian.",
      );
    } finally {
      setMembuat(null);
    }
  }

  return (
    <section className={panel} aria-label="Saran pengisian stok">
      <div className={kepala}>
        <h2 className={judul}>
          <PackageIcon size={20} className="text-blue-600 dark:text-cyan-300" />
          Pengisian Stok
        </h2>
        {bolehBuatDraf && banyakVendor > 0 ? (
          <button
            type="button"
            onClick={() => void buatDraf()}
            disabled={membuat !== null}
            className="rounded-lg bg-blue-700 px-3 py-2 text-base font-semibold text-white hover:bg-blue-800 disabled:opacity-60 dark:bg-cyan-300 dark:text-slate-950 dark:hover:bg-cyan-200"
          >
            {membuat === "semua"
              ? "Membuat…"
              : `Buat Semua Draf (${banyakVendor})`}
          </button>
        ) : (
          <Link href="/pesanan-pembelian" className={tautan}>
            Pesanan Pembelian
          </Link>
        )}
      </div>
      {galat && (
        <p
          role="alert"
          className="mx-4 mb-3 rounded-lg bg-rose-50 px-3 py-2 text-base text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
        >
          {galat}
        </p>
      )}
      {!reorderData ? (
        <p role="status" className={`${redup} px-4 pb-4 sm:px-5`}>
          Memuat saran stok…
        </p>
      ) : !reorderData.total_items ? (
        <p className={`${redup} px-4 pb-4 sm:px-5`}>
          Tidak ada barang yang perlu dipesan saat ini.
        </p>
      ) : (
        <>
          <p className="border-y border-blue-100 bg-blue-50/70 px-4 py-2 text-sm font-medium text-blue-900 dark:border-slate-700 dark:bg-slate-800 dark:text-cyan-200 sm:px-5">
            {reorderData.total_items} barang di bawah stok minimum
          </p>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {grup.map((g) => (
              <GrupStok
                key={g.vendor_id ?? "tanpa-vendor"}
                grup={g}
                membuat={membuat}
                buatDraf={bolehBuatDraf ? buatDraf : undefined}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function GrupStok({
  grup,
  membuat,
  buatDraf,
}: {
  grup: ReorderSuggestionsResponse["groups"][number];
  membuat: string | null;
  buatDraf?: (id: string) => Promise<void>;
}) {
  const [terbuka, setTerbuka] = useState(false);
  const id = grup.vendor_id;
  const nama = id ? grup.vendor_name || "Vendor" : "Tanpa saran vendor";
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
        <button
          type="button"
          aria-expanded={terbuka}
          onClick={() => setTerbuka(!terbuka)}
          className="flex min-w-0 flex-1 basis-36 items-center gap-3 text-left text-base font-semibold hover:text-blue-700 dark:hover:text-cyan-300"
        >
          <IkonPanahGrup
            size={16}
            className={`shrink-0 text-slate-500 transition-transform dark:text-slate-400 ${terbuka ? "" : "-rotate-90"}`}
          />
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {nama}
            <span className={`block font-normal ${redup}`}>
              {grup.items.length} barang ·{" "}
              {id
                ? `Estimasi ${rupiah.format(grup.total_estimasi)}`
                : "Pilih vendor secara manual"}
            </span>
          </span>
        </button>
        {!id ? (
          <Link href="/pesanan-pembelian" className={tautan}>
            Buat Manual
          </Link>
        ) : (
          buatDraf && (
            <button
              type="button"
              aria-label={`Buat Draf ${nama}`}
              onClick={() => void buatDraf(id)}
              disabled={membuat !== null}
              className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60 dark:bg-blue-950 dark:text-cyan-300 dark:hover:bg-blue-900"
            >
              {membuat === id ? "Membuat…" : "Buat Draf"}
            </button>
          )
        )}
      </div>
      {terbuka && (
        <ul className="divide-y divide-blue-100 bg-slate-50 px-4 dark:divide-slate-700 dark:bg-slate-800/60 sm:px-5">
          {grup.items.map((b) => (
            <li
              key={b.barang_id}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-base [overflow-wrap:anywhere]"
            >
              <div className="min-w-0 flex-1 basis-48">
                <p className="font-semibold">{b.barang_nama}</p>
                <p className={redup}>
                  Stok {b.jumlah_stok.toLocaleString("id-ID")} · Minimum{" "}
                  {b.level_stok_minimum.toLocaleString("id-ID")}{" "}
                  {b.satuan_dasar}
                  {b.pending_po_qty > 0 && (
                    <span className="text-blue-700 dark:text-cyan-300">
                      {" "}
                      · {b.pending_po_qty.toLocaleString("id-ID")}{" "}
                      {b.satuan_dasar} sudah dipesan
                    </span>
                  )}
                </p>
              </div>
              <div className="ml-auto min-w-0 text-right tabular-nums">
                <p className="font-semibold">
                  Pesan {b.suggested_qty.toLocaleString("id-ID")}{" "}
                  {b.satuan_dasar}
                </p>
                {id && (
                  <p className={redup}>
                    {rupiah.format(b.last_unit_price)} /{" "}
                    {b.last_nama_satuan || b.satuan_dasar}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ProdukTerlaris({
  periodeTerlaku,
  setPeriodeTerlaku,
  topSelling,
  topSellingLoading,
}: {
  periodeTerlaku: PeriodeTerlaku;
  setPeriodeTerlaku: (v: PeriodeTerlaku) => void;
  topSelling?: TopSellingProductsResult | null;
  topSellingLoading: boolean;
}) {
  return (
    <section className={panel} aria-label="Produk terlaris">
      <div className={kepala}>
        <h2 className={judul}>
          <ChartIcon size={20} className="text-blue-600 dark:text-cyan-300" />
          Produk Terlaris
        </h2>
        <div
          role="group"
          aria-label="Periode produk terlaris"
          className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
        >
          {(["30", "90", "semua"] as const).map((v) => (
            <button
              type="button"
              key={v}
              aria-pressed={periodeTerlaku === v}
              onClick={() => setPeriodeTerlaku(v)}
              className={`rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors ${periodeTerlaku === v ? "bg-blue-700 text-white dark:bg-cyan-300 dark:text-slate-950" : "text-slate-600 hover:text-blue-700 dark:text-slate-300 dark:hover:text-cyan-300"}`}
            >
              {v === "semua" ? "Semua" : `${v} hari`}
            </button>
          ))}
        </div>
      </div>
      {topSellingLoading && !topSelling ? (
        <p role="status" className={`${redup} px-4 pb-4 sm:px-5`}>
          Memuat produk terlaris…
        </p>
      ) : (
        <div className="grid divide-y divide-blue-100 dark:divide-slate-700 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <Peringkat nama="Produk Jual" daftar={topSelling?.dataBarang ?? []} />
          <Peringkat nama="Maklon" daftar={topSelling?.katalogExtra ?? []} />
        </div>
      )}
    </section>
  );
}

function Peringkat({
  nama,
  daftar,
}: {
  nama: string;
  daftar: ProdukTerlaku[];
}) {
  return (
    <div className="min-w-0 pb-2">
      <h3 className="border-y border-blue-100 bg-blue-50/70 px-4 py-2 text-base font-semibold text-blue-900 dark:border-slate-700 dark:bg-slate-800 dark:text-cyan-200 sm:px-5">
        {nama}
      </h3>
      {!daftar.length ? (
        <p className={`${redup} px-4 py-5 text-center`}>
          Belum ada penjualan pada periode ini.
        </p>
      ) : (
        <ol className="divide-y divide-slate-100 px-4 dark:divide-slate-800 sm:px-5">
          {daftar.map((p, i) => (
            <li
              key={`${i}-${p.nama}`}
              className="flex gap-3 py-3 text-base tabular-nums"
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700 dark:bg-blue-950 dark:text-cyan-300">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 font-semibold">
                  <p>{p.nama}</p>
                  <p className="text-blue-700 dark:text-cyan-300">
                    {jumlah.format(p.qtyTerjual)}{" "}
                    <span className={`font-normal ${redup}`}>terjual</span>
                  </p>
                </div>
                <div
                  className={`${redup} mt-1 flex flex-wrap gap-x-3 gap-y-0.5`}
                >
                  <span>Omzet {rupiah.format(p.omzet)}</span>
                  <span>
                    Margin{" "}
                    <span
                      className={
                        p.margin < 0
                          ? "text-rose-700 dark:text-rose-300"
                          : "text-emerald-700 dark:text-emerald-300"
                      }
                    >
                      {rupiah.format(p.margin)} ({persen.format(p.marginPersen)}
                      %)
                    </span>
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
