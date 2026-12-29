"use client";

import { useState, useCallback, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import SuratJalanTable from "@/components/SuratJalanTable";
import SuratJalanModal, {
  type SuratJalanFormValue,
} from "@/components/SuratJalanModal";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import ToastNotifikasi, {
  type NotificationToastProps,
} from "@/components/ToastNotifikasi";
import {
  listSuratJalanAction,
  createSuratJalanAction,
  updateSuratJalanAction,
  updateSuratJalanStatusAction,
  deleteSuratJalanAction,
  getShopSettingsForSJAction,
  buildSJItemsFromSaleAction,
} from "./actions";
import { useCachedData } from "@/lib/use-cached-data";
import type {
  SuratJalan,
  SuratJalanStatus,
} from "@/lib/services/surat-jalan-service";
import { fetchSessionUser } from "@/lib/client-session";
import JudulDaftar from "@/components/JudulDaftar";
import { PurchaseOrderIcon } from "@/components/icons/PageIcons";

export default function SuratJalanPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromSaleId = searchParams?.get("from");

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<SuratJalan | null>(null);
  const [prefilledFromSale, setPrefilledFromSale] =
    useState<Partial<SuratJalanFormValue> | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);

  const showMsg = useCallback((type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 3000);
  }, []);

  useEffect(() => {
    void (async () => {
      const u = await fetchSessionUser();
      setCurrentUserId(u?.id ?? null);
    })();
  }, []);

  // Auto-open modal pre-filled when navigating from /pos with ?from=<saleId>
  useEffect(() => {
    if (!fromSaleId) return;
    void (async () => {
      try {
        const prefill = await buildSJItemsFromSaleAction(fromSaleId);
        setPrefilledFromSale({
          penjualan_id: prefill.penjualan_id,
          pelanggan_nama: prefill.pelanggan_nama || "",
          pelanggan_alamat: prefill.pelanggan_alamat || "",
          pelanggan_telepon: prefill.pelanggan_telepon || "",
          items: prefill.items.map((it) => ({
            nama_barang: it.nama_barang,
            keterangan: it.keterangan ?? "",
            ukuran: it.ukuran ?? "",
            qty: it.qty,
            satuan: it.satuan ?? "",
          })),
        });
        setEditTarget(null);
        setShowModal(true);
        // Strip the query param so refresh doesn't re-trigger
        router.replace("/surat-jalan");
      } catch (e: any) {
        showMsg("error", e?.message || "Gagal memuat data penjualan");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromSaleId]);

  const { data, isLoading, error: galatMuat, mutate } = useCachedData<SuratJalan[]>(
    "surat-jalan-list",
    async () => listSuratJalanAction(200),
  );
  const list = data ?? [];

  const handleSave = async (value: SuratJalanFormValue) => {
    try {
      if (editTarget) {
        await updateSuratJalanAction(editTarget.id, value);
        showMsg("success", `Surat jalan ${editTarget.nomor_sj} diperbarui`);
      } else {
        const res = await createSuratJalanAction({
          ...value,
          dibuat_oleh: currentUserId,
        });
        showMsg("success", `Surat jalan ${res.nomor_sj} dibuat`);
      }
      setShowModal(false);
      setEditTarget(null);
      setPrefilledFromSale(null);
      void mutate();
    } catch (e: any) {
      showMsg("error", e?.message || "Gagal menyimpan surat jalan");
    }
  };

  const handleAdvanceStatus = (sj: SuratJalan, next: SuratJalanStatus) => {
    const labels: Record<SuratJalanStatus, string> = {
      DRAFT: "DRAF",
      TERKIRIM: "TERKIRIM",
      DITERIMA: "DITERIMA",
      BATAL: "BATAL",
    };
    setConfirmDialog({
      title: `Ubah Status ke ${labels[next]}`,
      message:
        next === "TERKIRIM"
          ? `Tandai surat jalan ${sj.nomor_sj} sebagai sudah dikirim?\n\nSetelah ini, surat jalan tidak bisa diedit lagi.`
          : `Tandai surat jalan ${sj.nomor_sj} sebagai sudah diterima oleh penerima?`,
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await updateSuratJalanStatusAction({ id: sj.id, status: next });
          showMsg("success", `Status ${sj.nomor_sj} → ${labels[next]}`);
          void mutate();
        } catch (e: any) {
          showMsg("error", e?.message || "Gagal mengubah status");
        }
      },
    });
  };

  const handleDelete = (sj: SuratJalan) => {
    setConfirmDialog({
      title: "Hapus Surat Jalan",
      message: `Hapus permanen surat jalan ${sj.nomor_sj}?\n\nHanya SJ berstatus DRAF yang bisa dihapus.`,
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await deleteSuratJalanAction(sj.id);
          showMsg("success", `Surat jalan ${sj.nomor_sj} dihapus`);
          void mutate();
        } catch (e: any) {
          showMsg("error", e?.message || "Gagal menghapus surat jalan");
        }
      },
    });
  };

  const handlePreviewOrPrint = async (
    sj: SuratJalan,
    mode: "preview" | "print",
  ) => {
    try {
      const { generateSuratJalanHTML, printSuratJalan } =
        await import("@/lib/surat-jalan-print");
      const shop = await getShopSettingsForSJAction();
      const payload = {
        nomor_sj: sj.nomor_sj,
        tanggal: sj.tanggal,
        nomor_faktur: sj.nomor_faktur ?? null,
        pelanggan_nama: sj.pelanggan_nama ?? null,
        pelanggan_alamat: sj.pelanggan_alamat ?? null,
        pelanggan_telepon: sj.pelanggan_telepon ?? null,
        nomor_kendaraan: sj.nomor_kendaraan ?? null,
        pengirim_nama: sj.pengirim_nama ?? null,
        catatan: sj.catatan ?? null,
        diterima_oleh: sj.diterima_oleh ?? null,
        items: (sj.items ?? []).map((it) => ({
          nama_barang: it.nama_barang,
          keterangan: it.keterangan ?? null,
          ukuran: it.ukuran ?? null,
          qty: Number(it.qty) || 0,
          satuan: it.satuan ?? null,
        })),
        shop,
      };
      if (mode === "print") {
        const ok = await printSuratJalan(payload);
        if (!ok)
          showMsg("error", "Tidak bisa membuka jendela cetak. Izinkan pop-up.");
      } else {
        const { preparePrintHtml } = await import("@/lib/print-embed-client");
        const html = await preparePrintHtml(generateSuratJalanHTML(payload));
        window.dispatchEvent(
          new CustomEvent("gemi:preview-faktur", {
            detail: {
              html,
              title: `Surat Jalan ${sj.nomor_sj}`,
              orientation: "portrait",
            },
          }),
        );
      }
    } catch (e: any) {
      showMsg("error", e?.message || "Gagal menyiapkan surat jalan");
    }
  };

  return (
    <>
      <div className="space-y-6">
        <JudulDaftar
          ikon={PurchaseOrderIcon}
          judul="Surat Jalan"
          keterangan="Dokumen pengantar barang dari toko ke pelanggan"
          aksi="Buat Surat Jalan"
          onClick={() => {
            setEditTarget(null);
            setShowModal(true);
          }}
        />
        {galatMuat && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
          >
            Gagal memuat data surat jalan.{" "}
            <button type="button" onClick={() => void mutate()} className="font-semibold underline">
              Coba Lagi
            </button>
          </div>
        )}
        {(!galatMuat || list.length > 0) && (
          <SuratJalanTable
            data={list}
            loading={isLoading && list.length === 0}
            onPreview={(sj) => handlePreviewOrPrint(sj, "preview")}
            onPrint={(sj) => handlePreviewOrPrint(sj, "print")}
            onEdit={(sj) => {
              setEditTarget(sj);
              setShowModal(true);
            }}
            onDelete={handleDelete}
            onAdvanceStatus={handleAdvanceStatus}
          />
        )}
      </div>

      <SuratJalanModal
        show={showModal}
        isEditing={editTarget !== null}
        initialValue={
          editTarget
            ? {
                penjualan_id: editTarget.penjualan_id,
                pelanggan_nama: editTarget.pelanggan_nama,
                pelanggan_alamat: editTarget.pelanggan_alamat,
                pelanggan_telepon: editTarget.pelanggan_telepon,
                tanggal: editTarget.tanggal,
                nomor_kendaraan: editTarget.nomor_kendaraan,
                pengirim_nama: editTarget.pengirim_nama,
                catatan: editTarget.catatan,
                items: (editTarget.items ?? []).map((it) => ({
                  nama_barang: it.nama_barang,
                  keterangan: it.keterangan ?? "",
                  ukuran: it.ukuran ?? "",
                  qty: Number(it.qty) || 0,
                  satuan: it.satuan ?? "",
                })),
              }
            : prefilledFromSale
        }
        onClose={() => {
          setShowModal(false);
          setEditTarget(null);
          setPrefilledFromSale(null);
        }}
        onSave={handleSave}
        onShowMessage={showMsg}
      />

      {confirmDialog && (
        <DialogKonfirmasi
          show={true}
          title={confirmDialog.title}
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
          type="pos"
        />
      )}

      {notice && (
        <ToastNotifikasi type={notice.type} message={notice.message} />
      )}
    </>
  );
}
