import { useMemo, useState } from "react";
import ModalFormShell from "@/components/ModalFormShell";
import { TutupIcon } from "@/components/icons/ContentIcons";
import type { Material } from "@/lib/services/materials-service";
import { sembunyikanPlaceholderBarang } from "@/lib/barang-placeholder";
import { formatStokDimensi } from "@/lib/format-dimensi";
import InputDimensiRoll, {
  type RollInputVal,
} from "@/components/InputDimensiRoll";
import {
  createInventoryAdjustmentAction,
  createWasteMovementAction,
} from "./actions";

const isian =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-900 focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-cyan-400";

interface Props {
  materials: Material[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function ModalPenyesuaian({
  materials,
  onClose,
  onSuccess,
}: Props) {
  const [barangId, setBarangId] = useState("");
  const [mode, setMode] = useState<"ADJUSTMENT" | "WASTE">("ADJUSTMENT");
  const [adjReason, setAdjReason] = useState<"MANUAL" | "WASTE" | "CORRECTION">(
    "MANUAL",
  );
  const [qty, setQty] = useState(0);
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [rollInput, setRollInput] = useState<RollInputVal | null>(null);

  // Barang yang sedang dipilih
  const selectedMaterial = useMemo(
    () => materials.find((m) => m.id === barangId) ?? null,
    [materials, barangId],
  );
  const isDimensi = Number(selectedMaterial?.butuh_dimensi_status ?? 0) === 1;
  const rollVariants = useMemo(
    () =>
      isDimensi
        ? (selectedMaterial?.roll_variants ?? []).filter(
            (v) => Number(v.aktif_status) !== 0,
          )
        : [],
    [isDimensi, selectedMaterial],
  );

  // Atur ulang formulir saat barang berubah
  const handleBarangChange = (id: string) => {
    setBarangId(id);
    setQty(0);
    setRollInput(null);
  };

  async function submit() {
    if (!barangId || !reason.trim())
      return setNotice("Barang dan alasan wajib diisi.");

    setSaving(true);
    try {
      if (isDimensi) {
        if (!rollInput) return setNotice("Pilih varian rol dan isi panjang.");
        if (mode === "WASTE") {
          await createWasteMovementAction({
            barang_id: barangId,
            qty: rollInput.qty_m2,
            reason,
            roll_variant_id: rollInput.roll_variant_id,
            roll_width_m: rollInput.lebar_m,
            linear_delta_m: rollInput.panjang_m,
          });
        } else {
          await createInventoryAdjustmentAction({
            barang_id: barangId,
            qty_delta: rollInput.qty_m2,
            reason,
            adjustment_reason: adjReason,
            roll_variant_id: rollInput.roll_variant_id,
            roll_width_m: rollInput.lebar_m,
            linear_delta_m: rollInput.panjang_m,
          });
        }
      } else {
        if (!qty || !Number.isFinite(qty))
          return setNotice("Jumlah wajib diisi.");
        if (mode === "WASTE") {
          await createWasteMovementAction({
            barang_id: barangId,
            qty: Math.abs(qty),
            reason,
          });
        } else {
          await createInventoryAdjustmentAction({
            barang_id: barangId,
            qty_delta: qty,
            reason,
            adjustment_reason: adjReason,
          });
        }
      }

      onSuccess();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalFormShell
      open
      onClose={onClose}
      allowDismiss={!saving}
      maxWidthClass="max-w-lg"
      header={
        <div className="flex items-center justify-between bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
          <h2 className="text-xl font-bold">Buat Penyesuaian</h2>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Tutup"
          >
            <TutupIcon size={24} />
          </button>
        </div>
      }
      footer={
        <div className="flex justify-end gap-3 p-4">
          <button
            className="rounded-lg px-4 py-2 text-slate-700 dark:text-slate-200"
            disabled={saving}
            onClick={onClose}
          >
            Batal
          </button>
          <button
            className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white disabled:opacity-60 dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
            disabled={saving}
            onClick={submit}
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      }
    >
      <fieldset
        disabled={saving}
        className="space-y-4 p-5 text-sm font-medium text-slate-800 dark:text-slate-100"
      >
        <label className="block">
          Jenis
          <select
            className={isian}
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as typeof mode);
              handleBarangChange(barangId);
              setNotice("");
            }}
          >
            <option value="ADJUSTMENT">Penyesuaian stok</option>
            <option value="WASTE">Barang rusak (kurangi stok)</option>
          </select>
        </label>
        {mode === "ADJUSTMENT" && (
          <label className="block">
            Kategori
            <select
              className={isian}
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value as typeof adjReason)}
            >
              <option value="MANUAL">Manual</option>
              <option value="CORRECTION">Koreksi kesalahan pencatatan</option>
              <option value="WASTE">Tandai sebagai barang rusak</option>
            </select>
          </label>
        )}
        <label className="block">
          Barang
          <select
            className={isian}
            value={barangId}
            onChange={(e) => handleBarangChange(e.target.value)}
          >
            <option value="">Pilih barang</option>
            {sembunyikanPlaceholderBarang(materials).map((m) => (
              <option key={m.id} value={m.id}>
                {m.nama} — {formatStokDimensi(m)}
              </option>
            ))}
          </select>
        </label>
        {isDimensi ? (
          <InputDimensiRoll
            key={mode + barangId}
            variants={rollVariants}
            onChange={setRollInput}
            disabled={saving}
            mode={mode === "WASTE" ? "waste" : "adjustment"}
          />
        ) : (
          <label className="block">
            Jumlah
            <input
              className={isian}
              type="number"
              step="any"
              value={qty || ""}
              onChange={(e) => setQty(Number(e.target.value))}
              placeholder={
                mode === "WASTE"
                  ? "Jumlah yang dikurangi"
                  : "Positif untuk menambah, negatif untuk mengurangi"
              }
            />
          </label>
        )}
        <label className="block">
          Alasan
          <textarea
            className={isian}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Tuliskan alasan penyesuaian"
          />
        </label>
        {notice && (
          <p role="alert" className="text-rose-700 dark:text-rose-300">
            {notice}
          </p>
        )}
      </fieldset>
    </ModalFormShell>
  );
}
