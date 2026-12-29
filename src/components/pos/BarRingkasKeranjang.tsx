"use client";

import DropdownKeranjangTersimpan from "@/app/pos/DropdownKeranjangTersimpan";
import type { ParkedCart } from "@/lib/services/keranjang-tersimpan-service";

export interface BarRingkasKeranjangProps {
  itemCount: number;
  total: number;
  onOpenOverlay: () => void;
  onParkClick?: () => void;
  parkedCarts?: ParkedCart[];
  onLoadParked?: (id: string) => void;
  onJadikanPenawaran?: (id: string) => void;
  onDeleteParked?: (id: string) => void;
}

/**
 * Bar ringkas keranjang yang menempel (sticky) di bawah area kerja POS.
 * Menampilkan jumlah item, total, dan aksi cepat: Simpan (parkir),
 * Tersimpan (dropdown), serta tombol utama untuk membuka keranjang & bayar.
 */
export default function BarRingkasKeranjang({
  itemCount,
  total,
  onOpenOverlay,
  onParkClick,
  parkedCarts = [],
  onLoadParked,
  onJadikanPenawaran,
  onDeleteParked,
}: BarRingkasKeranjangProps) {
  const kosong = itemCount === 0;

  return (
    <div className="sticky bottom-0 z-30 -mx-1 px-1 pb-1">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-blue-200 bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 sm:px-4 sm:py-3">
        {/* Ikon keranjang */}
        <div className="shrink-0 rounded-xl bg-[var(--navy)] p-2 text-[var(--cyan)] shadow-sm">
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
        </div>

        {/* Jumlah item + total */}
        <div className="min-w-0">
          <p className="text-xs font-medium leading-tight text-slate-600 dark:text-slate-300">
            {itemCount} item di keranjang
          </p>
          <p className="text-lg font-bold leading-tight tabular-nums text-[var(--navy)] dark:text-[var(--cyan)]">
            Rp {total.toLocaleString("id-ID")}
          </p>
        </div>

        {/* Aksi cepat */}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-sm:w-full max-sm:justify-between">
          <div className="flex items-center gap-2">
            {onParkClick && (
              <button
                type="button"
                onClick={onParkClick}
                disabled={kosong}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-900/50"
                title="Simpan keranjang"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                  />
                </svg>
                Simpan
              </button>
            )}

            {onLoadParked && onJadikanPenawaran && onDeleteParked && (
              <DropdownKeranjangTersimpan
                parkedCarts={parkedCarts}
                onLoad={onLoadParked}
                onJadikanPenawaran={onJadikanPenawaran}
                onDelete={onDeleteParked}
              />
            )}
          </div>

          <button
            type="button"
            onClick={onOpenOverlay}
            disabled={kosong}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--blue)] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 max-sm:flex-1 sm:px-5 sm:text-base"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            Lihat Keranjang / Bayar
          </button>
        </div>
      </div>
    </div>
  );
}
