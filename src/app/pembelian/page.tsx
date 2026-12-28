"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import FormulirPembelian from "@/components/FormulirPembelian";
import JudulDaftar from "@/components/JudulDaftar";
import { CartIcon } from "@/components/icons/PageIcons";
import { CashIcon } from "@/components/icons/ContentIcons";
import TabelPembelian from "@/components/TabelPembelian";
import ModalTambahCepatVendor from "@/components/ModalTambahCepatVendor";
import ModalTambahCepatBarang from "@/components/ModalTambahCepatBarang";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import ToastNotifikasi, {
  NotificationToastProps,
} from "@/components/ToastNotifikasi";
import ModalBayarHutang from "@/components/ModalBayarHutang";
import ModalReturPembelian from "@/components/ModalReturPembelian";
import {
  createVendorAction,
  createMaterialAction,
  createPurchaseAction,
  updatePurchaseAction,
  getInitDataAction,
  getPurchasesAction,
  getMaterialsAction,
  getVendorsAction,
  getCategoriesAction,
  getSubcategoriesAction,
  getUnitsAction,
  voidPurchaseAction,
  createPurchaseReturnAction,
  revertPaymentAction,
  getDebtsAction,
  payDebtAction,
} from "./actions";
import { fetchSessionUser, getCachedSessionUser } from "@/lib/client-session";
import { useCachedData } from "@/lib/use-cached-data";

interface User {
  id: string;
  nama_pengguna: string;
  role: string;
}

type PurchasesInitData = {
  purchases: any[];
  materials: any[];
  vendors: any[];
  categories: any[];
  subcategories: any[];
  units: any[];
};

const EMPTY_INIT_DATA: PurchasesInitData = {
  purchases: [],
  materials: [],
  vendors: [],
  categories: [],
  subcategories: [],
  units: [],
};

export default function PurchasesPage() {
  const router = useRouter();
  const initialUser =
    typeof window !== "undefined"
      ? (getCachedSessionUser() as User | null)
      : null;
  const [currentUser, setCurrentUser] = useState<User | null>(initialUser);

  const {
    data: initData,
    isLoading: initLoading,
    error: galat,
    mutate: mutateInit,
  } = useCachedData<PurchasesInitData>("purchases-init", async () => {
    const data = await getInitDataAction();
    return {
      purchases: data.purchases || [],
      materials: data.materials || [],
      vendors: data.vendors || [],
      categories: data.categories || [],
      subcategories: data.subcategories || [],
      units: data.units || [],
    };
  });
  const safeInit = initData ?? EMPTY_INIT_DATA;
  const purchases = safeInit.purchases;
  const materials = safeInit.materials;
  const vendors = safeInit.vendors;
  const categories = safeInit.categories;
  const subcategories = safeInit.subcategories;
  const units = safeInit.units;
  const loading = initLoading;
  const [formulirTerbuka, setFormulirTerbuka] = useState(false);

  const patchInit = useCallback(
    (partial: Partial<PurchasesInitData>) => {
      void mutateInit(
        (prev) => ({
          ...(prev ?? EMPTY_INIT_DATA),
          ...partial,
        }),
        { revalidate: false },
      );
    },
    [mutateInit],
  );
  const setPurchases = useCallback<
    (next: any[] | ((prev: any[]) => any[])) => void
  >(
    (next) => {
      void mutateInit(
        (prev) => {
          const base = prev ?? EMPTY_INIT_DATA;
          const nextPurchases =
            typeof next === "function"
              ? (next as (p: any[]) => any[])(base.purchases)
              : next;
          return { ...base, purchases: nextPurchases };
        },
        { revalidate: false },
      );
    },
    [mutateInit],
  );
  const setMaterials = (m: any[]) => patchInit({ materials: m });
  const setVendors = (v: any[]) => patchInit({ vendors: v });
  const setCategories = (c: any[]) => patchInit({ categories: c });
  const setSubcategories = (s: any[]) => patchInit({ subcategories: s });
  const setUnits = (u: any[]) => patchInit({ units: u });
  const [editingPurchase, setEditingPurchase] = useState<any>(null);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [showPayDebtModal, setShowPayDebtModal] = useState(false);
  const [returPurchase, setReturPurchase] = useState<any>(null);
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    show: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: "warning" | "danger" | "info" | "purchases";
    onConfirm: () => void;
  } | null>(null);

  const formSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const user = await fetchSessionUser();
      if (cancelled) return;
      if (!user) {
        router.push("/auth/login");
        return;
      }
      setCurrentUser({
        id: user.id,
        nama_pengguna: user.nama_pengguna,
        role: user.role,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (formulirTerbuka) {
      formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [formulirTerbuka, editingPurchase]);

  const loadAllData = async () => {
    try {
      await mutateInit();
    } catch (error) {
      console.error("Error loading all data:", error);
    }
  };

  // Muat ulang hanya data yang berubah.
  const loadPurchases = async () => {
    try {
      const purchases = await getPurchasesAction();
      setPurchases(purchases || []);
    } catch (error) {
      console.error("Error loading purchases:", error);
    }
  };

  const loadMaterials = async () => {
    try {
      const list = await getMaterialsAction();
      setMaterials(list || []);
    } catch (error) {
      console.error("Error loading materials:", error);
    }
  };

  const loadVendors = async () => {
    try {
      const list = await getVendorsAction();
      setVendors(list || []);
    } catch (error) {
      console.error("Error loading vendors:", error);
    }
  };

  const loadCategories = async () => {
    try {
      const list = await getCategoriesAction();
      setCategories(list || []);
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  };

  const loadSubcategories = async () => {
    try {
      const list = await getSubcategoriesAction();
      setSubcategories(list || []);
    } catch (error) {
      console.error("Error loading subcategories:", error);
    }
  };

  const loadUnits = async () => {
    try {
      const list = await getUnitsAction();
      setUnits(list || []);
    } catch (error) {
      console.error("Error loading units:", error);
    }
  };

  const showMsg = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 3000);
  };

  const handleFormSuccess = async (message: string, updatedPurchase?: any) => {
    showMsg("success", message);

    // Perbarui baris yang diubah atau muat ulang daftar setelah penambahan.
    if (editingPurchase && updatedPurchase) {
      setPurchases((prev: any[]) =>
        prev.map((p) =>
          p.id === updatedPurchase.id ? { ...p, ...updatedPurchase } : p,
        ),
      );
    } else {
      await loadPurchases();
    }

    setEditingPurchase(null);

    setFormulirTerbuka(false);
    document.getElementById("purchases-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleEdit = (purchase: any) => {
    setEditingPurchase(purchase);
    setFormulirTerbuka(true);
  };

  const handleCancelEdit = () => {
    setEditingPurchase(null);
    setFormulirTerbuka(false);
  };

  const handleDelete = (purchase: any) => {
    setConfirmDialog({
      show: true,
      title: "Batalkan Pembelian",
      message: `Yakin ingin membatalkan pembelian "${
        purchase.nomor_faktur
      }"?\n\nVendor: ${
        purchase.vendor_name || "Tanpa Vendor"
      }\nTotal: Rp ${purchase.total_harga.toLocaleString(
        "id-ID",
      )}\n\nTindakan ini akan:\n- Menyimpan dokumen sebagai VOID, bukan menghapus permanen\n- Membuat jurnal pembalik stok dan menandai kas/buku besar sebagai VOID\n- Ditolak jika stok dari pembelian ini sudah terpakai atau tagihan sudah dilunasi\n\nJika ditolak, gunakan Retur atau Penyesuaian Stok atau batalkan transaksi penjualan terkait dulu.`,
      confirmText: "Ya, Batalkan",
      cancelText: "Batal",
      type: "danger",
      onConfirm: async () => {
        try {
          await voidPurchaseAction(
            purchase.id,
            "Pembelian dibatalkan dari Daftar Pembelian",
          );
          await loadPurchases();
          showMsg("success", "Pembelian berhasil dibatalkan.");
        } catch (error: any) {
          console.error("Error deleting purchase:", error);
          showMsg("error", error.message || "Gagal membatalkan pembelian");
        } finally {
          setConfirmDialog(null);
        }
      },
    });
  };

  const handleRevert = (purchase: any) => {
    setConfirmDialog({
      show: true,
      title: "Kembalikan ke Status TAGIHAN",
      message: `Yakin ingin mengembalikan pembelian "${
        purchase.nomor_faktur
      }" ke status TAGIHAN?\n\nVendor: ${
        purchase.vendor_name || "Tanpa Vendor"
      }\nTotal: Rp ${purchase.total_harga.toLocaleString(
        "id-ID",
      )}\n\nTindakan ini akan:\n- Mengubah status pembelian menjadi TAGIHAN\n- Menghapus semua catatan pembayaran tagihan\n- Menghapus catatan keuangan pembayaran\n- Menghitung ulang saldo dan laporan keuangan\n\nGunakan fitur ini jika salah memilih tagihan yang dibayar.`,
      confirmText: "Ya, Kembalikan ke TAGIHAN",
      cancelText: "Batal",
      type: "purchases",
      onConfirm: async () => {
        try {
          await revertPaymentAction(purchase.id);

          // Muat ulang status pembayaran.
          await loadPurchases();

          showMsg(
            "success",
            "Pembelian berhasil dikembalikan ke status TAGIHAN!",
          );
        } catch (error: any) {
          console.error("Error reverting purchase:", error);
          showMsg(
            "error",
            error.message || "Gagal mengembalikan status pembelian",
          );
        } finally {
          setConfirmDialog(null);
        }
      },
    });
  };

  const handleVendorAdded = async () => {
    showMsg("success", "Vendor berhasil ditambahkan!");
    await loadVendors();
  };

  const handleMaterialAdded = async () => {
    showMsg("success", "Barang berhasil ditambahkan!");
    await loadMaterials();
  };

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <JudulDaftar
        ikon={CartIcon}
        judul="Pembelian"
        keterangan="Riwayat pembelian barang dan pekerjaan maklon"
        aksi="Catat Pembelian"
        onClick={() => {
          if (formulirTerbuka) {
            formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          } else {
            setFormulirTerbuka(true);
          }
        }}
      />

      {formulirTerbuka && (
        <div ref={formSectionRef} className="scroll-mt-20 rounded-xl border border-blue-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
          <h2 className="mb-4 text-xl font-bold text-[var(--navy)] dark:text-slate-100">
            {editingPurchase ? "Ubah Pembelian" : "Catat Pembelian"}
          </h2>
          <FormulirPembelian
            key={editingPurchase ? editingPurchase.id : "new-purchase"}
            editData={editingPurchase}
            onSuccess={handleFormSuccess}
            onCancel={handleCancelEdit}
            materials={materials}
            vendors={vendors}
            onQuickAddVendor={() => setShowVendorModal(true)}
            onQuickAddMaterial={() => setShowMaterialModal(true)}
            showNotification={(type, message) => setNotice({ type, message })}
            onCreatePurchase={createPurchaseAction}
            onUpdatePurchase={updatePurchaseAction}
          />
        </div>

      )}

      <div id="purchases-table" className="scroll-mt-20">
        {galat && (
          <div role="alert" className="mb-3 rounded-lg bg-rose-50 p-3 text-rose-800 dark:bg-rose-950 dark:text-rose-200">
            Gagal memuat data pembelian.{" "}
            <button type="button" onClick={loadAllData} className="font-semibold underline">Coba Lagi</button>
          </div>
        )}
        {(!galat || purchases.length > 0) && (
          <TabelPembelian
            aksiTagihan={
              <button
                type="button"
                onClick={() => setShowPayDebtModal(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--blue)] px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
              >
                <CashIcon size={18} />
                Bayar Tagihan
              </button>
            }
            purchases={purchases}
            loading={loading && purchases.length === 0}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onRevert={handleRevert}
            onRetur={(purchase) => setReturPurchase(purchase)}
            onError={(msg) => showMsg("error", msg)}
          />
        )}
      </div>
      <ModalTambahCepatVendor
        show={showVendorModal}
        onClose={() => setShowVendorModal(false)}
        onSuccess={handleVendorAdded}
        showNotification={(type, message) => setNotice({ type, message })}
        onCreateVendor={createVendorAction}
      />

      <ModalTambahCepatBarang
        show={showMaterialModal}
        onClose={() => setShowMaterialModal(false)}
        onSuccess={handleMaterialAdded}
        categories={categories}
        subcategories={subcategories}
        units={units}
        showNotification={(type, message) => setNotice({ type, message })}
        onCreateMaterial={createMaterialAction}
      />

      <ModalBayarHutang
        isOpen={showPayDebtModal}
        onClose={() => setShowPayDebtModal(false)}
        onSuccess={() => {
          showMsg("success", "Pembayaran tagihan berhasil dicatat!");
          loadPurchases();
        }}
        currentUserId={currentUser?.id || null}
        onGetDebts={getDebtsAction}
        onPayDebt={payDebtAction}
      />

      <ModalReturPembelian
        open={!!returPurchase}
        purchase={
          returPurchase
            ? {
                id: returPurchase.id,
                nomor_faktur: returPurchase.nomor_faktur,
                nomor_pembelian: returPurchase.nomor_pembelian,
                items: (returPurchase.items || []).map((it: any) => ({
                  id: it.id,
                  barang_id: it.barang_id,
                  nama_barang: it.nama_barang || it.barang_id,
                  jumlah: Number(it.jumlah || 0),
                  nama_satuan: it.nama_satuan || "",
                  faktor_konversi: Number(it.faktor_konversi || 1),
                  harga_satuan: Number(it.harga_satuan || 0),
                })),
              }
            : null
        }
        onClose={() => setReturPurchase(null)}
        onSubmit={async ({ reason, items }) => {
          await createPurchaseReturnAction({
            purchase_id: returPurchase!.id,
            reason,
            actor_id: currentUser?.id || null,
            items,
          });
          showMsg("success", "Retur ke vendor berhasil dicatat");
          loadPurchases();
        }}
      />

      {confirmDialog && (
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

      {notice && (
        <ToastNotifikasi type={notice.type} message={notice.message} />
      )}
    </div>
  );
}
