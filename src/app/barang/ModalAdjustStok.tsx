"use client";

import { useState, useMemo } from "react";
import ModalFormShell from "@/components/ModalFormShell";
import InputDimensiRoll, { type RollInputVal } from "@/components/InputDimensiRoll";
import { createInventoryAdjustmentAction } from "./actions";

export interface MaterialAdjust {
  id: string;
  nama: string;
  satuan_dasar: string;
  jumlah_stok: number;
  butuh_dimensi_status: number | boolean;
  roll_variants?: Array<{ id: string; lebar_m: number; panjang_tersedia_m: number; aktif_status?: number }>;
}

interface Props {
  material: MaterialAdjust;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  showNotification: (type: "success" | "error", message: string) => void;
}

/**
 * Modal Adjustment Stok — mencatat ADJUSTMENT di ledger.
 * Untuk barang dimensi: input roll (pilih lebar + panjang meter).
 * Diekstrak dari barang/page.tsx agar state form terisolasi.
 */
export default function ModalAdjustStok({
  material,
  onClose,
  onSuccess,
  showNotification,
}: Props) {
  const [adjustQty, setAdjustQty] = useState("");
  const [adjustReason, setAdjustReason] = useState("");
  const [rollInput, setRollInput] = useState<RollInputVal | null>(null);
  const [saving, setSaving] = useState(false);

  const isDimensi = Number(material.butuh_dimensi_status) === 1;
  const rollVariants = useMemo(
    () =>
      isDimensi
        ? (material.roll_variants ?? []).filter((v) => Number(v.aktif_status ?? 1) !== 0)
        : [],
    [isDimensi, material.roll_variants]
  );

  const submit = async () => {
    if (!adjustReason.trim()) {
      showNotification("error", "Alasan adjustment wajib diisi");
      return;
    }

    setSaving(true);
    try {
      if (isDimensi) {
        if (!rollInput) {
          showNotification("error", "Pilih variant roll dan isi panjang");
          return;
        }
        await createInventoryAdjustmentAction({
          barang_id: material.id,
          qty_delta: rollInput.qty_m2,
          reason: adjustReason.trim(),
          roll_variant_id: rollInput.roll_variant_id,
          roll_width_m: rollInput.lebar_m,
          linear_delta_m: rollInput.panjang_m,
        });
      } else {
        const qty = Number(adjustQty);
        if (!Number.isFinite(qty) || qty === 0) {
          showNotification("error", "Qty adjustment tidak boleh 0");
          return;
        }
        await createInventoryAdjustmentAction({
          barang_id: material.id,
          qty_delta: qty,
          reason: adjustReason.trim(),
        });
      }

      await onSuccess();
      onClose();
      showNotification("success", "Adjustment stok berhasil disimpan");
    } catch (error: any) {
      showNotification("error", error.message || "Gagal menyimpan adjustment");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalFormShell
      open
      onClose={onClose}
      allowDismiss={!saving}
      maxWidthClass="max-w-md"
      header={
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-6 py-4 text-white dark:from-[var(--navy)] dark:to-blue-800 shrink-0">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-white">Penyesuaian Stok</h3>
            <p className="truncate text-xs text-blue-100">{material.nama}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-white transition-colors hover:bg-white/20 disabled:opacity-50 shrink-0"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      }
      footer={
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-700 dark:bg-slate-800 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className="rounded-lg bg-[var(--blue)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      }
    >
      <div className="space-y-4 p-6">
        {isDimensi ? (
          <InputDimensiRoll
            variants={rollVariants}
            onChange={setRollInput}
            disabled={saving}
            mode="adjustment"
          />
        ) : (
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Selisih Jumlah
            </label>
            <input
              type="number"
              value={adjustQty}
              onChange={(e) => setAdjustQty(e.target.value)}
              disabled={saving}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              placeholder="Contoh: -2 atau 10"
            />
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300">
            Alasan <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={adjustReason}
            onChange={(e) => setAdjustReason(e.target.value)}
            disabled={saving}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
            rows={3}
          />
        </div>
      </div>
    </ModalFormShell>
  );
}
