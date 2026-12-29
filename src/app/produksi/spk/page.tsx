"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import ToastNotifikasi, {
  NotificationToastProps,
} from "@/components/ToastNotifikasi";
import { PrinterIcon } from "@/components/icons/PageIcons";
import type {
  ProductionOrder,
  ProductionItem,
} from "@/lib/services/production-service";
import {
  getProductionOrdersAction,
  updateProductionStatusAction,
  updateProductionItemStatusAction,
  getRollVariantsForProductionItemAction,
  postProductionMaterialConsumptionAction,
  voidProductionMaterialConsumptionAction,
  setOrderStatusSiapDiambilCascadeAction,
  updateSaleCustomerAction,
  getPelangganRingkasAction,
} from "./actions";
import { fetchSessionUser, getCachedSessionUser } from "@/lib/client-session";
import { useCachedData, useInvalidate } from "@/lib/use-cached-data";
import SpkDetailModal from "./components/SpkDetailModal";
import { generateSPKHTML } from "./components/spk-print";
import { preparePrintHtml } from "@/lib/print-embed-client";
import { openPrintDocument } from "@/lib/print-fonts";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import { getStatusColor, getPriorityColor } from "./components/spk-status";
import { labelStatus } from "@/lib/produksi/status-produksi";

interface User {
  id: string;
  nama_pengguna: string;
  role: string;
}

interface RollVariantOption {
  id: string;
  lebar_m: number;
  panjang_tersedia_m: number;
  average_cost_per_m2: number;
}

const EMPTY_ORDERS: ProductionOrder[] = [];

export default function ProductionPage() {
  const router = useRouter();
  const initialUser =
    typeof window !== "undefined"
      ? (getCachedSessionUser() as User | null)
      : null;
  const [currentUser, setCurrentUser] = useState<User | null>(initialUser);
  const {
    data: ordersData,
    isLoading: ordersLoading,
    mutate: mutateOrders,
  } = useCachedData<ProductionOrder[]>("production-orders", async () => {
    const list = await getProductionOrdersAction();
    return (list as ProductionOrder[]) || [];
  });
  const orders = ordersData ?? EMPTY_ORDERS;
  // SPK milik penjualan VOID disembunyikan dari seluruh halaman (kartu statistik
  // + tabel), konsisten dengan riwayat penjualan & buku keuangan.
  const visibleOrders = useMemo(
    () => orders.filter((o) => !o.penjualan_dibatalkan),
    [orders],
  );
  const loading = currentUser === null && ordersLoading;
  const invalidate = useInvalidate();
  const [showCustomerEditor, setShowCustomerEditor] = useState(false);
  const [customerOptions, setCustomerOptions] = useState<
    { id: string; nama: string }[]
  >([]);
  const [customerNameInput, setCustomerNameInput] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [filterPriority, setFilterPriority] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<ProductionOrder | null>(
    null,
  );
  const selectedOrderRef = useRef<ProductionOrder | null>(null);
  useEffect(() => {
    selectedOrderRef.current = selectedOrder;
  });
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);
  const [confirmState, setConfirmState] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: "warning" | "danger" | "info";
    onConfirm: () => void;
  }>({ show: false, title: "", message: "", type: "info", onConfirm: () => {} });
  const closeConfirm = () => setConfirmState((s) => ({ ...s, show: false }));
  const [rollVariantsByItem, setRollVariantsByItem] = useState<
    Record<string, RollVariantOption[]>
  >({});
  const [consumptionDrafts, setConsumptionDrafts] = useState<
    Record<
      string,
      { roll_variant_id: string; linear_used_m: string; catatan: string }
    >
  >({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const user = await fetchSessionUser();
      if (cancelled) return;
      if (!user) {
        router.push("/auth/login");
        return;
      }
      setCurrentUser(user);
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!showDetailModal || !selectedOrder) return;
    const pendingItems = (selectedOrder.items || []).filter(
      (item) => item.roll_inventory_status === "PENDING",
    );
    if (pendingItems.length === 0) return;

    let cancelled = false;
    (async () => {
      const entries = await Promise.all(
        pendingItems.map(async (item) => {
          try {
            const variants = await getRollVariantsForProductionItemAction(
              item.id,
            );
            return [item.id, variants as RollVariantOption[]] as const;
          } catch (error) {
            console.error("Error loading roll variants:", error);
            return [item.id, [] as RollVariantOption[]] as const;
          }
        }),
      );
      if (cancelled) return;
      setRollVariantsByItem((prev) => {
        const next = { ...prev };
        for (const [itemId, variants] of entries) {
          next[itemId] = variants;
        }
        return next;
      });
      setConsumptionDrafts((prev) => {
        const next = { ...prev };
        for (const item of pendingItems) {
          if (next[item.id]) continue;
          const variants =
            entries.find(([itemId]) => itemId === item.id)?.[1] || [];
          const preferred =
            variants.find(
              (v) =>
                Math.abs(
                  Number(v.lebar_m) -
                    Number(item.recommended_roll_width_m || 0),
                ) < 0.000001,
            ) || variants[0];
          next[item.id] = {
            roll_variant_id: preferred?.id || "",
            linear_used_m: "",
            catatan: "",
          };
        }
        return next;
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [showDetailModal, selectedOrder]);

  const ordersAfterSearchAndPriority = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return visibleOrders.filter((order) => {
      if (filterPriority !== "ALL" && order.prioritas !== filterPriority) {
        return false;
      }
      if (!query) return true;
      return (
        order.nomor_spk.toLowerCase().includes(query) ||
        order.pelanggan_nama?.toLowerCase().includes(query) ||
        (order.items || []).some((it) =>
          String((it as any).barang_nama || (it as any).nama_produk_jual || "")
            .toLowerCase()
            .includes(query),
        )
      );
    });
  }, [visibleOrders, filterPriority, searchQuery]);

  const filteredOrders = useMemo(() => {
    if (filterStatus === "ALL") return ordersAfterSearchAndPriority;
    return ordersAfterSearchAndPriority.filter(
      (order) => order.status === filterStatus,
    );
  }, [ordersAfterSearchAndPriority, filterStatus]);

  const showMsg = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 3000);
  };

  // Fetch ulang semua order, lalu sync selectedOrder dari hasil terbaru.
  // Pakai ref agar ID order yang sedang dibuka tidak stale di closure.
  const reloadOrders = async () => {
    try {
      const refreshed = await mutateOrders();
      const currentId = selectedOrderRef.current?.id;
      if (currentId) {
        const next = (refreshed as ProductionOrder[] | undefined)?.find(
          (o) => o.id === currentId,
        );
        if (next) setSelectedOrder(next);
      }
    } catch (error) {
      console.error("Error loading production orders:", error);
      showMsg("error", "Gagal memuat data produksi");
    }
  };

  const setSelectedOrderSiapDiambil = (orderId: string) => {
    setSelectedOrder((current) => {
      if (!current || current.id !== orderId) return current;
      return {
        ...current,
        status: "SIAP_AMBIL",
        status_override_manual: false,
        items: (current.items || []).map((item) =>
          item.status === "SELESAI" || item.status === "DIBATALKAN"
            ? item
            : { ...item, status: "SIAP_AMBIL" },
        ),
      };
    });
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      if (newStatus === "SELESAI") {
        showMsg(
          "error",
          "Status Selesai hanya bisa ditandai lewat halaman Pengambilan (Sudah Diambil).",
        );
        return;
      }
      if (newStatus === "SIAP_AMBIL") {
        setConfirmState({
          show: true,
          title: "Tandai Siap Diambil",
          message: "Tandai SPK siap diambil pelanggan?",
          type: "info",
          onConfirm: async () => {
            try {
              const hasil = await setOrderStatusSiapDiambilCascadeAction(orderId);
              if (hasil.terhalang.length > 0) {
                const nama = hasil.terhalang.map((t: any) => t.nama).join(", ");
                showMsg("error", `Item berikut belum bisa diselesaikan: ${nama}. Konfirmasi bahan roll dulu jika perlu.`);
              } else if (hasil.statusOrderAkhir === "SIAP_AMBIL") {
                setSelectedOrderSiapDiambil(orderId);
                showMsg("success", "SPK ditandai Siap Diambil");
              } else {
                showMsg("error", "SPK belum bisa ditandai Siap Diambil — periksa status item.");
              }
              await reloadOrders();
              setSelectedOrderSiapDiambil(orderId);
            } catch (error) {
              showMsg("error", error instanceof Error ? error.message : "Gagal memperbarui status");
            }
          },
        });
        return;
      } else {
        await updateProductionStatusAction(orderId, newStatus);
        showMsg("success", "Status berhasil diperbarui");
      }
      await reloadOrders();
      if (newStatus === "SIAP_AMBIL") {
        setSelectedOrderSiapDiambil(orderId);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      showMsg(
        "error",
        error instanceof Error ? error.message : "Gagal memperbarui status",
      );
    }
  };

  const handleUpdateItemStatus = async (itemId: string, newStatus: string) => {
    try {
      await updateProductionItemStatusAction(itemId, { status: newStatus });
      showMsg("success", "Status item berhasil diperbarui");
      await reloadOrders();
    } catch (error) {
      console.error("Error updating item status:", error);
      showMsg("error", "Gagal memperbarui status item");
    }
  };

  const handleOpenCustomerEditor = async () => {
    if (!selectedOrder) return;
    setCustomerNameInput(selectedOrder.pelanggan_nama || "");
    if (customerOptions.length === 0) {
      try {
        const list = await getPelangganRingkasAction();
        setCustomerOptions(list);
      } catch {
        // biarkan kosong; operator masih bisa ketik nama bebas
      }
    }
    setShowCustomerEditor(true);
  };

  const handleSaveCustomerName = async (payload: {
    pelanggan_id?: string | null;
    pelanggan_nama_snapshot?: string | null;
  }) => {
    if (!selectedOrder) return;
    try {
      await updateSaleCustomerAction(selectedOrder.penjualan_id, payload);
      showMsg("success", "Nama pelanggan disimpan");
      setShowCustomerEditor(false);
      // Sinkron dua arah: bust cache SPK + Riwayat Penjualan (sales ada di pos-init).
      invalidate("production-orders");
      invalidate("pos-init");
      await reloadOrders();
    } catch (error) {
      console.error("Error saving customer name:", error);
      showMsg("error", "Gagal menyimpan nama pelanggan");
    }
  };

  const patchConsumptionDraft = (
    itemId: string,
    patch: Partial<{
      roll_variant_id: string;
      linear_used_m: string;
      catatan: string;
    }>,
  ) => {
    setConsumptionDrafts((prev) => ({
      ...prev,
      [itemId]: {
        ...(prev[itemId] || {
          roll_variant_id: "",
          linear_used_m: "",
          catatan: "",
        }),
        ...patch,
      },
    }));
  };

  const handlePostConsumption = async (item: ProductionItem) => {
    const draft = consumptionDrafts[item.id];
    if (!draft?.roll_variant_id) {
      showMsg("error", "Pilih roll aktual terlebih dahulu");
      return;
    }
    try {
      await postProductionMaterialConsumptionAction({
        item_produksi_id: item.id,
        roll_variant_id: draft.roll_variant_id,
        linear_used_m: draft.linear_used_m ? Number(draft.linear_used_m) : null,
        operator_id: currentUser?.id || null,
        catatan: draft.catatan,
      });
      showMsg("success", "Konsumsi bahan produksi berhasil diposting");
      await reloadOrders();
    } catch (error: any) {
      console.error("Error posting consumption:", error);
      showMsg("error", error?.message || "Gagal posting konsumsi bahan");
    }
  };

  const handleVoidConsumption = async (item: ProductionItem) => {
    if (!item.consumption?.id) return;
    try {
      await voidProductionMaterialConsumptionAction(
        item.consumption.id,
        "Koreksi konsumsi produksi",
        currentUser?.id || null,
      );
      showMsg("success", "Konsumsi bahan dibatalkan");
      await reloadOrders();
    } catch (error: any) {
      console.error("Error voiding consumption:", error);
      showMsg("error", error?.message || "Gagal membatalkan konsumsi bahan");
    }
  };

  const handlePrintSPK = async (order: ProductionOrder) => {
    try {
      const spkContent = generateSPKHTML(order);
      const prepared = await preparePrintHtml(spkContent);
      const opened = openPrintDocument(prepared, "Cetak struk SPK");
      if (!opened) {
        showMsg(
          "error",
          "Gagal membuka window print. Izinkan pop-up untuk situs ini.",
        );
      }
    } catch (err) {
      console.error("Error mencetak SPK:", err);
      showMsg("error", "Gagal menyiapkan dokumen SPK untuk dicetak.");
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div>
          <p className="mt-4 text-[#0a1b3d] dark:text-slate-100 font-semibold">
            Memuat data produksi...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {notice && (
        <ToastNotifikasi type={notice.type} message={notice.message} />
      )}

      {/* Kartu judul */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <PrinterIcon size={32} className="text-[var(--cyan)]" />
            SPK
          </h1>
          <p className="mt-1 text-sm text-blue-50">
            Pantau antrean produksi, status pengerjaan, dan prioritas pesanan
          </p>
        </div>
        <button
          type="button"
          onClick={reloadOrders}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--cyan)] px-4 py-2.5 text-sm font-semibold text-[var(--navy)] shadow-sm transition-colors hover:bg-cyan-200"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Muat Ulang
        </button>
      </div>

      {/* Filters & Search */}
      <div className="space-y-3 rounded-xl border border-blue-100 bg-white p-4 text-base text-[var(--navy)] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Status filter chips */}
          <div role="group" aria-label="Filter status SPK" className="flex flex-wrap gap-2">
            {[
              { id: "ALL", label: "Semua", jumlah: ordersAfterSearchAndPriority.length },
              {
                id: "MENUNGGU",
                label: "Menunggu",
                jumlah: ordersAfterSearchAndPriority.filter((o) => o.status === "MENUNGGU").length,
              },
              {
                id: "PROSES",
                label: "Proses",
                jumlah: ordersAfterSearchAndPriority.filter((o) => o.status === "PROSES").length,
              },
              {
                id: "SIAP_AMBIL",
                label: "Siap Diambil",
                jumlah: ordersAfterSearchAndPriority.filter((o) => o.status === "SIAP_AMBIL").length,
              },
              {
                id: "SELESAI",
                label: "Selesai",
                jumlah: ordersAfterSearchAndPriority.filter((o) => o.status === "SELESAI").length,
              },
            ].map((chip) => {
              const aktif = filterStatus === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setFilterStatus(chip.id)}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    aktif
                      ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                      : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {chip.label}{" "}
                  <span className="font-semibold tabular-nums">{chip.jumlah}</span>
                </button>
              );
            })}
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            {/* Search */}
            <div className="relative min-w-[200px] flex-1 sm:w-72">
              <input
                type="search"
                aria-label="Cari SPK, pelanggan, atau barang"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari SPK, pelanggan, barang..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              />
              <svg
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>

            {/* Priority Filter */}
            <select
              aria-label="Filter prioritas SPK"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
            >
              <option value="ALL">Semua Prioritas</option>
              <option value="KILAT">
                Kilat ({visibleOrders.filter((o) => o.prioritas === "KILAT").length})
              </option>
              <option value="NORMAL">Normal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {filteredOrders.length === 0 ? (
          <div className="py-12 text-center">
            <PrinterIcon size={44} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
            <p className="text-lg font-semibold text-slate-600 dark:text-slate-300">
              {searchQuery || filterStatus !== "ALL" || filterPriority !== "ALL"
                ? "Tidak ada SPK yang sesuai filter."
                : "Belum ada order produksi."}
            </p>
          </div>
        ) : (
          <table aria-label="Antrean SPK" className="w-full text-left text-base max-lg:block">
            <thead className="sticky top-0 z-10 bg-[var(--navy)] text-white max-lg:block">
              <tr className="max-lg:flex max-lg:justify-between max-lg:px-3 max-lg:[&>th]:w-auto">
                <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wide">SPK</th>
                <th className="px-3 py-3 text-sm font-semibold uppercase tracking-wide max-lg:sr-only">Pelanggan</th>
                <th className="px-3 py-3 text-center text-sm font-semibold uppercase tracking-wide max-lg:sr-only">Item</th>
                <th className="px-3 py-3 text-center text-sm font-semibold uppercase tracking-wide max-lg:sr-only">Prioritas</th>
                <th className="px-3 py-3 text-center text-sm font-semibold uppercase tracking-wide">Status</th>
                <th className="px-3 py-3 text-center text-sm font-semibold uppercase tracking-wide max-lg:sr-only">Tanggal</th>
                <th className="px-4 py-3 text-right text-sm font-semibold uppercase tracking-wide max-lg:sr-only">Aksi</th>
              </tr>
            </thead>
            <tbody className="max-lg:block">
              {filteredOrders.map((order, idx) => (
                <tr
                  key={order.id}
                  className={`border-b border-slate-200 transition-colors hover:bg-blue-50 dark:border-slate-700 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:gap-x-3 max-lg:gap-y-2 max-lg:p-4 max-lg:[&>td]:p-0 ${
                    idx % 2 === 0
                      ? "bg-white dark:bg-slate-900"
                      : "bg-slate-50/60 dark:bg-slate-800/40"
                  }`}
                >
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowDetailModal(true);
                      }}
                      className="text-left text-base font-bold text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue)] dark:text-cyan-300 dark:focus-visible:outline-[var(--cyan)]"
                    >
                      {order.nomor_spk}
                    </button>
                    <div className="mt-0.5 text-sm text-slate-600 dark:text-slate-300 lg:hidden">
                      {order.pelanggan_nama || "Pelanggan Umum"} · {order.total_item} item
                    </div>
                  </td>

                  <td className="px-3 py-4 text-base font-medium text-slate-900 dark:text-slate-100 max-lg:hidden">
                    {order.pelanggan_nama || "Pelanggan Umum"}
                  </td>
                  <td className="px-3 py-4 text-center max-lg:hidden">
                    <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-md bg-blue-100 px-2.5 text-sm font-bold tabular-nums text-blue-900 dark:bg-blue-950 dark:text-cyan-200">
                      {order.total_item}
                    </span>
                  </td>
                  <td className="px-3 py-4 lg:text-center max-lg:col-span-1">
                    <span
                      className={`inline-block rounded-md px-3 py-1 text-sm font-bold ${getPriorityColor(
                        order.prioritas,
                      )}`}
                    >
                      {order.prioritas}
                    </span>
                  </td>
                  <td className="px-3 py-4 lg:text-center max-lg:col-start-2 max-lg:row-start-1 max-lg:justify-self-end">
                    <span
                      className={`inline-block rounded-md border px-3 py-1 text-sm font-semibold ${getStatusColor(
                        order.status,
                      )}`}
                    >
                      {labelStatus(order.status)}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-center text-base text-slate-600 dark:text-slate-300 max-lg:col-span-1 max-lg:self-center max-lg:text-right">
                    {order.dibuat_pada
                      ? new Date(order.dibuat_pada).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "—"}
                  </td>
                  <td className="px-4 py-4 max-lg:col-span-2">
                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      {order.status === "PROSES" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateStatus(order.id, "SIAP_AMBIL")
                          }
                          className="rounded-lg bg-[var(--blue)] px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
                          title="Tandai siap diambil"
                        >
                          Siap Diambil
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowDetailModal(true);
                        }}
                        className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-semibold text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-800 dark:text-cyan-200 dark:hover:bg-slate-700"
                      >
                        Rincian
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePrintSPK(order)}
                        aria-label={`Cetak ${order.nomor_spk}`}
                        className="rounded-lg border border-slate-200 p-2 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                        title="Cetak SPK"
                      >
                        <PrinterIcon size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedOrder && (
        <SpkDetailModal
          order={selectedOrder}
          rollVariantsByItem={rollVariantsByItem}
          consumptionDrafts={consumptionDrafts}
          onClose={() => setShowDetailModal(false)}
          onUpdateItemStatus={handleUpdateItemStatus}
          onPatchDraft={patchConsumptionDraft}
          onPostConsumption={handlePostConsumption}
          onVoidConsumption={handleVoidConsumption}
          onUpdateOrderStatus={handleUpdateStatus}
          onEditCustomer={handleOpenCustomerEditor}
          onPrint={handlePrintSPK}
        />
      )}
      {showCustomerEditor && selectedOrder && (
        <div
          className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCustomerEditor(false);
          }}
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-3">
              Ubah Nama Pelanggan
            </h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 mb-2">
              Ketik nama bebas, atau pilih pelanggan terdaftar dari daftar.
            </p>
            <input
              list="spk-pelanggan-list"
              value={customerNameInput}
              onChange={(e) => setCustomerNameInput(e.target.value)}
              placeholder="Nama pelanggan"
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 mb-4"
              autoFocus
            />
            <datalist id="spk-pelanggan-list">
              {customerOptions.map((c) => (
                <option key={c.id} value={c.nama} />
              ))}
            </datalist>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCustomerEditor(false)}
                className="px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const nama = customerNameInput.trim();
                  const match = customerOptions.find((c) => c.nama === nama);
                  if (match) {
                    handleSaveCustomerName({ pelanggan_id: match.id });
                  } else {
                    handleSaveCustomerName({ pelanggan_nama_snapshot: nama });
                  }
                }}
                disabled={!customerNameInput.trim()}
                className="px-4 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold disabled:opacity-50"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
      <DialogKonfirmasi
        show={confirmState.show}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Ya, Lanjutkan"
        cancelText="Batal"
        onConfirm={() => { confirmState.onConfirm(); closeConfirm(); }}
        onCancel={closeConfirm}
        type={confirmState.type}
      />
    </div>
  );
}
