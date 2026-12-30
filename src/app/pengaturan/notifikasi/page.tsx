"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import {
  clearNotificationLogs,
  getNotificationLogs,
  NOTIFICATION_LOG_UPDATED_EVENT,
  type NotificationLogEntry,
  type NotificationLogType,
} from "@/lib/notification-log";
import { AuditLogIcon } from "@/components/icons/PageIcons";
import { SearchIcon } from "@/components/icons/ContentIcons";
import { PAGE_TITLE_MAP } from "@/components/menuConfig";
import { formatNotifikasiUntukTampil } from "@/lib/pesan-notifikasi";
import { useCachedData } from "@/lib/use-cached-data";

type FilterType = "all" | NotificationLogType;

const NOTIFICATION_PAGE_LIMIT = 100;
const NOTIFICATION_CACHE_KEY = `notifikasi:${NOTIFICATION_PAGE_LIMIT}`;

const FILTER_OPTIONS: Array<{
  id: FilterType;
  label: string;
  dotClass?: string;
}> = [
  { id: "all", label: "Semua" },
  { id: "error", label: "Gagal", dotClass: "bg-rose-500" },
  { id: "warning", label: "Peringatan", dotClass: "bg-amber-400" },
  { id: "success", label: "Berhasil", dotClass: "bg-emerald-500" },
  { id: "info", label: "Info", dotClass: "bg-sky-500" },
];

type ApiNotification = {
  id: string;
  tipe: NotificationLogType;
  pesan: string;
  sumber_path: string | null;
  dibuat_pada: string;
};

function apiToLogEntry(item: ApiNotification): NotificationLogEntry {
  return {
    id: item.id,
    type: item.tipe,
    message: item.pesan,
    pathname: item.sumber_path || "/",
    createdAt: item.dibuat_pada,
  };
}

function getTypeLabel(type: NotificationLogType) {
  if (type === "error") return "Gagal";
  if (type === "success") return "Berhasil";
  if (type === "warning") return "Peringatan";
  return "Info";
}

function getTypeClasses(type: NotificationLogType) {
  if (type === "error") {
    return {
      dot: "bg-rose-500",
      badge: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
    };
  }
  if (type === "success") {
    return {
      dot: "bg-emerald-500",
      badge:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
    };
  }
  if (type === "warning") {
    return {
      dot: "bg-amber-500",
      badge:
        "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    };
  }
  return {
    dot: "bg-sky-500",
    badge: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  };
}

function mergeLogs(
  pusat: NotificationLogEntry[],
  lokal: NotificationLogEntry[],
): NotificationLogEntry[] {
  const byId = new Map<string, NotificationLogEntry>();
  for (const log of [...pusat, ...lokal]) {
    byId.set(log.id, log);
  }

  return [...byId.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function formatWaktu(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Waktu tidak valid";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(date);
}

function getGroupLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Waktu Tidak Valid";

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const startOfEntry = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfEntry.getTime()) / 86_400_000,
  );

  if (diffDays === 0) return "Hari Ini";
  if (diffDays === 1) return "Kemarin";

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function resolvePageTitle(pathname: string) {
  const exact = PAGE_TITLE_MAP[pathname];
  if (exact) return exact;

  const matched = Object.keys(PAGE_TITLE_MAP)
    .filter((path) => pathname === path || pathname.startsWith(path + "/"))
    .sort((a, b) => b.length - a.length)[0];

  return matched
    ? PAGE_TITLE_MAP[matched]
    : pathname || "Halaman tidak diketahui";
}

async function fetchCentralNotificationLogs() {
  const response = await fetch(
    `/api/notifikasi?limit=${NOTIFICATION_PAGE_LIMIT}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const error = new Error("API notifikasi tidak tersedia") as Error & {
      status?: number;
    };
    error.status = response.status;
    throw error;
  }

  const payload = (await response.json()) as { data?: ApiNotification[] };
  return (payload.data || []).map(apiToLogEntry);
}

export default function NotifikasiPage() {
  const [localLogs, setLocalLogs] = useState<NotificationLogEntry[]>([]);
  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [confirmState, setConfirmState] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: "warning" | "danger" | "info";
    onConfirm: () => void;
  }>({
    show: false,
    title: "",
    message: "",
    type: "danger",
    onConfirm: () => {},
  });
  const closeConfirm = () => setConfirmState((s) => ({ ...s, show: false }));

  const {
    data: centralLogsData,
    error: centralLogsError,
    isLoading,
    refresh,
  } = useCachedData<NotificationLogEntry[]>(
    NOTIFICATION_CACHE_KEY,
    fetchCentralNotificationLogs,
    {
      dedupingInterval: 30_000,
      focusThrottleInterval: 60_000,
      keepPreviousData: true,
    },
  );
  const refreshRef = useRef(refresh);

  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  useEffect(() => {
    setLocalLogs(getNotificationLogs());

    const reloadLocal = () => {
      setLocalLogs(getNotificationLogs());
      void refreshRef.current();
    };
    window.addEventListener(NOTIFICATION_LOG_UPDATED_EVENT, reloadLocal);
    window.addEventListener("storage", reloadLocal);
    return () => {
      window.removeEventListener(NOTIFICATION_LOG_UPDATED_EVENT, reloadLocal);
      window.removeEventListener("storage", reloadLocal);
    };
  }, []);

  const logs = useMemo(
    () => mergeLogs(centralLogsData ?? [], localLogs),
    [centralLogsData, localLogs],
  );

  // Hitungan filter mengikuti pencarian terlebih dahulu sebelum filter tipe diterapkan.
  const searchedLogs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return logs;

    return logs.filter((log) => {
      const pageTitle = resolvePageTitle(log.pathname).toLowerCase();
      const { pesan, kode } = formatNotifikasiUntukTampil(
        log.type,
        log.message,
      );
      return (
        pesan.toLowerCase().includes(normalizedQuery) ||
        log.message.toLowerCase().includes(normalizedQuery) ||
        (kode?.toLowerCase().includes(normalizedQuery) ?? false) ||
        log.pathname.toLowerCase().includes(normalizedQuery) ||
        pageTitle.includes(normalizedQuery)
      );
    });
  }, [logs, query]);

  const counts = useMemo<Record<FilterType, number>>(() => {
    const result: Record<FilterType, number> = {
      all: searchedLogs.length,
      error: 0,
      warning: 0,
      success: 0,
      info: 0,
    };
    for (const log of searchedLogs) {
      result[log.type] += 1;
    }
    return result;
  }, [searchedLogs]);

  const filteredLogs = useMemo(() => {
    if (filterType === "all") return searchedLogs;
    return searchedLogs.filter((log) => log.type === filterType);
  }, [filterType, searchedLogs]);

  const groupedLogs = useMemo(() => {
    const groups: Array<{ label: string; items: NotificationLogEntry[] }> = [];
    const byLabel = new Map<string, NotificationLogEntry[]>();

    for (const log of filteredLogs) {
      const label = getGroupLabel(log.createdAt);
      const existing = byLabel.get(label);
      if (existing) {
        existing.push(log);
      } else {
        const list = [log];
        byLabel.set(label, list);
        groups.push({ label, items: list });
      }
    }

    return groups;
  }, [filteredLogs]);

  const handleClear = () => {
    setConfirmState({
      show: true,
      title: "Hapus Log Lokal",
      message:
        "Hapus seluruh riwayat notifikasi lokal pada perangkat ini? Log pusat di server tidak ikut terhapus.",
      type: "danger",
      onConfirm: () => {
        clearNotificationLogs();
        setLocalLogs([]);
        void refresh();
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header merek gemiprint */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
        <div className="min-w-0">
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <AuditLogIcon
              size={32}
              className="shrink-0 text-[var(--cyan)] dark:text-[var(--cyan)]"
            />
            Notifikasi
          </h1>
          <p className="mt-1 text-sm text-blue-50 dark:text-blue-50">
            Riwayat notifikasi aplikasi lengkap dengan waktu dan asal halaman
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dokumentasi?tab=troubleshooting"
            className="rounded-lg bg-white/15 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-white/25 transition-colors"
          >
            Panduan Kode Error
          </Link>
          <button
            type="button"
            onClick={() => void refresh()}
            className="rounded-lg bg-white/15 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-white/25 transition-colors"
          >
            Muat Ulang
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={localLogs.length === 0}
            className="rounded-lg bg-[var(--cyan)] px-4 py-2.5 text-sm font-semibold text-[var(--navy)] shadow-sm hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Hapus Log Lokal
          </button>
        </div>
      </div>

      {/* Status sumber data & peringatan offline */}
      {centralLogsError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <span>
            API notifikasi pusat sedang tidak tersedia. Sementara menampilkan
            riwayat lokal pada perangkat ini.
          </span>
          <button
            type="button"
            onClick={() => void refresh()}
            className="rounded-lg border border-amber-400 bg-white px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-amber-900/50"
          >
            Coba Lagi
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
          {isLoading
            ? "Memuat hingga 100 notifikasi pusat terakhir..."
            : "Otomatis merekam toast notifikasi secara langsung (maksimal 100 entri pusat terakhir digabung dengan maks. 300 log lokal perangkat ini)."}
        </div>
      )}

      {/* Filter tipe berjumlah & pencarian */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div
          role="group"
          aria-label="Filter tipe notifikasi"
          className="flex flex-wrap gap-2"
        >
          {FILTER_OPTIONS.map((option) => {
            const dipilih = filterType === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={dipilih}
                onClick={() => setFilterType(option.id)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  dipilih
                    ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                    : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {option.dotClass && (
                  <span
                    aria-hidden
                    className={`h-2 w-2 rounded-full ${option.dotClass}`}
                  />
                )}
                {option.label}{" "}
                <span className="font-semibold tabular-nums">
                  {counts[option.id]}
                </span>
              </button>
            );
          })}
        </div>

        <label className="relative w-full sm:w-72">
          <SearchIcon
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
          />
          <input
            type="search"
            aria-label="Cari pesan, kode galat, halaman, atau path notifikasi"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari pesan, kode ERR, atau halaman..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30"
          />
        </label>
      </div>

      {/* Daftar Notifikasi dikelompokkan berdasarkan hari */}
      {filteredLogs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[var(--blue)] dark:bg-slate-800 dark:text-[var(--cyan)]">
            <AuditLogIcon size={24} />
          </div>
          <h2 className="text-lg font-bold text-[var(--navy)] dark:text-slate-100">
            {isLoading
              ? "Memuat notifikasi..."
              : logs.length > 0
                ? "Tidak ada notifikasi yang sesuai"
                : "Belum ada notifikasi"}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {logs.length > 0
              ? "Coba ubah kata kunci pencarian atau pilih filter tipe lainnya."
              : "Notifikasi yang muncul saat kamu menggunakan aplikasi akan tercatat otomatis di sini."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedLogs.map((group) => (
            <section
              key={group.label}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between bg-[var(--navy)] px-4 py-2.5 text-sm font-semibold text-white">
                <span>{group.label}</span>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs tabular-nums">
                  {group.items.length}
                </span>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-700">
                {group.items.map((log) => {
                  const typeClasses = getTypeClasses(log.type);
                  const pageTitle = resolvePageTitle(log.pathname);
                  const { pesan: pesanBersih, kode } =
                    formatNotifikasiUntukTampil(log.type, log.message);

                  return (
                    <article
                      key={log.id}
                      className="p-4 transition-colors hover:bg-blue-50/50 dark:hover:bg-blue-950/30"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 flex-1 gap-3">
                          <span
                            className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${typeClasses.dot}`}
                            aria-hidden
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-md px-2 py-0.5 text-xs font-semibold ${typeClasses.badge}`}
                              >
                                {getTypeLabel(log.type)}
                              </span>
                              {kode && (
                                <Link
                                  href={`/dokumentasi?tab=troubleshooting&cari=${encodeURIComponent(kode)}`}
                                  title={`Lihat solusi untuk ${kode}`}
                                  className="rounded-md bg-rose-600 px-2 py-0.5 font-mono text-xs font-bold text-white transition-colors hover:bg-rose-700 dark:bg-rose-500 dark:text-white dark:hover:bg-rose-600"
                                >
                                  {kode}
                                </Link>
                              )}
                              <span className="text-sm font-bold text-[var(--navy)] dark:text-slate-100">
                                {pageTitle}
                              </span>
                              <span className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                                {log.pathname}
                              </span>
                            </div>
                            <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800 dark:text-slate-100">
                              {pesanBersih}
                            </p>
                          </div>
                        </div>
                        <time className="shrink-0 text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400 sm:text-right">
                          {formatWaktu(log.createdAt)}
                        </time>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <DialogKonfirmasi
        show={confirmState.show}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Ya, Hapus Log Lokal"
        cancelText="Batal"
        onConfirm={() => {
          confirmState.onConfirm();
          closeConfirm();
        }}
        onCancel={closeConfirm}
        type={confirmState.type}
      />
    </div>
  );
}
