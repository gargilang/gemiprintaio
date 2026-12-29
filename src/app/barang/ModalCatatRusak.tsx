"use client";

import { useState, useMemo } from "react";
import ModalFormShell from "@/components/ModalFormShell";
import InputDimensiRoll, {
  type RollInputVal,
} from "@/components/InputDimensiRoll";
import { createWasteMovementAction } from "./actions";

/** Material minimal yang dibutuhkan modal catat-rusak. */
export interface MaterialRusak {
  id: string;
  nama: string;
  satuan_dasar: string;
  jumlah_stok: number;
  butuh_dimensi_status?: number | boolean;
  roll_variants?: Array<{
    id: string;
    lebar_m: number;
    panjang_tersedia_m: number;
    aktif_status?: number;
  }>;
}

interface Props {
  material: MaterialRusak;
  onClose: () => void;
  /** Dipanggil setelah waste tersimpan; parent me-reload daftar. */
  onSuccess: () => void | Promise<void>;
  showNotification: (type: "success" | "error", message: string) => void;
}

/**
 * Modal "Catat Material Rusak" — mencatat WASTE di ledger stok.
 * Untuk barang dimensi: input roll (pilih lebar + panjang meter).
 */
export default function ModalCatatRusak({
  material,
  onClose,
  onSuccess,
  showNotification,
}: Props) {
  const [qty, setQty] = useState("");
  const [reason, setReason] = useState("");
  const [rollInput, setRollInput] = useState<RollInputVal | null>(null);
  const [saving, setSaving] = useState(false);

  const isDimensi = Number(material.butuh_dimensi_status ?? 0) === 1;
  const rollVariants = useMemo(
    () =>
      isDimensi
        ? (material.roll_variants ?? []).filter(
            (v) => Number(v.aktif_status ?? 1) !== 0,
          )
        : [],
    [isDimensi, material.roll_variants],
  );

  const submit = async () => {
    if (!reason.trim()) {
      showNotification("error", "Alasan/keterangan wajib diisi");
      return;
    }

    setSaving(true);
    try {
      if (isDimensi) {
        if (!rollInput) {
          showNotification("error", "Pilih variant roll dan isi panjang");
          return;
        }
        await createWasteMovementAction({
          barang_id: material.id,
          qty: rollInput.qty_m2,
          reason: reason.trim(),
          roll_variant_id: rollInput.roll_variant_id,
          roll_width_m: rollInput.lebar_m,
          linear_delta_m: rollInput.panjang_m,
        });
      } else {
        const qtyNum = Number(qty);
        if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
          showNotification("error", "Jumlah barang rusak harus lebih dari 0");
          return;
        }
        await createWasteMovementAction({
          barang_id: material.id,
          qty: qtyNum,
          reason: reason.trim(),
        });
      }

      await onSuccess();
      onClose();
      showNotification("success", "Barang rusak berhasil dicatat");
    } catch (error: any) {
      showNotification(
        "error",
        error.message || "Gagal menyimpan catatan barang rusak",
      );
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
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-rose-700 to-rose-600 px-6 py-4 text-white shrink-0">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-white">Catat Barang Rusak</h3>
            <p className="truncate text-xs text-rose-100">{material.nama}</p>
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
            className="rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Catat sebagai Rusak"}
          </button>
        </div>
      }
    >
      <div className="space-y-4 p-6">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Tercatat sebagai <span className="font-mono font-semibold">WASTE</span> di riwayat
          stok. Mengurangi{" "}
          <span className="font-semibold">{material.nama}</span> dengan nilai
          HPP rata-rata saat ini.
        </p>

        {isDimensi ? (
          <InputDimensiRoll
            variants={rollVariants}
            onChange={setRollInput}
            disabled={saving}
            mode="waste"
          />
        ) : (
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Jumlah rusak (satuan: {material.satuan_dasar})
            </label>
            <input
              type="number"
              step="0.01"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Contoh: 5"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              autoFocus
            />
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Stok saat ini:{" "}
              {Number(material.jumlah_stok || 0).toLocaleString("id-ID")}{" "}
              {material.satuan_dasar}
            </p>
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Alasan / keterangan <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Misprint mesin Eco-Solvent, batch BCD123 — tinta luntur, dll."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>
    </ModalFormShell>
  );
}
