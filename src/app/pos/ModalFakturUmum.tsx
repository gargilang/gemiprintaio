"use client";
import ModalFormShell from "@/components/ModalFormShell";
import { TutupIcon } from "@/components/icons/ContentIcons";

// Modal info pelanggan umum untuk cetak faktur. Diekstrak dari pos/page.tsx (Fase 6 C2 step 2).
// Muncul saat kasir mau cetak faktur tapi belum memilih pelanggan terdaftar.
// Murni presentational: induk pegang state + alur checkout.

export interface FakturUmumInput {
  nama: string;
  kota: string;
}

export interface ModalFakturUmumProps {
  open: boolean;
  value: FakturUmumInput;
  onChange: (value: FakturUmumInput) => void;
  onClose: () => void;
  /** Simpan info pelanggan umum lalu lanjut proses bayar. */
  onConfirm: () => void;
}

export default function ModalFakturUmum({
  open,
  value,
  onChange,
  onClose,
  onConfirm,
}: ModalFakturUmumProps) {
  return (
    <ModalFormShell
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-md"
      zIndexClass="z-[90]"
      header={
        <div className="flex justify-between gap-3 bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-5 py-4 text-white dark:text-white">
          <div>
            <h3 className="font-bold text-lg">Info untuk Faktur</h3>
            <p className="text-sm">Masukkan nama dan kota penerima faktur.</p>
          </div>
          <button
            type="button"
            className="self-start p-2"
            aria-label="Tutup info faktur"
            onClick={onClose}
          >
            <TutupIcon size={20} />
          </button>
        </div>
      }
      footer={
        <div className="flex justify-end gap-2 px-5 pb-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!value.nama.trim()}
            onClick={onConfirm}
            className="rounded-lg px-4 py-2 font-bold bg-[var(--blue)] dark:bg-blue-600 text-white dark:text-white disabled:opacity-50"
          >
            Lanjut Bayar
          </button>
        </div>
      }
    >
      <div className="p-5 space-y-4">
        <div>
          <label
            htmlFor="faktur-nama"
            className="block text-xs font-bold text-gray-600 dark:text-slate-300 mb-1"
          >
            Kepada Yth.
          </label>
          <input
            type="text"
            id="faktur-nama"
            value={value.nama}
            onChange={(e) => onChange({ ...value, nama: e.target.value })}
            placeholder="Nama / nama perusahaan"
            className="w-full px-3 py-2 bg-white dark:bg-slate-900 text-black dark:text-slate-100 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:border-[#00afef]"
            autoFocus
          />
        </div>
        <div>
          <label
            htmlFor="faktur-kota"
            className="block text-xs font-bold text-gray-600 dark:text-slate-300 mb-1"
          >
            Kota
          </label>
          <input
            type="text"
            id="faktur-kota"
            value={value.kota}
            onChange={(e) => onChange({ ...value, kota: e.target.value })}
            placeholder="Bekasi"
            className="w-full px-3 py-2 bg-white dark:bg-slate-900 text-black dark:text-slate-100 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:border-[#00afef]"
          />
        </div>
      </div>
    </ModalFormShell>
  );
}
