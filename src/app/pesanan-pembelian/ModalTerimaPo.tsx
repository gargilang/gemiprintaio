"use client";

import { useState } from "react";
import ModalFormShell from "@/components/ModalFormShell";
import { TutupIcon } from "@/components/icons/ContentIcons";
import {
  formatQtyAngkaItem,
  formatTampilanQtyItem,
} from "@/lib/dokumen-item-display";

export interface PoItemRow {
  id: string;
  barang_id: string;
  barang_nama?: string;
  jumlah: number;
  qty_received?: number | null;
  nama_satuan?: string;
  harga_satuan: number;
  subtotal?: number;
  panjang?: number | null;
  lebar?: number | null;
  jumlah_roll?: number | null;
}

export interface PoRowData {
  id: string;
  nomor_po: string;
  tanggal?: string | null;
  expected_date?: string | null;
  vendor_id?: string | null;
  vendor_name?: string | null;
  status: string;
  total_jumlah: number;
  catatan?: string | null;
  dibuat_pada?: string | null;
  items?: PoItemRow[];
}

export interface ReceiveSubmitData {
  po: PoRowData;
  metode_pembayaran: "CASH" | "TRANSFER" | "NET30";
  jumlah_dibayar: number;
  tanggal: string;
  lines: Array<{ purchase_order_item_id: string; qty: number }>;
}

interface ModalTerimaPoProps {
  po: PoRowData | null;
  saving: boolean;
  onClose: () => void;
  onRequestConfirm: (data: ReceiveSubmitData) => void;
}

export default function ModalTerimaPo({
  po,
  saving,
  onClose,
  onRequestConfirm,
}: ModalTerimaPoProps) {
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [metode, setMetode] = useState<"CASH" | "TRANSFER" | "NET30">("NET30");
  const [dp, setDp] = useState(0);
  const [qtyByItem, setQtyByItem] = useState<Record<string, string>>({});
  const [galat, setGalat] = useState("");

  if (!po) return null;

  const items = po.items || [];

  function isiSemuaSisa() {
    const baru: Record<string, string> = {};
    for (const item of items) {
      const sisa = Math.max(0, Number(item.jumlah || 0) - Number(item.qty_received || 0));
      if (sisa > 0) baru[item.id] = String(Number(sisa.toFixed(4)));
    }
    setQtyByItem(baru);
    setGalat("");
  }

  function kirim() {
    setGalat("");
    const lines: Array<{ purchase_order_item_id: string; qty: number }> = [];
    for (const item of items) {
      const raw = qtyByItem[item.id];
      if (!raw || raw.trim() === "") continue;
      const qty = Number(raw);
      const sisa = Math.max(0, Number(item.jumlah || 0) - Number(item.qty_received || 0));
      if (!Number.isFinite(qty) || qty < 0) {
        setGalat(`Jumlah terima untuk ${item.barang_nama || item.barang_id} tidak valid.`);
        return;
      }
      if (qty > sisa + 0.000001) {
        setGalat(
          `Jumlah terima ${item.barang_nama || item.barang_id} melebihi sisa (${formatQtyAngkaItem(
            { ...item, nama_satuan: item.nama_satuan || "" },
            sisa
          )}).`
        );
        return;
      }
      if (qty > 0) {
        lines.push({ purchase_order_item_id: item.id, qty });
      }
    }
    if (lines.length === 0) {
      setGalat("Isi jumlah diterima minimal pada satu barang.");
      return;
    }
    onRequestConfirm({
      po: po!,
      metode_pembayaran: metode,
      jumlah_dibayar: metode === "NET30" ? Number(dp || 0) : 0,
      tanggal,
      lines,
    });
  }

  const gayaInput =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30";

  return (
    <ModalFormShell
      open={Boolean(po)}
      onClose={() => {
        if (!saving) onClose();
      }}
      allowDismiss={!saving}
      maxWidthClass="max-w-2xl"
      header={
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] px-5 py-4 text-white dark:border-slate-700">
          <div className="min-w-0">
            <h2 className="text-base font-bold sm:text-lg">
              Terima Barang · <span className="whitespace-nowrap">{po.nomor_po}</span>
            </h2>
            <p className="text-xs text-blue-50">{po.vendor_name || "Vendor"}</p>
          </div>
          <button
            type="button"
            aria-label="Tutup dialog penerimaan"
            disabled={saving}
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/90 hover:bg-white/15 disabled:opacity-50"
          >
            <TutupIcon size={18} />
          </button>
        </div>
      }
      footer={
        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/60 sm:px-5">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={kirim}
            className="rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
          >
            {saving ? "Memproses..." : "Posting Penerimaan"}
          </button>
        </div>
      }
    >
      <div className="space-y-4 p-4 text-sm sm:p-5">
        {galat && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
          >
            {galat}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Tanggal Terima
            </span>
            <input
              type="date"
              className={`${gayaInput} dark:[color-scheme:dark]`}
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Metode Bayar Vendor
            </span>
            <select
              className={gayaInput}
              value={metode}
              onChange={(e) =>
                setMetode(e.target.value as "CASH" | "TRANSFER" | "NET30")
              }
            >
              <option value="CASH">CASH (lunas)</option>
              <option value="TRANSFER">TRANSFER (lunas)</option>
              <option value="NET30">NET30 (jadi hutang)</option>
            </select>
          </label>
          {metode === "NET30" && (
            <label className="block space-y-1 sm:col-span-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                DP yang dibayar (opsional)
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                className={gayaInput}
                value={dp || ""}
                onChange={(e) => setDp(Number(e.target.value || 0))}
              />
            </label>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Rincian Barang ({items.length})
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={isiSemuaSisa}
            className="rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-[var(--navy)] hover:bg-blue-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-cyan-200 dark:hover:bg-slate-700"
          >
            Isi Semua Sisa
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item) => {
            const sudah = Number(item.qty_received || 0);
            const sisa = Math.max(0, Number(item.jumlah || 0) - sudah);
            const itemDim = { ...item, nama_satuan: item.nama_satuan || "" };
            const isDim = Number(item.lebar) > 0 && Number(item.panjang) > 0;
            const satuanInput = isDim ? "m²" : item.nama_satuan || "pcs";
            const lunas = sisa <= 0.000001;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/50"
              >
                <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--navy)] dark:text-slate-100">
                      {item.barang_nama || item.barang_id}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Dipesan: {formatTampilanQtyItem(itemDim)}
                    </div>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                      lunas
                        ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-100"
                        : "bg-amber-100 text-amber-900 dark:bg-amber-900/70 dark:text-amber-100"
                    }`}
                  >
                    {lunas ? "Lengkap" : `Sisa ${formatQtyAngkaItem(itemDim, sisa)}`}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:items-end">
                  <div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Sudah Diterima
                    </div>
                    <div className="font-semibold tabular-nums text-slate-800 dark:text-slate-100">
                      {formatQtyAngkaItem(itemDim, sudah)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Sisa
                    </div>
                    <div className="font-semibold tabular-nums text-slate-800 dark:text-slate-100">
                      {formatQtyAngkaItem(itemDim, sisa)}
                    </div>
                  </div>
                  <label className="col-span-2 block space-y-1 sm:col-span-1">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Terima sekarang ({satuanInput})
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={sisa}
                      step="any"
                      inputMode="decimal"
                      disabled={lunas || saving}
                      aria-label={`Terima ${item.barang_nama || item.barang_id}`}
                      placeholder={lunas ? "Sudah lengkap" : "0"}
                      value={qtyByItem[item.id] ?? ""}
                      onChange={(e) =>
                        setQtyByItem((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      className={`${gayaInput} text-right tabular-nums disabled:opacity-50`}
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ModalFormShell>
  );
}
