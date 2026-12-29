"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  CardIcon,
  PencilIcon,
  TrashIcon,
} from "@/components/icons/ContentIcons";
import { CartIcon } from "@/components/icons/PageIcons";
import type { BarRingkasKeranjangProps } from "@/components/pos/BarRingkasKeranjang";
import {
  allocateCartLineCharges,
  formatPosUnitPrice,
  formatRollCartDetailLine,
} from "@/lib/money-rounding";
import DropdownKeranjangTersimpan from "./DropdownKeranjangTersimpan";
import type { CartItem } from "./pos-types";

interface Props extends Omit<BarRingkasKeranjangProps, "itemCount"> {
  cart: CartItem[];
  roundCartPrices: boolean;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
  pelanggan: ReactNode;
}

const angka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 6 });
const rupiah = (nilai: number) => "Rp " + formatPosUnitPrice(nilai);

function rincian(item: CartItem) {
  const jumlah = angka.format(item.jumlah);
  const harga = rupiah(item.harga_satuan);
  if (item.butuh_dimensi && item.lebar && item.panjang) {
    if (
      item.useRounding &&
      item.selectedRollSize &&
      item.billedLebar &&
      item.billedPanjang
    ) {
      return formatRollCartDetailLine(item);
    }
    const lembar = (item.jumlah_roll ?? 1) > 1 ? item.jumlah_roll + " × " : "";
    return (
      lembar +
      angka.format(item.lebar) +
      " m × " +
      angka.format(item.panjang) +
      " m = " +
      jumlah +
      " m² · " +
      harga +
      "/m²"
    );
  }
  return [item.ukuran_display, jumlah + " " + item.nama_satuan + " × " + harga]
    .filter(Boolean)
    .join(" · ");
}

export default function PanelKeranjang({
  cart,
  total,
  roundCartPrices,
  pelanggan,
  onEdit,
  onRemove,
  onOpenOverlay,
  onParkClick,
  parkedCarts = [],
  onLoadParked,
  onJadikanPenawaran,
  onDeleteParked,
}: Props) {
  const kosong = cart.length === 0;
  const tagihan = allocateCartLineCharges(cart, roundCartPrices);
  const subtotal = tagihan.reduce((jumlah, nilai) => jumlah + nilai, 0);
  const daftar = useRef<HTMLUListElement>(null);
  const sebelumnya = useRef(0);

  useEffect(() => {
    if (daftar.current && cart.length > sebelumnya.current) {
      daftar.current.scrollTop = daftar.current.scrollHeight;
    }
    sebelumnya.current = cart.length;
  }, [cart.length]);

  return (
    <aside
      aria-label="Keranjang"
      className="min-w-0 rounded-xl border border-blue-100 bg-white text-[var(--navy)] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 lg:sticky lg:top-20 lg:order-last lg:flex lg:max-h-[calc(100dvh-6rem)] lg:flex-col lg:self-start"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-xl bg-[var(--navy)] px-3 py-3 text-white dark:bg-[var(--navy)] dark:text-white">
        <h2 className="flex items-center gap-2 font-bold">
          <CartIcon
            size={20}
            className="text-[var(--cyan)] dark:text-[var(--cyan)]"
          />
          Keranjang
          <span className="rounded-md bg-[var(--cyan)] px-1.5 text-xs leading-5 tabular-nums text-[var(--navy)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]">
            {cart.length}
          </span>
        </h2>
        <div className="ml-auto flex items-center gap-1">
          {onParkClick && (
            <button
              type="button"
              disabled={kosong}
              onClick={onParkClick}
              className="rounded-lg px-2 py-1 text-xs font-semibold hover:bg-white/15 disabled:opacity-60 dark:hover:bg-white/15"
            >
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
      </div>
      <div className="p-3">{pelanggan}</div>
      <ul
        ref={daftar}
        className="hidden min-h-24 flex-1 divide-y divide-slate-200 overflow-y-auto border-t border-slate-200 px-4 dark:divide-slate-700 dark:border-slate-700 lg:block"
      >
        {kosong ? (
          <li className="flex flex-col items-center gap-2 py-10 text-sm text-slate-600 dark:text-slate-300">
            <CartIcon size={34} className="text-blue-500 dark:text-cyan-400" />
            <strong>Keranjang kosong</strong>
            <span>Pilih produk untuk memulai.</span>
          </li>
        ) : (
          cart.map((item, index) => {
            const nama =
              (item.tipe_item === "MAKLON" &&
                item.deskripsi_pekerjaan?.trim()) ||
              item.nama_produk_jual?.trim() ||
              item.barang_nama;
            const biaya =
              item.biaya_tambahan
                ?.filter((b) => b.label.trim() && b.nominal > 0)
                .reduce((jumlah, b) => jumlah + b.nominal, 0) ?? 0;
            return (
              <li
                key={index}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 py-3 text-sm"
              >
                <div className="space-y-1 wrap-anywhere">
                  <p className="font-bold">{nama}</p>
                  <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
                    {rincian(item)}
                  </p>
                  {item.catatan_item && (
                    <p className="text-xs font-medium text-blue-700 dark:text-cyan-300">
                      {item.catatan_item}
                    </p>
                  )}
                  {!!item.finishing?.length && (
                    <p className="text-xs">
                      {item.finishing.map((f) => f.jenis_finishing).join(", ")}
                    </p>
                  )}
                  {biaya > 0 && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Termasuk biaya {rupiah(biaya)}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-bold tabular-nums">
                    {rupiah(tagihan[index] + biaya)}
                  </p>
                  <div className="mt-1 flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(index)}
                      aria-label={"Ubah " + nama}
                      title="Ubah"
                      className="rounded-lg p-2 text-blue-700 hover:bg-blue-50 dark:text-cyan-300 dark:hover:bg-blue-950"
                    >
                      <PencilIcon size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(index)}
                      aria-label={"Hapus " + nama}
                      title="Hapus"
                      className="rounded-lg p-2 text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950"
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                </div>
              </li>
            );
          })
        )}
      </ul>
      <div className="border-t border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:flex max-lg:items-center max-lg:justify-between max-lg:gap-3 max-lg:p-3 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-lg:shadow-lg lg:rounded-b-xl">
        <div className="hidden space-y-2 border-b border-slate-200 pb-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300 lg:block">
          <p className="flex justify-between">
            Subtotal <span className="tabular-nums">{rupiah(subtotal)}</span>
          </p>
          <p className="flex justify-between">
            Biaya tambahan{" "}
            <span className="tabular-nums">{rupiah(total - subtotal)}</span>
          </p>
        </div>
        <div
          aria-live="polite"
          className="min-w-0 font-bold lg:my-3 lg:flex lg:items-center lg:justify-between"
        >
          <span className="hidden text-lg lg:inline">Total</span>
          <span className="block text-xs font-medium lg:hidden">
            {cart.length} item di keranjang
          </span>
          <span className="wrap-anywhere text-lg tabular-nums lg:text-2xl">
            {rupiah(total)}
          </span>
        </div>
        <button
          type="button"
          disabled={kosong}
          onClick={onOpenOverlay}
          className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--blue)] px-4 py-3 font-bold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 lg:w-full"
        >
          <CardIcon size={20} /> Bayar{" "}
          <span className="hidden lg:inline">{rupiah(total)}</span>
        </button>
      </div>
    </aside>
  );
}
