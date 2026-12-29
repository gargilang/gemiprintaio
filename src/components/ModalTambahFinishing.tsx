"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useClickOutside } from "@/hooks/useClickOutside";

interface FinishingItem {
  jenis_finishing: string;
  keterangan?: string;
}

interface FinishingOption {
  id: string;
  nama: string;
  urutan_tampilan: number;
}

interface AddFinishingModalProps {
  onClose: () => void;
  onAdd: (finishing: FinishingItem[]) => void;
  existingFinishing?: FinishingItem[];
  itemName: string;
  onGetFinishingOptions: () => Promise<FinishingOption[]>;
}

export default function ModalTambahFinishing({
  onClose,
  onAdd,
  existingFinishing = [],
  itemName,
  onGetFinishingOptions,
}: AddFinishingModalProps) {
  const router = useRouter();
  const modalRef = useRef<HTMLDivElement>(null);
  const [finishingList, setFinishingList] = useState<FinishingItem[]>(
    existingFinishing.length > 0 ? existingFinishing : [],
  );
  const [selectedType, setSelectedType] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [finishingOptions, setFinishingOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Klik di luar untuk tutup
  useClickOutside(modalRef, onClose);

  useEffect(() => {
    loadFinishingOptions();
  }, []);

  // Navigasi keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "Enter" && !e.shiftKey) {
        // Kalau di form tambah dan sudah pilih jenis, tambahkan finishing
        if (selectedType && document.activeElement?.tagName !== "BUTTON") {
          e.preventDefault();
          handleAddFinishing();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedType, onClose]);

  const loadFinishingOptions = async () => {
    try {
      const options = await onGetFinishingOptions();
      setFinishingOptions(options.map((opt) => opt.nama));
    } catch (error) {
      console.error("Error loading finishing options:", error);
      // Jatuh balik ke opsi default
      setFinishingOptions([
        "Laminating Glossy",
        "Laminating Doff",
        "Cutting",
        "Mounting",
        "Finishing Standar",
        "Jahit Obras",
        "Pasang Ring",
        "Lainnya",
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFinishing = () => {
    if (!selectedType) return;

    const newFinishing: FinishingItem = {
      jenis_finishing: selectedType,
      keterangan: keterangan.trim() || undefined,
    };

    setFinishingList([...finishingList, newFinishing]);
    setSelectedType("");
    setKeterangan("");
  };

  const handleRemoveFinishing = (index: number) => {
    setFinishingList(finishingList.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onAdd(finishingList);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div
        ref={modalRef}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-6 py-4 text-white dark:from-[var(--navy)] dark:to-blue-800 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex min-w-0 items-center gap-2 text-lg font-bold text-white sm:text-xl">
              <svg
                className="h-5 w-5 text-[var(--cyan)]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                />
              </svg>
              Tambah Finishing
            </h3>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          <p className="text-white/90 text-base mt-2">{itemName}</p>
        </div>

        <div className="p-6 flex-1 min-h-0 overflow-y-auto">
          {/* Add Finishing Form */}
          <div className="space-y-4 mb-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300">
                  Jenis Finishing
                </label>
                <button
                  type="button"
                  onClick={() =>
                    router.push("/pengaturan?tab=setup&subtab=finishing")
                  }
                  className="text-sm text-blue-600 dark:text-blue-300 hover:text-blue-800 dark:text-blue-200 hover:underline font-semibold"
                >
                  Kelola
                </button>
              </div>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-2 border-2 border-gray-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="">
                  {loading ? "Memuat..." : "Pilih Finishing..."}
                </option>
                {finishingOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Keterangan (Opsional)
              </label>
              <input
                type="text"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Contoh: A3, Besar, dll"
                className="w-full px-4 py-2 border-2 border-gray-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <button
              type="button"
              onClick={handleAddFinishing}
              disabled={!selectedType}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--navy)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Tambah Finishing
            </button>
          </div>

          {/* Finishing List */}
          {finishingList.length > 0 && (
            <div>
              <h4 className="text-base font-semibold text-gray-700 dark:text-slate-300 mb-3">
                Finishing yang ditambahkan:
              </h4>
              <div className="space-y-2">
                {finishingList.map((fin, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-amber-50 dark:bg-slate-800 px-4 py-3 rounded-lg border border-amber-200 dark:border-amber-800/50"
                  >
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-slate-100">
                        {fin.jenis_finishing}
                      </div>
                      {fin.keterangan && (
                        <div className="text-sm text-gray-600 dark:text-slate-300">
                          {fin.keterangan}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveFinishing(index)}
                      className="text-red-600 hover:bg-red-100 dark:bg-red-900/30 p-2 rounded-lg transition-colors"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-800 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-white dark:bg-slate-900 border-2 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-slate-300 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors font-semibold"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-[var(--blue)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}
