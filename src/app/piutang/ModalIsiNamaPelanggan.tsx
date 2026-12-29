"use client";

import { useState, useEffect, useMemo } from "react";
import ModalFormShell from "@/components/ModalFormShell";
import PilihanCari from "@/components/PilihanCari";
import { UsersIcon } from "@/components/icons/PageIcons";
import { AlertIcon, TutupIcon } from "@/components/icons/ContentIcons";
import { getPelangganAction } from "@/app/pelanggan/actions";
import { isiNamaPelangganAction } from "./actions";

interface Props {
  /** ID penjualan walk-in yang akan diisi namanya. null = modal tertutup. */
  penjualanId: string | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  showNotification: (tipe: "success" | "error", pesan: string) => void;
}

type Mode = "terdaftar" | "bebas";

export default function ModalIsiNamaPelanggan({
  penjualanId,
  onClose,
  onSuccess,
  showNotification,
}: Props) {
  const isOpen = penjualanId !== null;

  const [mode, setMode] = useState<Mode>("terdaftar");
  const [pelangganId, setPelangganId] = useState("");
  const [namaBebas, setNamaBebas] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [pelangganList, setPelangganList] = useState<
    Array<{ id: string; nama: string }>
  >([]);
  const [loadingPelanggan, setLoadingPelanggan] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setMode("terdaftar");
    setPelangganId("");
    setNamaBebas("");
    setErrorMsg(null);
    setLoadingPelanggan(true);
    getPelangganAction()
      .then((list) =>
        setPelangganList(list.map((p) => ({ id: p.id, nama: p.nama }))),
      )
      .catch(() =>
        setErrorMsg("Gagal memuat daftar pelanggan. Gunakan mode Nama Bebas."),
      )
      .finally(() => setLoadingPelanggan(false));
  }, [isOpen]);

  const pelangganOptions = useMemo(
    () => pelangganList.map((p) => ({ value: p.id, label: p.nama })),
    [pelangganList],
  );

  const handleSubmit = async () => {
    if (!penjualanId || submitting) return;
    setErrorMsg(null);

    if (mode === "terdaftar" && !pelangganId) {
      setErrorMsg("Pilih pelanggan terlebih dahulu.");
      return;
    }
    if (mode === "bebas" && !namaBebas.trim()) {
      setErrorMsg("Nama pelanggan tidak boleh kosong.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await isiNamaPelangganAction({
        penjualan_id: penjualanId,
        pelanggan_id: mode === "terdaftar" ? pelangganId : null,
        pelanggan_nama_snapshot: mode === "bebas" ? namaBebas.trim() : null,
      });

      if (res.ok) {
        showNotification("success", "Nama pelanggan berhasil disimpan");
        await onSuccess();
        onClose();
      } else {
        const msg = res.error ?? "Gagal menyimpan nama pelanggan.";
        setErrorMsg(msg);
        showNotification("error", msg);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan tak terduga saat menyimpan nama pelanggan.";
      setErrorMsg(msg);
      showNotification("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalFormShell
      open={isOpen}
      onClose={onClose}
      allowDismiss={!submitting}
      maxWidthClass="max-w-md"
      header={
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-5 py-4 text-white sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-lg bg-white/15 p-2">
              <UsersIcon size={20} className="text-[var(--cyan)]" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold">Isi Nama Pelanggan</h2>
              <p className="truncate text-sm text-blue-100">
                Sinkron ke Riwayat Penjualan &amp; SPK
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup"
            className="shrink-0 rounded-lg p-2 text-white/90 transition hover:bg-white/15 disabled:opacity-50"
          >
            <TutupIcon size={20} />
          </button>
        </div>
      }
      footer={
        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-5 py-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full rounded-lg bg-[var(--cyan)] px-5 py-2 text-sm font-bold text-[var(--navy)] shadow-sm transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 sm:w-auto"
          >
            {submitting ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      }
    >
      <div className="space-y-4 p-5 sm:p-6">
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <AlertIcon size={18} className="mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={mode === "terdaftar"}
            onClick={() => {
              setMode("terdaftar");
              setErrorMsg(null);
            }}
            className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
              mode === "terdaftar"
                ? "border-[var(--navy)] bg-[var(--navy)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            Pelanggan Terdaftar
          </button>
          <button
            type="button"
            aria-pressed={mode === "bebas"}
            onClick={() => {
              setMode("bebas");
              setErrorMsg(null);
            }}
            className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
              mode === "bebas"
                ? "border-[var(--navy)] bg-[var(--navy)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            Nama Bebas
          </button>
        </div>

        {mode === "terdaftar" ? (
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Pilih Pelanggan
            </label>
            {loadingPelanggan ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Memuat daftar pelanggan...
              </p>
            ) : (
              <div className="w-full min-w-0">
                <PilihanCari
                  options={pelangganOptions}
                  value={pelangganId}
                  onChange={setPelangganId}
                  placeholder="Cari nama pelanggan..."
                  emptyText="Pelanggan tidak ditemukan"
                />
              </div>
            )}
          </div>
        ) : (
          <div>
            <label
              htmlFor="isi-nama-bebas"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-300"
            >
              Nama Pelanggan
            </label>
            <input
              id="isi-nama-bebas"
              type="text"
              value={namaBebas}
              onChange={(e) => {
                setNamaBebas(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Mis. Pak Budi / CV Maju Jaya"
              className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
            />
          </div>
        )}

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Perubahan ini akan muncul di Riwayat Penjualan dan SPK terkait.
        </p>
      </div>
    </ModalFormShell>
  );
}
