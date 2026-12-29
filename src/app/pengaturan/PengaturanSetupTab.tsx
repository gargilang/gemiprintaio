"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { BoxIcon } from "@/components/icons/ContentIcons";
import {
  HashIcon,
  PriceTagIcon,
  SparklesIcon,
} from "@/components/icons/PageIcons";
import NomorUrutTab from "./NomorUrutTab";
import { type Category } from "./setup/sortables";
import { CategoriesView } from "./setup/CategoriesView";
import { SubcategoriesView } from "./setup/SubcategoriesView";
import { UnitsSection } from "./setup/UnitsSection";
import {
  PricingTab,
  RollSizesTab,
  FinishingOptionsTab,
} from "./PengaturanHargaTab";

function SetupTab() {
  type SetupSubTab =
    | "materials"
    | "pricing"
    | "finishing"
    | "rollsizes"
    | "nomorurut";
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const subtabParam = searchParams.get("subtab");
  const [activeSetupTab, setActiveSetupTab] = useState<SetupSubTab>(
    subtabParam === "materials" ||
      subtabParam === "pricing" ||
      subtabParam === "finishing" ||
      subtabParam === "rollsizes" ||
      subtabParam === "nomorurut"
      ? (subtabParam as SetupSubTab)
      : tabParam === "materials"
        ? "materials"
        : "nomorurut",
  );

  const setupTabs = [
    {
      id: "nomorurut" as SetupSubTab,
      label: "Nomor Urut",
      icon: HashIcon,
    },
    {
      id: "pricing" as SetupSubTab,
      label: "Harga",
      icon: PriceTagIcon,
    },
    {
      id: "rollsizes" as SetupSubTab,
      label: "Ukuran Rol",
      icon: BoxIcon,
    },
    {
      id: "materials" as SetupSubTab,
      label: "Master Barang",
      icon: BoxIcon,
    },
    {
      id: "finishing" as SetupSubTab,
      label: "Opsi Finishing",
      icon: SparklesIcon,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Sub-tab Master Data */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800/60">
        <div
          role="tablist"
          aria-label="Bagian Master Data"
          className="flex flex-wrap gap-2"
        >
          {setupTabs.map((tab) => {
            const IconComponent = tab.icon;
            const dipilih = activeSetupTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={dipilih}
                onClick={() => setActiveSetupTab(tab.id)}
                className={`flex flex-1 min-w-[130px] items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  dipilih
                    ? "border-[var(--navy)] bg-[var(--navy)] text-white shadow-sm dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                <IconComponent size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Isi Sub-tab */}
      <div className="min-w-0">
        {activeSetupTab === "pricing" && <PricingTab />}
        {activeSetupTab === "rollsizes" && <RollSizesTab />}
        {activeSetupTab === "materials" && <MaterialsTab />}
        {activeSetupTab === "finishing" && <FinishingOptionsTab />}
        {activeSetupTab === "nomorurut" && <NomorUrutTab />}
      </div>
    </div>
  );
}

function MaterialsTab() {
  const searchParams = useSearchParams();
  const manageParam = searchParams.get("manage");
  const openCategoryManager = manageParam === "category";
  const openUnitManager = manageParam === "unit";
  const [view, setView] = useState<"categories" | "subcategories">(
    "categories",
  );
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );

  const handleCategoryClick = (category: Category) => {
    setSelectedCategory(category);
    setView("subcategories");
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setView("categories");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-3 text-white shrink-0">
          <BoxIcon size={26} className="text-[var(--cyan)]" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold text-[var(--navy)] dark:text-slate-100">
            Master Kategori Bahan
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Kelola kategori, subkategori, spesifikasi, dan satuan bahan
          </p>
        </div>
      </div>

      {/* Breadcrumb Navigasi */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          onClick={handleBackToCategories}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors ${
            view === "categories"
              ? "bg-blue-100 font-semibold text-[var(--navy)] dark:bg-blue-950 dark:text-[var(--cyan)]"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
          Semua Kategori
        </button>
        {selectedCategory && (
          <>
            <svg
              className="h-4 w-4 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
            <span className="rounded-lg bg-blue-100 px-3 py-1.5 font-semibold text-[var(--navy)] dark:bg-blue-950 dark:text-[var(--cyan)]">
              {selectedCategory.nama}
            </span>
          </>
        )}
      </div>

      {/* Area Konten */}
      <div className="min-h-[420px] min-w-0 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/60 sm:p-6">
        {view === "categories" ? (
          <CategoriesView
            onCategoryClick={handleCategoryClick}
            autoOpenModal={openCategoryManager}
          />
        ) : (
          <SubcategoriesView category={selectedCategory!} />
        )}
      </div>

      {/* Bagian Satuan */}
      <UnitsSection autoOpenModal={openUnitManager} />
    </div>
  );
}

export { SetupTab };
export default SetupTab;
