"use client";

import { useState, useEffect } from "react";
import ToastNotifikasi, {
  NotificationToastProps,
} from "@/components/ToastNotifikasi";
import { SettingsIcon } from "@/components/icons/PageIcons";
import { getSyncStatusAction as getSyncStatus } from "./actions";
import {
  getAutoSyncIntervalMinutes,
  getClientSyncStatus,
  runPullOnlyCycle,
  runSyncCycle,
  setAutoSyncIntervalMinutes,
} from "@/lib/sync-client";
import { isTauriApp } from "@/lib/client-utils";
import { useTheme } from "@/components/ThemeProvider";
import type { Theme } from "@/lib/theme";

interface SystemPrinter {
  name: string;
  driver?: string | null;
  port?: string | null;
  status?: string | null;
  is_default: boolean;
}

interface PrinterPreferences {
  receiptPrinter: string;
  documentPrinter: string;
  receiptCopies: number;
  documentCopies: number;
  openPreview: boolean;
}

interface SyncStatusView {
  cloudBackup?: string;
  pendingChanges?: number;
  lastSyncAt?: string | null;
}

const PRINTER_PREFS_KEY = "settings.printer.preferences";

const defaultPrinterPreferences: PrinterPreferences = {
  receiptPrinter: "",
  documentPrinter: "",
  receiptCopies: 1,
  documentCopies: 1,
  openPreview: true,
};

function SystemTab() {
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);

  // Deteksi Tauri — sinkronisasi dan printer lokal hanya tersedia di aplikasi desktop.
  const [isTauri, setIsTauri] = useState(false);
  useEffect(() => {
    setIsTauri(isTauriApp());
  }, []);

  const [syncStatus, setSyncStatus] = useState<SyncStatusView | null>(null);
  const [syncLoading, setSyncLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [pullingOnly, setPullingOnly] = useState(false);
  const [updatingSyncInterval, setUpdatingSyncInterval] = useState(false);
  const [syncIntervalValue, setSyncIntervalValue] = useState<number>(20);
  const [syncIntervalUnit, setSyncIntervalUnit] = useState<string>("Menit");
  const [printers, setPrinters] = useState<SystemPrinter[]>([]);
  const [printerLoading, setPrinterLoading] = useState(false);
  const [printerPrefs, setPrinterPrefs] = useState<PrinterPreferences>(
    defaultPrinterPreferences,
  );

  const loadSyncStatus = async () => {
    try {
      const serverStatus = await getSyncStatus();
      const lastSyncAt =
        typeof window !== "undefined"
          ? localStorage.getItem("sync.last.success.at")
          : null;
      const clientStatus = getClientSyncStatus(lastSyncAt);
      setSyncStatus({
        ...serverStatus,
        cloudBackup: clientStatus.cloudBackup,
        pendingChanges:
          clientStatus.pendingChanges || serverStatus.pendingChanges,
        lastSyncAt: lastSyncAt || serverStatus.lastSyncAt,
      });
      const minutes = getAutoSyncIntervalMinutes();
      if (minutes >= 60) {
        setSyncIntervalValue(Math.max(1, Math.floor(minutes / 60)));
        setSyncIntervalUnit("Jam");
      } else {
        setSyncIntervalValue(minutes);
        setSyncIntervalUnit("Menit");
      }
    } catch (error) {
      console.error("Gagal memuat status sinkron:", error);
    } finally {
      setSyncLoading(false);
    }
  };

  const loadPrinters = async () => {
    if (!isTauriApp()) return;
    setPrinterLoading(true);
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const result = await invoke<SystemPrinter[]>("list_system_printers");
      setPrinters(result);
      setPrinterPrefs((current) => {
        const defaultPrinter = result.find(
          (printer) => printer.is_default,
        )?.name;
        return {
          ...current,
          receiptPrinter: current.receiptPrinter || defaultPrinter || "",
          documentPrinter: current.documentPrinter || defaultPrinter || "",
        };
      });
    } catch (error) {
      console.error("Gagal memuat daftar printer:", error);
      setNotice({
        type: "error",
        message: "Gagal memuat daftar printer dari sistem",
      });
      setTimeout(() => setNotice(null), 3000);
    } finally {
      setPrinterLoading(false);
    }
  };

  const savePrinterPrefs = () => {
    if (typeof window === "undefined") return;
    localStorage.setItem(PRINTER_PREFS_KEY, JSON.stringify(printerPrefs));
    setNotice({
      type: "success",
      message: "Pengaturan printer berhasil disimpan",
    });
    setTimeout(() => setNotice(null), 3000);
  };

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      const result = await runSyncCycle();

      if (result.success) {
        setNotice({
          type: "success",
          message: `Sinkron berhasil! Kirim ${result.synced}, tarik ${result.pulled}`,
        });
        await loadSyncStatus();
      } else {
        setNotice({
          type: "error",
          message: result.message || "Sinkron gagal",
        });
      }
    } catch {
      setNotice({
        type: "error",
        message: "Terjadi kesalahan saat sinkron",
      });
    } finally {
      setSyncing(false);
      setTimeout(() => setNotice(null), 3000);
    }
  };

  const handleUpdateSyncInterval = async () => {
    const intervalMinutes =
      syncIntervalValue * (syncIntervalUnit === "Jam" ? 60 : 1);

    if (intervalMinutes < 5) {
      setNotice({
        type: "error",
        message: "Minimal 5 menit",
      });
      setTimeout(() => setNotice(null), 3000);
      return;
    }

    if (intervalMinutes > 1440) {
      setNotice({
        type: "error",
        message: "Maksimal 24 jam (1440 menit)",
      });
      setTimeout(() => setNotice(null), 3000);
      return;
    }

    setUpdatingSyncInterval(true);
    try {
      const normalized = setAutoSyncIntervalMinutes(intervalMinutes);
      setNotice({
        type: "success",
        message: `Interval sinkron diubah menjadi ${normalized} menit`,
      });
      await loadSyncStatus();
    } catch {
      setNotice({
        type: "error",
        message: "Terjadi kesalahan saat mengubah interval sinkron",
      });
    } finally {
      setUpdatingSyncInterval(false);
      setTimeout(() => setNotice(null), 3000);
    }
  };

  const handlePullCloudOnly = async () => {
    setPullingOnly(true);
    try {
      const result = await runPullOnlyCycle();
      if (result.success) {
        setNotice({
          type: "success",
          message:
            result.pulled > 0
              ? `Tarik data cloud berhasil (${result.pulled} data diperbarui)`
              : "Tarik data cloud selesai (tidak ada perubahan baru)",
        });
      } else {
        setNotice({
          type: "error",
          message: result.message || "Gagal menarik data cloud",
        });
      }
      await loadSyncStatus();
    } catch {
      setNotice({
        type: "error",
        message: "Terjadi kesalahan saat menarik data cloud",
      });
    } finally {
      setPullingOnly(false);
      setTimeout(() => setNotice(null), 3000);
    }
  };

  useEffect(() => {
    if (!isTauriApp()) {
      setSyncLoading(false);
      return;
    }
    loadSyncStatus();
    const interval = setInterval(() => {
      loadSyncStatus();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isTauriApp() || typeof window === "undefined") return;
    try {
      const stored = localStorage.getItem(PRINTER_PREFS_KEY);
      if (stored) {
        setPrinterPrefs({
          ...defaultPrinterPreferences,
          ...JSON.parse(stored),
        });
      }
    } catch {
      localStorage.removeItem(PRINTER_PREFS_KEY);
    }
    loadPrinters();
  }, []);

  return (
    <div className="space-y-6">
      {notice && (
        <ToastNotifikasi type={notice.type} message={notice.message} />
      )}

      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-3 text-white shrink-0">
          <SettingsIcon size={26} className="text-[var(--cyan)]" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-[var(--navy)] dark:text-slate-100">
            Pengaturan Sistem
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Atur tampilan aplikasi gemiprint serta sinkronisasi dan printer
            perangkat
          </p>
        </div>
      </div>

      {/* Tampilan: Terang / Gelap / Ikuti Sistem */}
      <ThemePanel />

      {/* Pencadangan Otomatis — hanya untuk aplikasi desktop Tauri */}
      {isTauri && (
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/60 space-y-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[var(--navy)] p-3 text-[var(--cyan)] shrink-0">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold text-[var(--navy)] dark:text-slate-100">
                  Pencadangan Otomatis Basis Data
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      syncStatus?.cloudBackup === "connected"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"
                        : syncStatus?.cloudBackup === "syncing"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200"
                          : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`h-2 w-2 rounded-full ${
                        syncStatus?.cloudBackup === "connected"
                          ? "bg-emerald-500"
                          : syncStatus?.cloudBackup === "syncing"
                            ? "bg-amber-500 animate-pulse"
                            : "bg-slate-400"
                      }`}
                    />
                    {syncLoading
                      ? "Memuat"
                      : syncStatus?.cloudBackup === "connected"
                        ? "Terhubung"
                        : syncStatus?.cloudBackup === "syncing"
                          ? "Menyinkronkan"
                          : "Tidak terhubung"}
                  </span>
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {syncStatus?.lastSyncAt
                    ? `Terakhir sinkron: ${new Date(
                        syncStatus.lastSyncAt,
                      ).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}`
                    : "Belum pernah sinkron"}
                </p>
                {(syncStatus?.pendingChanges ?? 0) > 0 && (
                  <p className="mt-1 text-sm font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                    {syncStatus?.pendingChanges} perubahan tertunda
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                aria-label="Nilai interval sinkron"
                min="5"
                max="1440"
                value={syncIntervalValue}
                onChange={(e) =>
                  setSyncIntervalValue(parseInt(e.target.value, 10) || 5)
                }
                className="w-20 rounded-lg border border-slate-300 bg-white px-3 py-2 text-center font-semibold text-slate-900 tabular-nums focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
                disabled={updatingSyncInterval}
              />
              <select
                aria-label="Satuan interval sinkron"
                value={syncIntervalUnit}
                onChange={(e) => setSyncIntervalUnit(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
                disabled={updatingSyncInterval}
              >
                <option value="Menit">Menit</option>
                <option value="Jam">Jam</option>
              </select>
              <button
                type="button"
                onClick={handleUpdateSyncInterval}
                disabled={updatingSyncInterval}
                className="rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
              >
                {updatingSyncInterval ? "Menyimpan..." : "Terapkan Interval"}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Minimal 5 menit, rekomendasi 15–20 menit. Sinkron otomatis
              berjalan di latar belakang pada aplikasi desktop.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleManualSync}
                disabled={syncing || pullingOnly}
                className="rounded-lg bg-[var(--navy)] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                {syncing ? "Menyinkronkan..." : "Sinkronkan Sekarang"}
              </button>
              <button
                type="button"
                onClick={handlePullCloudOnly}
                disabled={pullingOnly || syncing}
                className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[var(--navy)] hover:bg-blue-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {pullingOnly ? "Menarik..." : "Tarik Data Cloud"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Pengaturan Printer — khusus aplikasi desktop Tauri */}
      {isTauri && (
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/60 space-y-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-[var(--navy)] p-3 text-[var(--cyan)] shrink-0">
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-bold text-[var(--navy)] dark:text-slate-100">
                Pengaturan Printer Desktop
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Pilih printer utama untuk struk thermal dan dokumen cetak pada
                perangkat ini
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Printer Struk Thermal
              </span>
              <select
                value={printerPrefs.receiptPrinter}
                onChange={(event) =>
                  setPrinterPrefs((prev) => ({
                    ...prev,
                    receiptPrinter: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
                disabled={printerLoading}
              >
                <option value="">Gunakan printer bawaan sistem</option>
                {printers.map((printer) => (
                  <option key={printer.name} value={printer.name}>
                    {printer.name}
                    {printer.is_default ? " (bawaan)" : ""}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Printer Dokumen
              </span>
              <select
                value={printerPrefs.documentPrinter}
                onChange={(event) =>
                  setPrinterPrefs((prev) => ({
                    ...prev,
                    documentPrinter: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
                disabled={printerLoading}
              >
                <option value="">Gunakan printer bawaan sistem</option>
                {printers.map((printer) => (
                  <option key={printer.name} value={printer.name}>
                    {printer.name}
                    {printer.is_default ? " (bawaan)" : ""}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            <div className="bg-slate-100 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Printer terdeteksi
            </div>
            {printerLoading ? (
              <div className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                Memuat daftar printer...
              </div>
            ) : printers.length === 0 ? (
              <div className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                Tidak ada printer yang terdeteksi dari sistem operasi.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-700">
                {printers.map((printer) => (
                  <div
                    key={printer.name}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div>
                      <p className="font-semibold text-[var(--navy)] dark:text-slate-100">
                        {printer.name}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {[printer.driver, printer.port, printer.status]
                          .filter(Boolean)
                          .join(" · ") || "Detail printer tidak tersedia"}
                      </p>
                    </div>
                    {printer.is_default && (
                      <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-900/50 dark:text-blue-200">
                        Bawaan
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Preferensi ini disimpan lokal di aplikasi desktop perangkat ini.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadPrinters}
                disabled={printerLoading}
                className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[var(--navy)] hover:bg-blue-50 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {printerLoading ? "Memuat..." : "Muat Ulang"}
              </button>
              <button
                type="button"
                onClick={savePrinterPrefs}
                className="rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
              >
                Simpan Printer
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Informasi mode web */}
      {!isTauri && (
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/60">
          <h3 className="text-base font-bold text-[var(--navy)] dark:text-slate-100">
            Koneksi Data &amp; Pencetakan Web
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Pada peramban web, seluruh perubahan data tersimpan langsung ke
            server utama secara otomatis. Pencetakan faktur, surat jalan, dan
            struk memakai dialog cetak bawaan peramban.
          </p>
        </section>
      )}
    </div>
  );
}

/**
 * Panel pemilihan tema Terang / Gelap / Ikuti Sistem.
 * Perubahan langsung diterapkan ke peramban ini tanpa perlu tombol simpan terpisah.
 */
function ThemePanel() {
  const { theme, effective, setTheme } = useTheme();

  const options: Array<{
    value: Theme;
    label: string;
    description: string;
    icon: React.ReactNode;
  }> = [
    {
      value: "light",
      label: "Terang",
      description: "Latar terang dengan kontras tinggi untuk ruang terang.",
      icon: (
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      ),
    },
    {
      value: "dark",
      label: "Gelap",
      description: "Latar gelap nyaman untuk penggunaan jangka panjang.",
      icon: (
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
          />
        </svg>
      ),
    },
    {
      value: "system",
      label: "Ikuti Sistem",
      description: "Menyesuaikan tema perangkat kamu secara otomatis.",
      icon: (
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
    },
  ];

  const effectiveLabel = effective === "dark" ? "Mode Gelap" : "Mode Terang";
  const effectiveSuffix = theme === "system" ? " (mengikuti sistem)" : "";

  return (
    <section className="rounded-xl border border-blue-100 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-800/60">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[var(--navy)] dark:text-slate-100">
            Tampilan Aplikasi
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Saat ini aktif:{" "}
            <span className="font-semibold text-[var(--blue)] dark:text-[var(--cyan)]">
              {effectiveLabel}
              {effectiveSuffix}
            </span>
          </p>
        </div>
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-[var(--navy)] dark:bg-blue-950 dark:text-[var(--cyan)]">
          Langsung diterapkan
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Pilihan tema tampilan"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {options.map((opt) => {
          const selected = theme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setTheme(opt.value)}
              className={`flex items-start gap-3 rounded-xl border-2 p-4 text-left transition-all ${
                selected
                  ? "border-[var(--blue)] bg-white shadow-sm ring-2 ring-[var(--blue)]/25 dark:border-[var(--cyan)] dark:bg-slate-900 dark:ring-[var(--cyan)]/25"
                  : "border-slate-200 bg-white hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:border-slate-500"
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  selected
                    ? "bg-[var(--blue)] text-white dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {opt.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--navy)] dark:text-slate-100">
                    {opt.label}
                  </span>
                  {selected && (
                    <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[11px] font-semibold text-[var(--blue)] dark:bg-cyan-950 dark:text-[var(--cyan)]">
                      Aktif
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                  {opt.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-slate-600 dark:text-slate-400">
        Mode gelap otomatis dinonaktifkan saat mencetak sehingga faktur, surat
        jalan, dan laporan tetap menggunakan latar putih.
      </p>
    </section>
  );
}

export { SystemTab };
export default SystemTab;
