import { PlusIcon, SearchIcon } from "@/components/icons/ContentIcons";
import {
  IkonPopuler,
  IkonProdukKasir,
} from "@/components/icons/IkonProdukKasir";
import { formatPosUnitPrice } from "@/lib/money-rounding";
import type { ProdukJualFlat } from "./pos-types";

interface Props {
  produk: ProdukJualFlat[];
  kategori: string[];
  kategoriAktif: string;
  pencarian: string;
  populer: boolean;
  member: boolean;
  memuat: boolean;
  onCari: (kata: string) => void;
  onKategori: (kategori: string) => void;
  onPopuler: () => void;
  onPilih: (produk: ProdukJualFlat) => void;
  onKhusus: () => void;
}

const fokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-cyan-300";

function gayaFilter(aktif: boolean) {
  return `${fokus} inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
    aktif
      ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
      : "border-slate-300 bg-white text-[var(--navy)] hover:border-blue-500 hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-slate-800"
  }`;
}

export default function KatalogKasir({
  produk,
  kategori,
  kategoriAktif,
  pencarian,
  populer,
  member,
  memuat,
  onCari,
  onKategori,
  onPopuler,
  onPilih,
  onKhusus,
}: Props) {
  const tersaring = kategoriAktif !== "ALL" || pencarian.trim().length > 0;
  return (
    <section
      aria-label="Katalog produk"
      className="@container min-w-0 space-y-3"
    >
      <label className="relative block">
        <SearchIcon
          size={21}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-300"
        />
        <input
          type="search"
          value={pencarian}
          aria-label="Cari produk atau layanan"
          placeholder="Cari produk atau layanan..."
          onChange={(e) => onCari(e.target.value)}
          className="w-full rounded-xl border border-blue-200 bg-white py-3 pl-12 pr-3 text-base text-[var(--navy)] shadow-sm placeholder:text-slate-500 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-400 dark:focus:ring-[var(--cyan)]"
        />
      </label>
      <div className="flex items-center gap-2">
        <div
          role="group"
          aria-label="Filter kategori barang"
          className="-my-1 flex min-w-0 flex-1 gap-2 overflow-x-auto p-1 pl-0 [scrollbar-width:thin]"
        >
          {["ALL", ...kategori].map((nama) => (
            <button
              key={nama}
              type="button"
              aria-pressed={kategoriAktif === nama}
              className={gayaFilter(kategoriAktif === nama)}
              onClick={() => onKategori(nama)}
            >
              {nama === "ALL" ? "Semua" : nama}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={gayaFilter(populer)}
          aria-pressed={populer}
          title="Urutkan produk populer lebih dahulu"
          onClick={onPopuler}
        >
          <IkonPopuler
            className={populer ? "" : "text-amber-600 dark:text-amber-400"}
          />
          Populer
        </button>
      </div>
      {memuat || !produk.length ? (
        <div
          role="status"
          className="rounded-xl border border-blue-100 bg-white p-6 text-center text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          {memuat ? (
            "Memuat produk..."
          ) : tersaring ? (
            <>
              <p>Tidak ada produk yang sesuai</p>
              <button
                type="button"
                className="mt-3 font-semibold text-blue-700 underline dark:text-cyan-300"
                onClick={() => {
                  onCari("");
                  onKategori("ALL");
                }}
              >
                Atur Ulang
              </button>
            </>
          ) : (
            "Belum ada produk di katalog"
          )}
        </div>
      ) : (
        <div className="grid max-h-[max(15rem,calc(100dvh-24rem))] grid-cols-2 gap-2 overflow-y-auto p-1 @min-[530px]:grid-cols-3 @min-[530px]:gap-3 @min-[530px]:max-h-[max(20rem,calc(100dvh-22rem))] [scrollbar-width:thin]">
          {produk.map((p) => {
            const hargaMember =
              member && !!p.harga_member && p.harga_member !== p.harga_jual;
            const harga = hargaMember ? p.harga_member : p.harga_jual;
            const nama =
              p.nama === p.nama_satuan && p.barang_nama
                ? p.barang_nama
                : p.nama;
            const rincian =
              p.barang_nama && p.barang_nama !== nama
                ? p.barang_nama
                : p.kategori_nama;
            const maklon = p.sumber === "KATALOG_MAKLON";
            return (
              <button
                type="button"
                key={p.id}
                onClick={() => onPilih(p)}
                className={`${fokus} group flex min-w-0 flex-col rounded-xl border border-blue-100 bg-white p-3 text-left text-[var(--navy)] shadow-sm transition-colors hover:border-[var(--blue)] hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-[var(--cyan)] dark:hover:bg-slate-800 @min-[580px]:p-4`}
              >
                <span className="mb-2 flex w-full flex-wrap items-start justify-between gap-1">
                  <IkonProdukKasir
                    nama={[nama, rincian].join(" ")}
                    className="text-blue-700 dark:text-[var(--cyan)]"
                  />
                  {maklon ? (
                    <span className="rounded-md bg-violet-100 px-1.5 py-1 text-xs font-semibold text-violet-800 dark:bg-violet-900 dark:text-violet-100">
                      Maklon
                    </span>
                  ) : (
                    hargaMember && (
                      <span className="rounded-md bg-amber-100 px-1.5 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-900 dark:text-amber-100">
                        Member
                      </span>
                    )
                  )}
                </span>
                <span className="w-full wrap-anywhere font-bold leading-snug">
                  {nama}
                </span>
                {rincian && rincian !== nama && (
                  <span className="mt-0.5 w-full wrap-anywhere text-xs text-slate-600 dark:text-slate-300">
                    {rincian}
                  </span>
                )}
                <span className="mt-auto flex w-full flex-wrap items-baseline gap-x-1.5 pt-3 wrap-anywhere">
                  <span className="font-bold tabular-nums text-blue-700 dark:text-[var(--cyan)]">
                    Rp {formatPosUnitPrice(harga)}
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    / {p.nama_satuan}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      <button
        type="button"
        onClick={onKhusus}
        className={`${fokus} flex w-full items-center justify-center gap-2 rounded-xl border border-blue-300 bg-white py-3 font-semibold text-blue-800 hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-cyan-200 dark:hover:bg-slate-800`}
      >
        <PlusIcon size={18} /> Item Khusus
      </button>
    </section>
  );
}
