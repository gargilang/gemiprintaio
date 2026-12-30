"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SettingsIcon } from "@/components/icons/PageIcons";
import { fetchSessionUser, getCachedSessionUser } from "@/lib/client-session";
import PpnTab from "./PpnTab";
import PeriodCloseTab from "./PeriodCloseTab";
import { CompanyTab } from "./PengaturanTokoTab";
import { SetupTab } from "./PengaturanSetupTab";
import { SystemTab } from "./PengaturanSistemTab";

type TabType = "company" | "setup" | "system" | "ppn" | "period";

const TABS: Array<{ id: TabType; label: string; ringkasan: string }> = [
  {
    id: "system",
    label: "Sistem",
    ringkasan: "Tema tampilan dan preferensi perangkat",
  },
  {
    id: "company",
    label: "Data Usaha",
    ringkasan: "Identitas usaha, rekening, dan catatan dokumen",
  },
  {
    id: "setup",
    label: "Master Data",
    ringkasan: "Nomor urut, harga, ukuran rol, kategori, dan finishing",
  },
  {
    id: "ppn",
    label: "PPN / Pajak",
    ringkasan: "Status PKP, NPWP usaha, dan rentang NSFP",
  },
  {
    id: "period",
    label: "Tutup Periode",
    ringkasan: "Kunci periode akuntansi bulanan dan pembukaan kembali",
  },
];

export default function SettingsPage() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [role, setRole] = useState<string | null>(() =>
    typeof window !== "undefined"
      ? (getCachedSessionUser()?.role ?? null)
      : null,
  );

  useEffect(() => {
    let cancelled = false;
    void fetchSessionUser().then((user) => {
      if (!cancelled && user?.role) setRole(user.role);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const canSeePeriodClose = role === "admin" || role === "manager";
  const visibleTabs = useMemo(
    () => (canSeePeriodClose ? TABS : TABS.filter((t) => t.id !== "period")),
    [canSeePeriodClose],
  );

  const initialTab: TabType =
    tabParam === "setup" ||
    tabParam === "company" ||
    tabParam === "system" ||
    tabParam === "ppn" ||
    (tabParam === "period" && canSeePeriodClose)
      ? (tabParam as TabType)
      : tabParam === "materials"
        ? "setup"
        : "system";

  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const effectiveTab: TabType =
    activeTab === "period" && !canSeePeriodClose ? "system" : activeTab;

  // Lazy-mount (U-C3): hanya tab yang sudah pernah dibuka yang di-render. Saat
  // muat awal hanya 1 tab yang mount (bukan 5 permintaan paralel). Setelah dibuka,
  // tab tetap mounted (CSS hidden) supaya draf formulir yang belum disimpan
  // tidak hilang ketika berpindah tab.
  const [visitedTabs, setVisitedTabs] = useState<Set<TabType>>(
    () => new Set<TabType>([initialTab]),
  );

  const selectTab = (id: TabType) => {
    if (id === "period" && !canSeePeriodClose) return;
    setActiveTab(id);
    setVisitedTabs((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const tabAktif =
    visibleTabs.find((tab) => tab.id === effectiveTab) ?? visibleTabs[0];

  return (
    <div className="space-y-6">
      {/* Header merek gemiprint */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
        <div className="min-w-0">
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <SettingsIcon
              size={32}
              className="shrink-0 text-[var(--cyan)] dark:text-[var(--cyan)]"
            />
            Pengaturan Umum
          </h1>
          <p className="mt-1 text-sm text-blue-50 dark:text-blue-50">
            Kelola tampilan aplikasi gemiprint, data usaha, master data, pajak,
            dan tutup periode
          </p>
        </div>
        <div className="rounded-xl bg-white/15 px-3.5 py-2 text-sm text-blue-50 backdrop-blur-sm">
          <span className="text-xs uppercase tracking-wider text-blue-100 block">
            Bagian aktif
          </span>
          <span className="font-semibold text-white">{tabAktif.label}</span>
        </div>
      </div>

      {/* Navigasi Tab */}
      <div className="rounded-xl border border-blue-100 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div
          role="tablist"
          aria-label="Bagian Pengaturan Umum"
          className="flex flex-wrap gap-2"
        >
          {visibleTabs.map((tab) => {
            const dipilih = effectiveTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={dipilih}
                aria-controls={`panel-${tab.id}`}
                onClick={() => selectTab(tab.id)}
                className={`flex-1 min-w-[132px] rounded-lg border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  dipilih
                    ? "border-[var(--blue)] bg-[var(--blue)] text-white shadow-sm dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                    : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 px-1 text-xs text-slate-600 dark:text-slate-300">
          {tabAktif.ringkasan}. Perubahan yang belum disimpan tetap tersimpan
          sementara saat Anda berpindah tab.
        </p>
      </div>

      {/* Isi Tab — tetap terpasang dengan CSS hidden agar draf tidak hilang */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
        {(visitedTabs.has("system") || effectiveTab === "system") && (
          <div
            role="tabpanel"
            id="panel-system"
            aria-labelledby="tab-system"
            className={effectiveTab === "system" ? undefined : "hidden"}
          >
            <SystemTab />
          </div>
        )}
        {visitedTabs.has("company") && (
          <div
            role="tabpanel"
            id="panel-company"
            aria-labelledby="tab-company"
            className={effectiveTab === "company" ? undefined : "hidden"}
          >
            <CompanyTab />
          </div>
        )}
        {visitedTabs.has("setup") && (
          <div
            role="tabpanel"
            id="panel-setup"
            aria-labelledby="tab-setup"
            className={effectiveTab === "setup" ? undefined : "hidden"}
          >
            <SetupTab />
          </div>
        )}
        {visitedTabs.has("ppn") && (
          <div
            role="tabpanel"
            id="panel-ppn"
            aria-labelledby="tab-ppn"
            className={effectiveTab === "ppn" ? undefined : "hidden"}
          >
            <PpnTab />
          </div>
        )}
        {canSeePeriodClose && visitedTabs.has("period") && (
          <div
            role="tabpanel"
            id="panel-period"
            aria-labelledby="tab-period"
            className={effectiveTab === "period" ? undefined : "hidden"}
          >
            <PeriodCloseTab />
          </div>
        )}
      </div>
    </div>
  );
}
