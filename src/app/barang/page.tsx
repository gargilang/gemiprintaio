"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import ModalTambahBarang from "@/components/ModalTambahBarang";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import ModalCatatRusak from "./ModalCatatRusak";
import ModalAdjustStok, { type MaterialAdjust } from "./ModalAdjustStok";
import ModalKonversiRoll from "./ModalKonversiRoll";
import { BoxIcon, PlusIcon, SearchIcon } from "@/components/icons/ContentIcons";
import BarisBarang from "./BarisBarang";
import { statusStok } from "./status-stok";
import ToastNotifikasi, {
  NotificationToastProps,
} from "@/components/ToastNotifikasi";
import {
  getMaterialsAction,
  getMaterialByIdAction as getMaterialById,
  createMaterialWithUnitPricesAction,
  updateMaterialWithUnitPricesAction,
  deleteMaterialAction,
  getInventoryMovementsAction,
  getCategoriesAction,
  getSubcategoriesAction,
  getUnitsAction,
  getQuickSpecsAction,
} from "./actions";
import { useCachedData } from "@/lib/use-cached-data";
import { sembunyikanPlaceholderBarang } from "@/lib/barang-placeholder";
import { getHppPerSatuanDasar } from "@/lib/barang-unit-utils";

type FilterStok = "Semua" | ReturnType<typeof statusStok>;
type Urutan = "name" | "stock" | "value" | "hpp";

const warnaStatus = {
  Tersedia: "bg-emerald-600 dark:bg-emerald-400",
  Menipis: "bg-amber-500 dark:bg-amber-400",
  Habis: "bg-rose-600 dark:bg-rose-400",
  Negatif: "bg-purple-600 dark:bg-purple-400",
  "Tidak dilacak": "bg-slate-500 dark:bg-slate-400",
};

const pilihanStok: FilterStok[] = [
  "Semua", "Tersedia", "Menipis", "Habis", "Negatif", "Tidak dilacak",
];

type Material = { id: string; [k: string]: any };

export default function MaterialsPage() {
  const [showModal, setShowModal] = useState(false);
  const {
    data: materialsData,
    isLoading: materialsLoading,
    mutate: mutateMaterials,
  } = useCachedData<any[]>("materials", async () => {
    const list = await getMaterialsAction();
    return (list as any[]) || [];
  });
  // Placeholder sistem untuk pekerjaan maklon. Wajib ada di DB (dipakai keras
  // oleh jalur maklon di POS), tapi bukan barang katalog — sembunyikan dari
  // daftar Barang supaya tidak membingungkan pengguna. API tetap
  // mengembalikannya untuk POS/proses maklon.
  const materials = useMemo(
    () => sembunyikanPlaceholderBarang(materialsData ?? []),
    [materialsData],
  );
  const setMaterials = useCallback<
    (next: any[] | ((prev: any[]) => any[])) => void
  >(
    (next) => {
      void mutateMaterials(
        (prev) => {
          const base = (prev as any[] | undefined) ?? [];
          return typeof next === "function"
            ? (next as (p: any[]) => any[])(base)
            : next;
        },
        { revalidate: false },
      );
    },
    [mutateMaterials],
  );
  const loading = materialsLoading;
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);
  const [movementMaterial, setMovementMaterial] = useState<any>(null);
  const [movementRows, setMovementRows] = useState<any[]>([]);
  const [loadingMovements, setLoadingMovements] = useState(false);
  const [adjustMaterial, setAdjustMaterial] = useState<any>(null);
  const [wasteMaterial, setWasteMaterial] = useState<any>(null);
  const [convertMaterial, setConvertMaterial] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<Urutan>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [filterStok, setFilterStok] = useState<FilterStok>("Semua");
  const [kategori, setKategori] = useState("");
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    show: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: "warning" | "danger" | "info";
    onConfirm: () => void;
  } | null>(null);

  // Muat bertahap karena rincian produk dan rol dapat mengubah tinggi baris.
  const [batasBaris, setBatasBaris] = useState(100);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  // Perbarui satu barang tanpa memuat ulang seluruh daftar.
  function updateMaterialInState(updated: Material) {
    setMaterials((prev: any[]) =>
      prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m)),
    );
  }

  const daftarKategori = useMemo(
    () => Array.from(new Set<string>(materials.map((m) => m.category_name).filter(Boolean)))
      .sort((a, b) => a.localeCompare(b, "id")),
    [materials],
  );

  const { hasilPencarian, jumlahStok } = useMemo(() => {
    const kata = searchQuery.trim().toLowerCase();
    const hasilPencarian = materials.filter((m) =>
      (!kategori || kategori === m.category_name) &&
      (!kata || m.nama.toLowerCase().includes(kata) ||
        m.category_name?.toLowerCase().includes(kata)),
    );
    const jumlahStok: Record<FilterStok, number> = {
      Semua: hasilPencarian.length,
      Tersedia: 0,
      Menipis: 0,
      Habis: 0,
      Negatif: 0,
      "Tidak dilacak": 0,
    };
    for (const barang of hasilPencarian) jumlahStok[statusStok(barang)]++;
    return { hasilPencarian, jumlahStok };
  }, [materials, searchQuery, kategori]);

  const filteredMaterials = useMemo(() => {
    const filtered = hasilPencarian.filter(
      (barang) => filterStok === "Semua" || statusStok(barang) === filterStok,
    );
    filtered.sort((a, b) => {
      let comparison = 0;

      if (sortBy === "name") {
        comparison = a.nama.localeCompare(b.nama);
      } else if (sortBy === "stock") {
        comparison = a.jumlah_stok - b.jumlah_stok;
      } else {
        const aCost = getHppPerSatuanDasar(
          a.unit_prices,
          a.average_cost_per_base_unit,
        );
        const bCost = getHppPerSatuanDasar(
          b.unit_prices,
          b.average_cost_per_base_unit,
        );
        comparison = sortBy === "hpp"
          ? aCost - bCost
          : a.jumlah_stok * aCost - b.jumlah_stok * bCost;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });

    return filtered;
  }, [hasilPencarian, filterStok, sortBy, sortOrder]);

  const visibleMaterials = filteredMaterials.slice(0, batasBaris);

  useEffect(() => {
    if (tableContainerRef.current) tableContainerRef.current.scrollTop = 0;
    setBatasBaris(100);
  }, [searchQuery, kategori, filterStok, sortBy, sortOrder]);

  // Tutup modal dengan tombol Esc.
  useEffect(() => {
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showModal) handleCloseModal();
        else if (movementMaterial) setMovementMaterial(null);
        else if (adjustMaterial) setAdjustMaterial(null);
        else if (wasteMaterial) setWasteMaterial(null);
        else if (convertMaterial) setConvertMaterial(null);
        else if (confirmDialog?.show) setConfirmDialog(null);
      }
    };

    window.addEventListener("keydown", handleEscKey);
    return () => window.removeEventListener("keydown", handleEscKey);
  }, [
    showModal,
    movementMaterial,
    adjustMaterial,
    wasteMaterial,
    convertMaterial,
    confirmDialog,
  ]);

  const loadMaterials = async () => {
    try {
      await mutateMaterials();
    } catch (error) {
      console.error("Error loading materials:", error);
      showNotification("error", "Gagal memuat data barang");
    }
  };

  const showNotification = useCallback(
    (type: "success" | "error", message: string) => {
      setNotice({ type, message });
      setTimeout(() => setNotice(null), 3000);
    },
    [],
  );

  const handleSuccess = async (message: string, updatedMaterial?: any) => {
    // If we have updated material data (from edit), update state directly
    if (updatedMaterial) {
      // Fetch full material data with category names if not present
      try {
        const material = await getMaterialById(updatedMaterial.id);
        if (material) {
          updateMaterialInState(material);
          showNotification("success", message);
        } else {
          // Fallback to full reload if fetch fails
          await loadMaterials();
          showNotification("success", message);
        }
      } catch (error) {
        console.error("Error fetching updated material:", error);
        // Fallback to full reload if error occurs
        await loadMaterials();
        showNotification("success", message);
      }
    } else {
      // For new materials, do a full reload
      await loadMaterials();
      showNotification("success", message);
    }
  };

  const handleEdit = useCallback((material: any) => {
    setSelectedMaterial(material);
    setShowModal(true);
  }, []);

  const handleDelete = useCallback((material: any) => {
    setConfirmDialog({
      show: true,
      title: "Hapus Barang",
      message: `Yakin ingin menghapus barang "${material.nama}"?\n\nKategori: ${
        material.category_name || "-"
      }\nSpesifikasi: ${
        material.spesifikasi || "-"
      }\n\nData akan dihapus permanen dari database.`,
      confirmText: "Ya, Hapus",
      cancelText: "Batal",
      type: "danger",
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          const hasil = await deleteMaterialAction(material.id);
          if (!hasil.ok) {
            // Pesan ramah dari server (mis. barang masih dipakai di transaksi/rakitan)
            showNotification(
              "error",
              hasil.error || "Terjadi kesalahan saat menghapus barang",
            );
            return;
          }
          setMaterials((prev: any[]) =>
            prev.filter((m) => m.id !== material.id),
          );
          showNotification(
            "success",
            `Barang "${material.nama}" berhasil dihapus`,
          );
        } catch (error) {
          console.error("Error deleting material:", error);
          showNotification("error", "Terjadi kesalahan saat menghapus barang");
        }
      },
    });
  }, [setMaterials, showNotification]);

  const handleViewMovements = useCallback(async (material: any) => {
    setMovementMaterial(material);
    setLoadingMovements(true);
    try {
      const rows = await getInventoryMovementsAction({
        barang_id: material.id,
      });
      setMovementRows(rows || []);
    } catch (error) {
      console.error("Error loading inventory movements:", error);
      showNotification("error", "Gagal memuat riwayat stok");
      setMovementRows([]);
    } finally {
      setLoadingMovements(false);
    }
  }, [showNotification]);

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedMaterial(null);
  };

  const handleSort = (field: Urutan) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder(field === "stock" || field === "name" ? "asc" : "desc");
    }
  };

  const totalStockValue = useMemo(() => materials.reduce((sum, m) => {
    const harga = getHppPerSatuanDasar(m.unit_prices, m.average_cost_per_base_unit);
    return sum + m.jumlah_stok * harga;
  }, 0), [materials]);

  function tombolUrut(kolom: Urutan, judul: string) {
    return (
      <button
        type="button"
        onClick={() => handleSort(kolom)}
        className="inline-flex items-center gap-1 whitespace-nowrap hover:text-[var(--cyan)] dark:hover:text-[var(--cyan)]"
      >
        {judul}
        {sortBy === kolom && <span aria-hidden>{sortOrder === "asc" ? "↑" : "↓"}</span>}
      </button>
    );
  }

  function arahUrutan(kolom: Urutan) {
    if (sortBy !== kolom) return undefined;
    return sortOrder === "asc" ? "ascending" : "descending";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <BoxIcon size={32} className="text-[var(--cyan)] dark:text-[var(--cyan)]" />
            Data Barang
          </h1>
          <div className="mt-1 text-sm text-blue-50 dark:text-blue-50">
            {tombolUrut("value", "Nilai Stok")} Rp {totalStockValue.toLocaleString("id-ID")}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedMaterial(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-[var(--cyan)] px-4 py-2.5 font-semibold text-[var(--navy)] shadow-sm hover:bg-cyan-200 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
        >
          <PlusIcon size={20} />
          Tambah Barang
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div role="group" aria-label="Filter stok" className="flex flex-wrap gap-2">
          {pilihanStok.map((status) => {
            const dipilih = filterStok === status;
            if ((status === "Negatif" || status === "Tidak dilacak") &&
                !dipilih && !jumlahStok[status]) return null;
            return (
              <button
                key={status}
                type="button"
                aria-pressed={dipilih}
                onClick={() => setFilterStok(status)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  dipilih
                    ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                    : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {status !== "Semua" && (
                  <span aria-hidden className={`h-2 w-2 rounded-full ${warnaStatus[status]}`} />
                )}
                {status} <span className="font-semibold tabular-nums">{jumlahStok[status]}</span>
              </button>
            );
          })}
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <label className="relative min-w-48 flex-1">
            <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <input
              type="search"
              aria-label="Cari barang atau kategori"
              placeholder="Cari barang atau kategori..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)] sm:w-72"
            />
          </label>
          <select
            aria-label="Kategori"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className="max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 sm:max-w-52"
          >
            <option value="">Semua Kategori</option>
            {kategori && !daftarKategori.includes(kategori) && <option>{kategori}</option>}
            {daftarKategori.map((nama) => <option key={nama}>{nama}</option>)}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div
          ref={tableContainerRef}
          className="max-h-[70vh] overflow-auto"
          onScroll={(e) => {
            const { scrollHeight, clientHeight, scrollTop } = e.currentTarget;
            if (batasBaris < filteredMaterials.length && scrollHeight - scrollTop - clientHeight < 400) {
              setBatasBaris(batasBaris + 100);
            }
          }}
        >
          <table aria-label="Data Barang" className="w-full text-left max-lg:block">
            <thead className="sticky top-0 z-10 max-lg:block bg-[var(--navy)] text-sm font-semibold text-white dark:bg-[var(--navy)] dark:text-blue-50">
              <tr className="max-lg:flex max-lg:flex-wrap max-lg:justify-between max-lg:px-2 max-lg:[&>th]:w-auto max-lg:[&>th]:px-1 max-lg:[&>th]:text-xs">
                <th scope="col" aria-sort={arahUrutan("name")} className="w-[27%] px-4 py-3">
                  {tombolUrut("name", "Nama Barang")}
                </th>
                <th scope="col" aria-sort={arahUrutan("stock")} className="w-[20%] px-4 py-3">
                  {tombolUrut("stock", "Stok Tersedia")}
                </th>
                <th scope="col" className="max-lg:sr-only px-4 py-3">Produk &amp; Harga Jual</th>
                <th scope="col" aria-sort={arahUrutan("hpp")} className="px-4 py-3 text-right">
                  {tombolUrut("hpp", "HPP Rata-rata")}
                </th>
                <th scope="col" className="max-lg:sr-only w-16 px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="max-lg:block">
              {loading && materials.length === 0 ? (
                <tr>
                  <td colSpan={5} className="max-lg:block px-4 py-12 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <svg
                        className="animate-spin h-6 w-6 text-[var(--blue)] dark:text-[var(--cyan)]"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      <span className="text-gray-500 dark:text-slate-400">
                        Memuat data...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : filteredMaterials.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="max-lg:block px-4 py-12 text-center text-gray-500 dark:text-slate-400"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <BoxIcon size={48} className="text-gray-300" />
                      <p className="text-lg font-semibold">
                        {materials.length > 0
                          ? "Tidak ada barang yang sesuai"
                          : "Belum ada data barang"}
                      </p>
                      <p className="text-sm">
                        {materials.length > 0
                          ? "Ubah kata kunci atau filter untuk melihat barang lain."
                          : 'Klik tombol "Tambah Barang" untuk menambahkan data baru'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                visibleMaterials.map((material) => (
                  <BarisBarang
                    key={material.id}
                    material={material}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onViewMovements={handleViewMovements}
                    onAdjustStock={setAdjustMaterial}
                    onWasteMaterial={setWasteMaterial}
                    onConvertRoll={setConvertMaterial}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal tambah barang */}
      <ModalTambahBarang
        isOpen={showModal}
        onClose={handleCloseModal}
        onSuccess={handleSuccess}
        showNotification={showNotification}
        editData={selectedMaterial}
        onCreateMaterial={createMaterialWithUnitPricesAction}
        onUpdateMaterial={updateMaterialWithUnitPricesAction}
        onGetCategories={getCategoriesAction}
        onGetSubcategories={getSubcategoriesAction}
        onGetUnits={getUnitsAction}
        onGetQuickSpecs={getQuickSpecsAction}
        materials={materials}
      />

      {movementMaterial && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-4xl max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-slate-100">
                  Riwayat Stok
                </h3>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  {movementMaterial.nama}
                </p>
              </div>
              <button
                onClick={() => setMovementMaterial(null)}
                className="p-2 text-gray-500 dark:text-slate-400 hover:bg-gray-100 rounded-lg"
                title="Tutup"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="overflow-auto max-h-[60vh]">
              {loadingMovements ? (
                <div className="p-8 text-center text-gray-500 dark:text-slate-400">
                  Memuat riwayat stok...
                </div>
              ) : movementRows.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-slate-400">
                  Belum ada riwayat stok untuk barang ini.
                </div>
              ) : (
                <table className="w-full text-base">
                  <thead className="bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-left">Tanggal</th>
                      <th className="px-4 py-3 text-left">Tipe</th>
                      <th className="px-4 py-3 text-right">Qty</th>
                      <th className="px-4 py-3 text-right">Stok</th>
                      <th className="px-4 py-3 text-right">HPP</th>
                      <th className="px-4 py-3 text-left">Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movementRows.map((row) => (
                      <tr key={row.id} className="border-t">
                        <td className="px-4 py-3 text-gray-700 dark:text-slate-300">
                          {row.tanggal}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block px-2 py-1 bg-slate-100 text-slate-700 rounded text-sm font-semibold">
                            {row.movement_type}
                          </span>
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-semibold ${
                            Number(row.qty_delta) >= 0
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-red-700"
                          }`}
                        >
                          {Number(row.qty_delta || 0).toLocaleString("id-ID")}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {Number(row.qty_before || 0).toLocaleString("id-ID")}
                          {" -> "}
                          {Number(row.qty_after || 0).toLocaleString("id-ID")}
                        </td>
                        <td className="px-4 py-3 text-right">
                          Rp{" "}
                          {Number(row.avg_cost_after || 0).toLocaleString(
                            "id-ID",
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-slate-300">
                          {row.catatan || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {adjustMaterial && (
        <ModalAdjustStok
          material={adjustMaterial as MaterialAdjust}
          onClose={() => setAdjustMaterial(null)}
          onSuccess={async () => {
            await loadMaterials();
            setAdjustMaterial(null);
          }}
          showNotification={showNotification}
        />
      )}

      {/* Catat Material Rusak modal */}
      {wasteMaterial && (
        <ModalCatatRusak
          material={wasteMaterial}
          onClose={() => setWasteMaterial(null)}
          onSuccess={loadMaterials}
          showNotification={showNotification}
        />
      )}

      {/* Konversi Roll modal */}
      {convertMaterial && (
        <ModalKonversiRoll
          material={convertMaterial}
          onClose={() => setConvertMaterial(null)}
          onSuccess={loadMaterials}
          showNotification={showNotification}
        />
      )}

      {/* Confirm Dialog */}
      {confirmDialog?.show && (
        <DialogKonfirmasi
          show={confirmDialog.show}
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmText={confirmDialog.confirmText}
          cancelText={confirmDialog.cancelText}
          type={confirmDialog.type}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
        />
      )}

      {/* Notification Toast */}
      {notice && (
        <ToastNotifikasi type={notice.type} message={notice.message} />
      )}
    </div>
  );
}
