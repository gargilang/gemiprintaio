"use client";

import { useEffect, useRef, useState } from "react";
import { useCachedData } from "@/lib/use-cached-data";
import JudulDaftar from "@/components/JudulDaftar";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import ModalFormShell from "@/components/ModalFormShell";
import { QuotationIcon } from "@/components/icons/PageIcons";
import { TutupIcon } from "@/components/icons/ContentIcons";
import {
  mapPenawaranItemKeFaktur,
  catatanUntukPihakLuar,
} from "@/lib/dokumen-item-display";
import {
  generateFakturHTML,
  patchQuotationHTML,
} from "@/lib/faktur-print";
import { preparePrintHtml } from "@/lib/print-embed-client";
import { openPrintDocument } from "@/lib/print-fonts";
import {
  convertQuotationToSaleAction,
  createQuotationAction,
  deleteQuotationDraftAction,
  getPenawaranInitAction,
  updateQuotationAction,
  updateQuotationStatusAction,
} from "./actions";
import FormulirPenawaran, {
  type PayloadPenawaran,
} from "./FormulirPenawaran";
import TabelPenawaran, { type QuotationRowData } from "./TabelPenawaran";

const rupiah = (value: number) =>
  "Rp " + new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(value || 0));

const initial = { quotations: [], customers: [], materials: [], shop: null };

export default function PenawaranPage() {
  const {
    data: rawData,
    isLoading,
    error: galatMuat,
    mutate,
  } = useCachedData<any>("penawaran-init", getPenawaranInitAction);
  const data = rawData ?? initial;
  const loading = isLoading && !rawData;
  const reload = async () => {
    await mutate();
  };

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    tipe: "sukses" | "galat";
    pesan: string;
  } | null>(null);
  const [editorTerbuka, setEditorTerbuka] = useState(false);
  const [editingQuote, setEditingQuote] = useState<QuotationRowData | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const [confirmState, setConfirmState] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: "warning" | "danger" | "info";
    onConfirm: () => void;
  }>({ show: false, title: "", message: "", type: "danger", onConfirm: () => {} });
  const closeConfirm = () => setConfirmState((s) => ({ ...s, show: false }));

  const [convertTarget, setConvertTarget] = useState<QuotationRowData | null>(null);
  const [convertError, setConvertError] = useState("");
  const [convertForm, setConvertForm] = useState({
    metode_pembayaran: "NET30" as "CASH" | "TRANSFER" | "NET30",
    jumlah_dibayar: 0,
    tanggal: "",
  });

  useEffect(() => {
    if (editorTerbuka) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [editorTerbuka, editingQuote]);

  function bukaBuatBaru() {
    setEditingQuote(null);
    setEditorTerbuka(true);
  }

  function bukaUbah(quote: QuotationRowData) {
    if (
      quote.status === "CONVERTED" ||
      quote.status === "CANCELLED" ||
      quote.status === "EXPIRED"
    ) {
      return;
    }
    setEditingQuote(quote);
    setEditorTerbuka(true);
  }

  function tutupEditor() {
    setEditingQuote(null);
    setEditorTerbuka(false);
  }

  async function simpanPenawaran(payload: PayloadPenawaran) {
    setSaving(true);
    try {
      if (editingQuote) {
        await updateQuotationAction(editingQuote.id, payload);
        setNotice({
          tipe: "sukses",
          pesan: `Penawaran ${editingQuote.nomor_penawaran} diperbarui.`,
        });
      } else {
        await createQuotationAction(payload);
        setNotice({ tipe: "sukses", pesan: "Penawaran tersimpan." });
      }
      tutupEditor();
      await reload();
    } finally {
      setSaving(false);
    }
  }

  function bukaKonversi(quote: QuotationRowData) {
    if (
      quote.status === "CONVERTED" ||
      quote.status === "CANCELLED" ||
      quote.status === "EXPIRED"
    ) {
      return;
    }
    setConvertError("");
    setConvertTarget(quote);
    setConvertForm({
      metode_pembayaran: "NET30",
      jumlah_dibayar: 0,
      tanggal: new Date().toISOString().slice(0, 10),
    });
  }

  async function konfirmasiKonversi() {
    if (!convertTarget) return;
    setSaving(true);
    setConvertError("");
    try {
      await convertQuotationToSaleAction(convertTarget.id, {
        metode_pembayaran: convertForm.metode_pembayaran,
        jumlah_dibayar: Number(convertForm.jumlah_dibayar || 0),
        jumlah_kembalian: 0,
        tanggal: convertForm.tanggal || undefined,
      });
      setNotice({
        tipe: "sukses",
        pesan: `Penawaran ${convertTarget.nomor_penawaran} dikonversi ke faktur penjualan.`,
      });
      setConvertTarget(null);
      await reload();
    } catch (error) {
      setConvertError(
        error instanceof Error ? error.message : "Gagal mengonversi penawaran."
      );
    } finally {
      setSaving(false);
    }
  }

  async function tandaiDiterima(quote: QuotationRowData) {
    setSaving(true);
    try {
      await updateQuotationStatusAction(quote.id, "ACCEPTED");
      setNotice({
        tipe: "sukses",
        pesan: `Penawaran ${quote.nomor_penawaran} ditandai diterima.`,
      });
      await reload();
    } catch (error) {
      setNotice({
        tipe: "galat",
        pesan:
          error instanceof Error ? error.message : "Gagal mengubah status penawaran.",
      });
    } finally {
      setSaving(false);
    }
  }

  function konfirmasiHapus(quote: QuotationRowData) {
    setConfirmState({
      show: true,
      title: "Hapus Draf Penawaran",
      message: `Hapus draf ${quote.nomor_penawaran}?\nTindakan ini tidak bisa dibatalkan.`,
      type: "danger",
      onConfirm: async () => {
        setSaving(true);
        try {
          await deleteQuotationDraftAction(quote.id);
          if (editingQuote?.id === quote.id) tutupEditor();
          setNotice({
            tipe: "sukses",
            pesan: `Draf ${quote.nomor_penawaran} dihapus.`,
          });
          await reload();
        } catch (error) {
          setNotice({
            tipe: "galat",
            pesan:
              error instanceof Error ? error.message : "Gagal menghapus draf.",
          });
        } finally {
          setSaving(false);
        }
      },
    });
  }

  async function cetakPenawaran(quote: QuotationRowData) {
    try {
      const html = patchQuotationHTML(
        generateFakturHTML({
          nomor_faktur: quote.nomor_penawaran,
          tanggal: quote.tanggal || new Date().toISOString(),
          pelanggan_nama: quote.pelanggan_nama_snapshot || "Pelanggan Umum",
          pelanggan_detail: quote.pelanggan_kota
            ? [String(quote.pelanggan_kota)]
            : undefined,
          items: (quote.items || []).map((item) =>
            mapPenawaranItemKeFaktur({
              ...item,
              nama_satuan: item.nama_satuan || "",
              barang_nama: item.barang_nama || item.barang_id,
            })
          ),
          total: Number(quote.total_jumlah || 0),
          bayar: 0,
          sisa: 0,
          catatan: catatanUntukPihakLuar(quote.catatan) || undefined,
          shop: {
            ...data.shop,
            catatan_faktur:
              "Penawaran ini berlaku 7 hari sejak tanggal tertera. Harga dapat berubah sewaktu-waktu.",
          },
        })
      );
      const ready = await preparePrintHtml(html);
      openPrintDocument(ready, "Cetak Penawaran");
    } catch (error) {
      console.error("printQuote error:", error);
      setNotice({ tipe: "galat", pesan: "Gagal menyiapkan dokumen cetak." });
    }
  }

  return (
    <div className="space-y-6">
      <JudulDaftar
        ikon={QuotationIcon}
        judul="Penawaran"
        keterangan="Kelola harga yang diajukan kepada pelanggan"
        aksi="Buat Penawaran"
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
          <FormulirPenawaran
            key={editingQuote ? editingQuote.id : "penawaran-baru"}
            editData={editingQuote}
            customers={data.customers || []}
            materials={data.materials || []}
            saving={saving}
            onSubmit={simpanPenawaran}
            onCancel={tutupEditor}
          />
        </div>
      )}

      {galatMuat && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
        >
          Gagal memuat data penawaran.{" "}
          <button
            type="button"
            onClick={reload}
            className="font-semibold underline"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {(!galatMuat || (data.quotations || []).length > 0) && (
        <TabelPenawaran
          quotations={data.quotations || []}
          loading={loading}
          saving={saving}
          onEdit={bukaUbah}
          onPrint={cetakPenawaran}
          onAccept={tandaiDiterima}
          onConvert={bukaKonversi}
          onDelete={konfirmasiHapus}
        />
      )}

      <ModalFormShell
        open={Boolean(convertTarget)}
        onClose={() => {
          if (!saving) setConvertTarget(null);
        }}
        allowDismiss={!saving}
        maxWidthClass="max-w-md"
        header={
          <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] px-5 py-4 text-white dark:border-slate-700">
            <h2 className="text-lg font-bold">
              Konversi {convertTarget?.nomor_penawaran}
            </h2>
            <button
              type="button"
              aria-label="Tutup dialog"
              disabled={saving}
              onClick={() => setConvertTarget(null)}
              className="rounded-lg p-1.5 text-white/90 hover:bg-white/15 disabled:opacity-50"
            >
              <TutupIcon size={18} />
            </button>
          </div>
        }
        footer={
          <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-700 dark:bg-slate-800/60">
            <button
              type="button"
              disabled={saving}
              onClick={() => setConvertTarget(null)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={konfirmasiKonversi}
              className="rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
            >
              {saving ? "Mengonversi..." : "Konversi"}
            </button>
          </div>
        }
      >
        <div className="space-y-4 p-5 text-sm">
          {convertError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
            >
              {convertError}
            </div>
          )}
          <div className="flex items-center justify-between rounded-lg bg-blue-50 p-3 dark:bg-blue-950/40">
            <span className="text-slate-700 dark:text-slate-300">Total faktur</span>
            <span className="text-base font-bold tabular-nums text-[var(--navy)] dark:text-cyan-200">
              {rupiah(Number(convertTarget?.total_jumlah || 0))}
            </span>
          </div>
          <label className="block space-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Tanggal faktur
            </span>
            <input
              type="date"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:[color-scheme:dark] dark:focus:ring-[var(--cyan)]"
              value={convertForm.tanggal}
              onChange={(e) =>
                setConvertForm((prev) => ({ ...prev, tanggal: e.target.value }))
              }
            />
          </label>
          <label className="block space-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Metode bayar
            </span>
            <select
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              value={convertForm.metode_pembayaran}
              onChange={(e) =>
                setConvertForm((prev) => ({
                  ...prev,
                  metode_pembayaran: e.target.value as "CASH" | "TRANSFER" | "NET30",
                }))
              }
            >
              <option value="CASH">CASH (lunas)</option>
              <option value="TRANSFER">TRANSFER (lunas)</option>
              <option value="NET30">NET30 (jadi piutang)</option>
            </select>
          </label>
          {convertForm.metode_pembayaran === "NET30" && (
            <label className="block space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                DP (opsional)
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
                value={convertForm.jumlah_dibayar || ""}
                onChange={(e) =>
                  setConvertForm((prev) => ({
                    ...prev,
                    jumlah_dibayar: Number(e.target.value || 0),
                  }))
                }
              />
            </label>
          )}
          <p className="text-xs text-slate-600 dark:text-slate-400">
            CASH/TRANSFER: penjualan langsung lunas, masuk kas. NET30: tagihan jatuh ke piutang.
          </p>
        </div>
      </ModalFormShell>

      <DialogKonfirmasi
        show={confirmState.show}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Ya, Hapus"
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
