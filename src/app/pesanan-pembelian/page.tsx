"use client";

import { useEffect, useRef, useState } from "react";
import { useCachedData } from "@/lib/use-cached-data";
import JudulDaftar from "@/components/JudulDaftar";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import { PurchaseOrderFlowIcon } from "@/components/icons/PageIcons";
import { TutupIcon } from "@/components/icons/ContentIcons";
import { mapPoItemKeFaktur } from "@/lib/dokumen-item-display";
import { printPurchaseOrder } from "@/lib/faktur-print";
import {
  createPurchaseOrderAction,
  deletePurchaseOrderDraftAction,
  getPurchaseOrdersInitAction,
  receivePurchaseOrderAction,
  updatePurchaseOrderAction,
  updatePurchaseOrderStatusAction,
} from "./actions";
import FormulirPo, { type PayloadPo } from "./FormulirPo";
import ModalTerimaPo, {
  type PoRowData,
  type ReceiveSubmitData,
} from "./ModalTerimaPo";
import TabelPo, { normalisasiStatusPo } from "./TabelPo";

const initial = { purchaseOrders: [], materials: [], vendors: [], shop: null };

export default function PurchaseOrdersPage() {
  const {
    data: rawData,
    isLoading,
    error: galatMuat,
    mutate,
  } = useCachedData<any>("purchase-orders-init", getPurchaseOrdersInitAction);
  const data = rawData ?? initial;
  const loading = isLoading && !rawData;
  const reload = async () => {
    await mutate();
  };

  // Paksa revalidasi sekali saat mount agar draf baru dari Beranda langsung muncul.
  useEffect(() => {
    void mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    tipe: "sukses" | "galat";
    pesan: string;
  } | null>(null);
  const [editorTerbuka, setEditorTerbuka] = useState(false);
  const [editingPo, setEditingPo] = useState<PoRowData | null>(null);
  const [receiveTarget, setReceiveTarget] = useState<PoRowData | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const [confirmState, setConfirmState] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: "warning" | "danger" | "info";
    onConfirm: () => void;
  }>({ show: false, title: "", message: "", type: "warning", onConfirm: () => {} });
  const closeConfirm = () => setConfirmState((s) => ({ ...s, show: false }));

  useEffect(() => {
    if (editorTerbuka) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [editorTerbuka, editingPo]);

  function bukaBuatBaru() {
    setEditingPo(null);
    setEditorTerbuka(true);
  }

  function bukaUbah(po: PoRowData) {
    if (normalisasiStatusPo(po.status) !== "DRAFT") return;
    setEditingPo(po);
    setEditorTerbuka(true);
  }

  function tutupEditor() {
    setEditingPo(null);
    setEditorTerbuka(false);
  }

  async function simpanPo(payload: PayloadPo) {
    setSaving(true);
    try {
      if (editingPo) {
        await updatePurchaseOrderAction(editingPo.id, payload);
        setNotice({
          tipe: "sukses",
          pesan: `Draf pesanan ${editingPo.nomor_po} diperbarui.`,
        });
      } else {
        await createPurchaseOrderAction(payload);
        setNotice({ tipe: "sukses", pesan: "Pesanan pembelian tersimpan." });
      }
      tutupEditor();
      await reload();
    } finally {
      setSaving(false);
    }
  }

  function konfirmasiTerima(snapshot: ReceiveSubmitData) {
    setConfirmState({
      show: true,
      title: "Posting Penerimaan Pesanan",
      message: `Posting penerimaan pesanan pembelian ${snapshot.po.nomor_po}?\nIni akan membuat pembelian dan menambah stok.`,
      type: "warning",
      onConfirm: async () => {
        setSaving(true);
        try {
          await receivePurchaseOrderAction({
            purchase_order_id: snapshot.po.id,
            metode_pembayaran: snapshot.metode_pembayaran,
            jumlah_dibayar:
              snapshot.metode_pembayaran === "NET30"
                ? snapshot.jumlah_dibayar
                : undefined,
            tanggal: snapshot.tanggal,
            items: snapshot.lines,
          });
          setReceiveTarget(null);
          setNotice({
            tipe: "sukses",
            pesan: `Penerimaan ${snapshot.po.nomor_po} masuk ke pembelian.`,
          });
          await reload();
        } catch (error) {
          setNotice({
            tipe: "galat",
            pesan: error instanceof Error ? error.message : "Gagal menerima pesanan.",
          });
        } finally {
          setSaving(false);
        }
      },
    });
  }

  function konfirmasiHapus(po: PoRowData) {
    setConfirmState({
      show: true,
      title: "Hapus Draf Pesanan",
      message: `Hapus draf ${po.nomor_po}?\nTindakan ini tidak bisa dibatalkan.`,
      type: "danger",
      onConfirm: async () => {
        setSaving(true);
        try {
          await deletePurchaseOrderDraftAction(po.id);
          if (editingPo?.id === po.id) tutupEditor();
          setNotice({ tipe: "sukses", pesan: `Draf ${po.nomor_po} dihapus.` });
          await reload();
        } catch (error) {
          setNotice({
            tipe: "galat",
            pesan: error instanceof Error ? error.message : "Gagal menghapus draf.",
          });
        } finally {
          setSaving(false);
        }
      },
    });
  }

  async function tandaiDipesan(po: PoRowData) {
    setSaving(true);
    try {
      await updatePurchaseOrderStatusAction(po.id, "SENT");
      setNotice({
        tipe: "sukses",
        pesan: `Pesanan ${po.nomor_po} ditandai dipesan.`,
      });
      await reload();
    } catch (error) {
      setNotice({
        tipe: "galat",
        pesan: error instanceof Error ? error.message : "Gagal memperbarui status.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function cetakPo(po: PoRowData) {
    const vendor = (data.vendors || []).find((v: any) => v.id === po.vendor_id);
    try {
      await printPurchaseOrder({
        nomor_po: po.nomor_po,
        tanggal: po.tanggal || new Date().toISOString(),
        expected_date: po.expected_date || undefined,
        vendor_nama:
          vendor?.nama_perusahaan || po.vendor_name || po.vendor_id || "Vendor",
        items: (po.items || []).map((item) =>
          mapPoItemKeFaktur({
            ...item,
            nama_satuan: item.nama_satuan || "",
            barang_nama: item.barang_nama || item.barang_id,
          })
        ),
        total: Number(po.total_jumlah || 0),
        catatan: po.catatan || undefined,
        shop: data.shop,
      });
    } catch (error) {
      console.error("printPo error:", error);
      setNotice({ tipe: "galat", pesan: "Gagal menyiapkan dokumen cetak." });
    }
  }

  return (
    <div className="space-y-6">
      <JudulDaftar
        ikon={PurchaseOrderFlowIcon}
        judul="Pesanan Pembelian"
        keterangan="Buat draf, kirim ke vendor, dan catat penerimaan barang"
        aksi="Buat Pesanan"
        onClick={bukaBuatBaru}
      />

      {notice && (
        <div
          role={notice.tipe === "galat" ? "alert" : "status"}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            notice.tipe === "galat"
              ? "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
              : "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
          }`}
        >
          <span>{notice.pesan}</span>
          <button
            type="button"
            aria-label="Tutup pemberitahuan"
            onClick={() => setNotice(null)}
            className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <TutupIcon size={16} />
          </button>
        </div>
      )}

      {editorTerbuka && (
        <div
          ref={formRef}
          className="scroll-mt-20 rounded-xl border border-blue-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6"
        >
          <FormulirPo
            key={editingPo ? editingPo.id : "po-baru"}
            editData={editingPo}
            vendors={data.vendors || []}
            materials={data.materials || []}
            saving={saving}
            onSubmit={simpanPo}
            onCancel={tutupEditor}
          />
        </div>
      )}

      {galatMuat && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
        >
          Gagal memuat data pesanan pembelian.{" "}
          <button type="button" onClick={reload} className="font-semibold underline">
            Coba Lagi
          </button>
        </div>
      )}

      {(!galatMuat || (data.purchaseOrders || []).length > 0) && (
        <TabelPo
          purchaseOrders={data.purchaseOrders || []}
          loading={loading}
          saving={saving}
          onEdit={bukaUbah}
          onPrint={cetakPo}
          onMarkSent={tandaiDipesan}
          onReceive={(po) => setReceiveTarget(po)}
          onDelete={konfirmasiHapus}
        />
      )}

      <ModalTerimaPo
        key={receiveTarget?.id ?? "tutup"}
        po={receiveTarget}
        saving={saving}
        onClose={() => setReceiveTarget(null)}
        onRequestConfirm={konfirmasiTerima}
      />

      <DialogKonfirmasi
        show={confirmState.show}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Ya, Lanjutkan"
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
