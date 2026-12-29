"use client";

/**
 * Tab "PPN / Pajak" di halaman Pengaturan Umum.
 *
 * Mengelola:
 * 1. Status PKP usaha (NPWP, alamat NPWP, tarif & metode PPN bawaan).
 * 2. Pool NSFP (Nomor Seri Faktur Pajak) dari Coretax DJP.
 */

import { useState } from "react";
import ModalFormShell from "@/components/ModalFormShell";
import {
  getShopSettingsAction,
  updateShopSettingsAction,
  importNsfpRangeAction,
  listNsfpPoolAction,
  cancelNsfpAction,
} from "@/app/pengaturan/actions";
import { formatNsfpString, formatNpwp, isValidNpwp } from "@/lib/ppn-helpers";
import { useCachedData } from "@/lib/use-cached-data";

interface ShopSettings {
  id: string;
  nama_toko: string;
  alamat?: string | null;
  telepon?: string | null;
  email?: string | null;
  npwp?: string | null;
  alamat_npwp?: string | null;
  status_pkp: number;
  ppn_persen_default: number;
  ppn_metode_default: "EKSKLUSIF" | "INKLUSIF";
  ppn_default_aktif: number;
  nsfp_kode_transaksi_default: string;
  nsfp_tahun_aktif?: string | null;
  nsfp_seri_terakhir?: string | null;
}

interface NsfpRow {
  id: string;
  tahun: string;
  kode_transaksi: string;
  nomor_seri: string;
  status: "TERSEDIA" | "TERPAKAI" | "BATAL";
  penjualan_id?: string | null;
  catatan?: string | null;
}

export default function PpnTab() {
  const {
    data: settings,
    isLoading: settingsLoading,
    mutate: mutateSettings,
  } = useCachedData<ShopSettings>(
    "settings:shop",
    () => getShopSettingsAction() as Promise<ShopSettings>,
  );

  const {
    data: pool = [],
    isLoading: poolLoading,
    mutate: mutatePool,
  } = useCachedData<NsfpRow[]>(
    "settings:nsfp-pool",
    () => listNsfpPoolAction({ limit: 1000 }) as Promise<NsfpRow[]>,
  );

  const loading = settingsLoading || poolLoading;

  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState<{
    kind: "success" | "error";
    msg: string;
  } | null>(null);

  // Form impor NSFP
  const [importTahun, setImportTahun] = useState(
    String(new Date().getFullYear()).slice(-2),
  );
  const [importKode, setImportKode] = useState("01");
  const [importAwal, setImportAwal] = useState("");
  const [importAkhir, setImportAkhir] = useState("");

  // Modal pembatalan NSFP (pengganti window.prompt)
  const [cancelTarget, setCancelTarget] = useState<NsfpRow | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const showMsg = (kind: "success" | "error", msg: string) => {
    setNotice({ kind, msg });
    setTimeout(() => setNotice(null), 4500);
  };

  const saveSettings = async (patch: Partial<ShopSettings>) => {
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await updateShopSettingsAction(patch);
      await mutateSettings(updated as ShopSettings, { revalidate: false });
      showMsg("success", "Pengaturan PPN disimpan");
    } catch (e: unknown) {
      const pesan = e instanceof Error ? e.message : "Gagal menyimpan pengaturan";
      showMsg("error", pesan);
    } finally {
      setSaving(false);
    }
  };

  const handleImportNsfp = async (e: React.FormEvent) => {
    e.preventDefault();
    const awal = parseInt(importAwal, 10);
    const akhir = parseInt(importAkhir, 10);
    if (
      !Number.isInteger(awal) ||
      !Number.isInteger(akhir) ||
      awal <= 0 ||
      akhir < awal
    ) {
      showMsg("error", "Rentang nomor NSFP tidak valid");
      return;
    }
    setImporting(true);
    try {
      const r = await importNsfpRangeAction({
        tahun: importTahun,
        kode_transaksi: importKode,
        nomor_awal: awal,
        nomor_akhir: akhir,
      });
      showMsg(
        "success",
        `Impor NSFP selesai: ${r.inserted} ditambah, ${r.skipped} sudah ada`,
      );
      setImportAwal("");
      setImportAkhir("");
      await mutatePool();
    } catch (e: unknown) {
      const pesan = e instanceof Error ? e.message : "Gagal mengimpor NSFP";
      showMsg("error", pesan);
    } finally {
      setImporting(false);
    }
  };

  const openCancelDialog = (row: NsfpRow) => {
    setCancelTarget(row);
    setCancelReason("");
    setCancelError(null);
  };

  const closeCancelDialog = () => {
    if (cancelling) return;
    setCancelTarget(null);
    setCancelReason("");
    setCancelError(null);
  };

  const submitCancelNsfp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    if (!cancelReason.trim()) {
      setCancelError("Alasan pembatalan wajib diisi");
      return;
    }
    setCancelling(true);
    setCancelError(null);
    try {
      await cancelNsfpAction(cancelTarget.id, cancelReason.trim());
      showMsg("success", "NSFP ditandai BATAL");
      setCancelTarget(null);
      setCancelReason("");
      await mutatePool();
    } catch (e: unknown) {
      const pesan = e instanceof Error ? e.message : "Gagal membatalkan NSFP";
      setCancelError(pesan);
    } finally {
      setCancelling(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
        Memuat pengaturan PPN...
      </div>
    );
  }

  const tersedia = pool.filter((p) => p.status === "TERSEDIA").length;
  const terpakai = pool.filter((p) => p.status === "TERPAKAI").length;
  const batal = pool.filter((p) => p.status === "BATAL").length;

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30 dark:disabled:bg-slate-800 dark:disabled:text-slate-400";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-3 text-white shrink-0">
          <svg
            className="h-6 w-6 text-[var(--cyan)]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)] dark:text-slate-100">
            PPN / Pajak
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Pengaturan PKP, NPWP usaha, dan pool Nomor Seri Faktur Pajak (NSFP)
            dari Coretax DJP
          </p>
        </div>
      </div>

      {notice && (
        <div
          role={notice.kind === "error" ? "alert" : "status"}
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            notice.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          }`}
        >
          {notice.msg}
        </div>
      )}

      {/* Status PKP usaha */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-800/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--navy)] dark:text-slate-100">
            Status PKP Usaha
          </h3>
          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-[var(--navy)] dark:bg-blue-950 dark:text-[var(--cyan)]">
            Tersimpan otomatis saat diubah
          </span>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Aktifkan bila usaha sudah terdaftar sebagai Pengusaha Kena Pajak
          (PKP). Bila nonaktif, opsi PPN di POS dan Pembelian disembunyikan.
        </p>

        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
          <input
            type="checkbox"
            checked={settings.status_pkp === 1}
            onChange={(e) =>
              saveSettings({ status_pkp: e.target.checked ? 1 : 0 })
            }
            className="h-5 w-5 rounded border-slate-300 text-[var(--blue)] focus:ring-[var(--blue)]"
            disabled={saving}
          />
          <span className="text-sm font-semibold text-[var(--navy)] dark:text-slate-100">
            Usaha terdaftar sebagai PKP (memungut PPN)
          </span>
        </label>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="ppn-npwp"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              NPWP Usaha
            </label>
            <input
              id="ppn-npwp"
              type="text"
              defaultValue={settings.npwp || ""}
              onBlur={(e) => {
                const v = e.target.value.trim();
                if (v && !isValidNpwp(v)) {
                  showMsg(
                    "error",
                    "Format NPWP tidak valid (harus 15 atau 16 digit)",
                  );
                  return;
                }
                if (v !== (settings.npwp || "")) {
                  void saveSettings({ npwp: v || null });
                }
              }}
              placeholder="01.234.567.8-901.234"
              className={inputClass}
              disabled={!settings.status_pkp}
            />
            {settings.npwp && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Tampilan: {formatNpwp(settings.npwp)}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="ppn-alamat-npwp"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Alamat sesuai NPWP
            </label>
            <input
              id="ppn-alamat-npwp"
              type="text"
              defaultValue={settings.alamat_npwp || ""}
              onBlur={(e) => {
                if (e.target.value !== (settings.alamat_npwp || "")) {
                  void saveSettings({ alamat_npwp: e.target.value || null });
                }
              }}
              placeholder="Alamat resmi yang muncul di faktur pajak"
              className={inputClass}
              disabled={!settings.status_pkp}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="ppn-tarif"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Tarif bawaan PPN (%)
            </label>
            <input
              id="ppn-tarif"
              type="number"
              step="0.01"
              defaultValue={settings.ppn_persen_default}
              onBlur={(e) => {
                const v = parseFloat(e.target.value);
                if (Number.isFinite(v) && v !== settings.ppn_persen_default) {
                  void saveSettings({ ppn_persen_default: v });
                }
              }}
              className={`${inputClass} tabular-nums`}
              disabled={!settings.status_pkp}
            />
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Saat ini 11% (UU HPP), menyesuaikan ketentuan DJP.
            </p>
          </div>
          <div>
            <label
              htmlFor="ppn-metode"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Metode bawaan
            </label>
            <select
              id="ppn-metode"
              value={settings.ppn_metode_default}
              onChange={(e) =>
                void saveSettings({
                  ppn_metode_default: e.target.value as
                    | "EKSKLUSIF"
                    | "INKLUSIF",
                })
              }
              className={inputClass}
              disabled={!settings.status_pkp}
            >
              <option value="EKSKLUSIF">EKSKLUSIF (harga + PPN)</option>
              <option value="INKLUSIF">INKLUSIF (harga sudah PPN)</option>
            </select>
          </div>
          <div>
            <span className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Aktifkan PPN otomatis
            </span>
            <label className="mt-2 flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={settings.ppn_default_aktif === 1}
                onChange={(e) =>
                  void saveSettings({
                    ppn_default_aktif: e.target.checked ? 1 : 0,
                  })
                }
                className="mt-0.5 h-5 w-5 rounded border-slate-300 text-[var(--blue)] focus:ring-[var(--blue)]"
                disabled={!settings.status_pkp || saving}
              />
              <span className="text-sm text-slate-600 dark:text-slate-300">
                Aktifkan &ldquo;kena PPN&rdquo; otomatis pada transaksi baru
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* Pool NSFP */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-800/60">
        <div>
          <h3 className="text-base font-bold text-[var(--navy)] dark:text-slate-100">
            Nomor Seri Faktur Pajak (NSFP)
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Impor rentang NSFP dari Coretax DJP. Aplikasi memakai nomor secara
            berurutan dari nomor terkecil. Nomor yang sudah TERPAKAI tidak dapat
            dipakai ulang.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
            <div className="text-2xl font-bold tabular-nums">{tersedia}</div>
            <div className="text-xs font-semibold">Tersedia</div>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-center text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-200">
            <div className="text-2xl font-bold tabular-nums">{terpakai}</div>
            <div className="text-xs font-semibold">Terpakai</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-100 p-3 text-center text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <div className="text-2xl font-bold tabular-nums">{batal}</div>
            <div className="text-xs font-semibold">Batal</div>
          </div>
        </div>

        <form
          onSubmit={handleImportNsfp}
          className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div>
            <label
              htmlFor="nsfp-tahun"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Tahun (2 digit)
            </label>
            <input
              id="nsfp-tahun"
              type="text"
              maxLength={2}
              value={importTahun}
              onChange={(e) => setImportTahun(e.target.value)}
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label
              htmlFor="nsfp-kode"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Kode transaksi
            </label>
            <select
              id="nsfp-kode"
              value={importKode}
              onChange={(e) => setImportKode(e.target.value)}
              className={inputClass}
            >
              <option value="01">01 - Penjualan umum</option>
              <option value="02">02 - Pemungut PPN bendaharawan</option>
              <option value="03">03 - Pemungut PPN selain bendahara</option>
              <option value="04">04 - DPP nilai lain</option>
              <option value="05">05 - Cadangan</option>
              <option value="06">06 - Tarif khusus</option>
              <option value="07">07 - Tidak dipungut</option>
              <option value="08">08 - Dibebaskan</option>
              <option value="09">09 - Aktiva pasal 16D</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="nsfp-awal"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Nomor awal
            </label>
            <input
              id="nsfp-awal"
              type="number"
              value={importAwal}
              onChange={(e) => setImportAwal(e.target.value)}
              placeholder="1"
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label
              htmlFor="nsfp-akhir"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Nomor akhir
            </label>
            <input
              id="nsfp-akhir"
              type="number"
              value={importAkhir}
              onChange={(e) => setImportAkhir(e.target.value)}
              placeholder="100"
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <button
            type="submit"
            disabled={importing}
            className="rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
          >
            {importing ? "Mengimpor..." : "Impor Rentang"}
          </button>
        </form>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <table className="w-full text-left text-sm max-lg:block">
            <thead className="bg-[var(--navy)] text-xs font-semibold uppercase tracking-wide text-white max-lg:hidden">
              <tr>
                <th className="px-4 py-3">NSFP</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Penjualan</th>
                <th className="px-4 py-3">Catatan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700 max-lg:block">
              {pool.length === 0 ? (
                <tr className="max-lg:block">
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-slate-500 dark:text-slate-400 max-lg:block"
                  >
                    Belum ada NSFP. Impor rentang dari Coretax terlebih dahulu.
                  </td>
                </tr>
              ) : (
                pool.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-blue-50/50 dark:hover:bg-blue-950/30 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:gap-2 max-lg:p-4 max-lg:[&>td]:p-0"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-[var(--navy)] dark:text-slate-100">
                      {formatNsfpString(
                        row.kode_transaksi,
                        row.tahun,
                        row.nomor_seri,
                      )}
                    </td>
                    <td className="px-4 py-3 max-lg:justify-self-end">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
                          row.status === "TERSEDIA"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"
                            : row.status === "TERPAKAI"
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200"
                              : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-lg:col-span-2">
                      <span className="mr-1.5 text-xs text-slate-500 dark:text-slate-400 lg:hidden">
                        Penjualan:
                      </span>
                      {row.penjualan_id || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-lg:col-span-2">
                      {row.catatan || "—"}
                    </td>
                    <td className="px-4 py-3 text-right max-lg:col-span-2 max-lg:text-left">
                      {row.status === "TERSEDIA" && (
                        <button
                          type="button"
                          onClick={() => openCancelDialog(row)}
                          className="rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950/50"
                        >
                          Batalkan NSFP
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Alasan Pembatalan NSFP */}
      <ModalFormShell
        open={Boolean(cancelTarget)}
        onClose={closeCancelDialog}
        allowDismiss={!cancelling}
        maxWidthClass="max-w-md"
        header={
          <div className="flex items-center justify-between bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-5 py-4 text-white shrink-0">
            <h3 className="text-lg font-bold">Batalkan Nomor NSFP</h3>
            <button
              type="button"
              onClick={closeCancelDialog}
              disabled={cancelling}
              aria-label="Tutup"
              className="rounded-lg p-1.5 hover:bg-white/20 disabled:opacity-50"
            >
              <svg
                className="h-5 w-5"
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
        }
        footer={
          <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-slate-700 dark:bg-slate-800 shrink-0">
            <button
              type="button"
              onClick={closeCancelDialog}
              disabled={cancelling}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              form="cancel-nsfp-form"
              disabled={cancelling}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {cancelling ? "Memproses..." : "Tandai Batal"}
            </button>
          </div>
        }
      >
        <form
          id="cancel-nsfp-form"
          onSubmit={submitCancelNsfp}
          className="space-y-4 p-5"
        >
          {cancelTarget && (
            <p className="text-sm text-slate-700 dark:text-slate-200">
              NSFP{" "}
              <span className="font-mono font-bold">
                {formatNsfpString(
                  cancelTarget.kode_transaksi,
                  cancelTarget.tahun,
                  cancelTarget.nomor_seri,
                )}
              </span>{" "}
              akan ditandai BATAL secara permanen dan tidak dapat dipakai ulang.
            </p>
          )}
          {cancelError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
            >
              {cancelError}
            </div>
          )}
          <div>
            <label
              htmlFor="nsfp-alasan-batal"
              className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Alasan pembatalan <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="nsfp-alasan-batal"
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Contoh: Nomor salah cetak / dibatalkan di Coretax"
              className={inputClass}
              required
            />
          </div>
        </form>
      </ModalFormShell>
    </div>
  );
}
