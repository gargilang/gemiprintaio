"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import JudulDaftar from "@/components/JudulDaftar";
import ModalFormShell from "@/components/ModalFormShell";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import { PurchaseReturnIcon } from "@/components/icons/PageIcons";
import { SearchIcon, TutupIcon } from "@/components/icons/ContentIcons";
import { useCachedData } from "@/lib/use-cached-data";
import {
  createPurchaseReturnAction,
  getPurchaseReturnInitAction,
} from "./actions";

interface PurchaseItem {
  id: string;
  barang_id?: string;
  nama_barang?: string;
  jumlah: number;
  nama_satuan?: string;
}

interface PurchaseOption {
  id: string;
  nomor_pembelian?: string;
  nomor_faktur?: string;
  vendor_name?: string | null;
  total_harga?: number;
  total_jumlah?: number;
  items?: PurchaseItem[];
}

interface ReturnItemRow {
  id?: string;
  nama_barang?: string;
  qty?: number;
  nama_satuan?: string;
}

interface ReturnRow {
  id: string;
  nomor_retur: string;
  tanggal?: string | null;
  dibuat_pada?: string | null;
  pembelian_id: string;
  total_retur: number;
  debt_reduction: number;
  refund_amount: number;
  alasan?: string | null;
  catatan?: string | null;
  vendor_name?: string | null;
  items?: ReturnItemRow[];
  source?: {
    id?: string;
    nomor_pembelian?: string;
    nomor_faktur?: string;
    vendor_name?: string | null;
  } | null;
}

interface ReturnInitPayload {
  purchases: PurchaseOption[];
  returns: ReturnRow[];
}

const rupiah = (value: number) =>
  "Rp " + new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(value || 0));

function formatTanggal(raw?: string | null) {
  if (!raw) return "—";
  const bagian = String(raw).slice(0, 10).split("-").map(Number);
  if (bagian.length !== 3 || bagian.some((n) => !n)) return String(raw);
  return new Date(bagian[0], bagian[1] - 1, bagian[2]).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const initial: ReturnInitPayload = { purchases: [], returns: [] };

export default function PurchaseReturnsPage() {
  const {
    data: rawData,
    isLoading,
    error,
    mutate,
  } = useCachedData<ReturnInitPayload>(
    "purchase-returns-init",
    getPurchaseReturnInitAction
  );
  const data = rawData ?? initial;
  const loading = isLoading && !rawData;
  const reload = async () => {
    await mutate();
  };

  const [cari, setCari] = useState("");
  const [awal, setAwal] = useState("");
  const [akhir, setAkhir] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [bukaModal, setBukaModal] = useState(false);
  const [purchaseId, setPurchaseId] = useState("");
  const [qtyByItem, setQtyByItem] = useState<Record<string, string>>({});
  const [reason, setReason] = useState("");
  const [galatForm, setGalatForm] = useState("");
  const [notice, setNotice] = useState<{
    pesan: string;
    jenis: "sukses" | "galat";
  } | null>(null);
  const [saving, setSaving] = useState(false);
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
    type: "warning",
    onConfirm: () => {},
  });
  const closeConfirm = () => setConfirmState((s) => ({ ...s, show: false }));

  const purchaseById = useMemo(
    () => new Map(data.purchases.map((p) => [p.id, p])),
    [data.purchases]
  );

  const purchase = useMemo(
    () => purchaseById.get(purchaseId),
    [purchaseById, purchaseId]
  );

  const enrichedReturns = useMemo(
    () =>
      data.returns.map((r) => {
        const ref = purchaseById.get(r.pembelian_id);
        return {
          ...r,
          tanggalTampil: r.tanggal || r.dibuat_pada || null,
          vendorTampil: r.vendor_name || r.source?.vendor_name || ref?.vendor_name || "Tanpa Vendor",
        };
      }),
    [data.returns, purchaseById]
  );

  const filteredReturns = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    return enrichedReturns.filter((r) => {
      const tgl = r.tanggalTampil ? String(r.tanggalTampil).slice(0, 10) : "";
      if ((awal && (!tgl || tgl < awal)) || (akhir && (!tgl || tgl > akhir))) {
        return false;
      }
      if (!kata) return true;
      return [
        r.nomor_retur,
        r.pembelian_id,
        r.vendorTampil,
        r.source?.nomor_pembelian,
        r.source?.nomor_faktur,
        r.alasan,
        r.catatan,
      ].some((v) => String(v || "").toLowerCase().includes(kata));
    });
  }, [enrichedReturns, cari, awal, akhir]);

  const ringkasan = useMemo(
    () =>
      filteredReturns.reduce(
        (acc, r) => ({
          retur: acc.retur + Number(r.total_retur || 0),
          hutang: acc.hutang + Number(r.debt_reduction || 0),
          refund: acc.refund + Number(r.refund_amount || 0),
        }),
        { retur: 0, hutang: 0, refund: 0 }
      ),
    [filteredReturns]
  );

  const filterAktif = Boolean(cari.trim() || awal || akhir);

  function submit() {
    setGalatForm("");
    if (!purchaseId || !purchase) {
      setGalatForm("Pilih pembelian asal, jumlah barang, dan alasan retur.");
      return;
    }
    const items = purchase.items || [];
    const lines: Array<{ item_pembelian_id: string; qty: number }> = [];
    for (const item of items) {
      const raw = qtyByItem[item.id];
      if (!raw || raw.trim() === "") continue;
      const qty = Number(raw);
      if (!Number.isFinite(qty) || qty < 0) {
        setGalatForm(`Jumlah retur ${item.nama_barang || item.barang_id} tidak valid.`);
        return;
      }
      if (qty > Number(item.jumlah || 0) + 0.000001) {
        setGalatForm(
          `Jumlah retur ${item.nama_barang || item.barang_id} melebihi batas (${item.jumlah} ${item.nama_satuan || ""}).`
        );
        return;
      }
      if (qty > 0) lines.push({ item_pembelian_id: item.id, qty });
    }
    if (lines.length === 0 || !reason.trim()) {
      setGalatForm("Pilih pembelian asal, jumlah barang, dan alasan retur.");
      return;
    }

    setConfirmState({
      show: true,
      title: "Posting Retur Pembelian",
      message:
        "Posting retur pembelian?\nStok akan berkurang, hutang dikurangi lebih dulu, dan pengembalian uang dicatat jika sudah terbayar.",
      type: "warning",
      onConfirm: async () => {
        setSaving(true);
        try {
          await createPurchaseReturnAction({
            purchase_id: purchaseId,
            reason,
            items: lines,
          });
          setPurchaseId("");
          setQtyByItem({});
          setReason("");
          setGalatForm("");
          setBukaModal(false);
          setNotice({
            pesan: "Retur pembelian berhasil diposting.",
            jenis: "sukses",
          });
          await reload();
        } catch (err) {
          setGalatForm(
            err instanceof Error ? err.message : "Gagal menyimpan retur pembelian."
          );
        } finally {
          setSaving(false);
        }
      },
    });
  }

  const gayaTanggal =
    "block min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:[color-scheme:dark] dark:focus:ring-[var(--cyan)]";

  return (
    <div className="space-y-6">
      <JudulDaftar
        ikon={PurchaseReturnIcon}
        judul="Retur Pembelian"
        keterangan="Stok berkurang, hutang dikurangi lebih dulu, pengembalian uang vendor dicatat ke kas"
        aksi="Buat Retur"
        onClick={() => {
          setGalatForm("");
          setBukaModal(true);
        }}
      />

      {notice && (
        <div
          role={notice.jenis === "galat" ? "alert" : "status"}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            notice.jenis === "sukses"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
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

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
        >
          Gagal memuat data retur pembelian.{" "}
          <button type="button" onClick={reload} className="font-semibold underline">
            Coba Lagi
          </button>
        </div>
      )}

      <div className="space-y-3 rounded-xl border border-blue-100 bg-white p-4 text-sm text-[var(--navy)] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              aria-label="Dari tanggal"
              className={gayaTanggal}
              max={akhir || undefined}
              value={awal}
              onChange={(e) => setAwal(e.target.value)}
            />
            <span aria-hidden>–</span>
            <input
              type="date"
              aria-label="Sampai tanggal"
              className={gayaTanggal}
              min={awal || undefined}
              value={akhir}
              onChange={(e) => setAkhir(e.target.value)}
            />
          </div>

          <label className="relative w-full sm:w-80">
            <SearchIcon
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
            />
            <input
              type="search"
              aria-label="Cari retur pembelian"
              placeholder="Cari nomor retur, pembelian, vendor, alasan..."
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Ringkasan {filterAktif ? "hasil filter aktif" : "seluruh data termuat"} ({filteredReturns.length} retur)
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              <span className="text-slate-600 dark:text-slate-300">Nilai Retur: </span>
              <strong className="tabular-nums">{rupiah(ringkasan.retur)}</strong>
            </span>
            <span>
              <span className="text-slate-600 dark:text-slate-300">Pengurangan Hutang: </span>
              <strong className="tabular-nums text-[var(--blue)] dark:text-[var(--cyan)]">
                {rupiah(ringkasan.hutang)}
              </strong>
            </span>
            <span>
              <span className="text-slate-600 dark:text-slate-300">Pengembalian Uang: </span>
              <strong className="tabular-nums text-emerald-700 dark:text-emerald-300">
                {rupiah(ringkasan.refund)}
              </strong>
            </span>
          </div>
        </div>
      </div>

      <div className="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <table
          aria-label="Daftar Retur Pembelian"
          className="w-full table-fixed text-left max-lg:block"
        >
          <thead className="sticky top-0 z-10 bg-[var(--navy)] text-sm text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:block">
            <tr className="max-lg:flex max-lg:justify-between max-lg:px-3 max-lg:[&>th]:w-auto">
              <th scope="col" className="w-[17%] px-4 py-3 max-lg:sr-only">
                No. Retur
              </th>
              <th scope="col" className="w-[12%] px-2 py-3">
                Tanggal
              </th>
              <th scope="col" className="w-[17%] px-2 py-3 max-lg:sr-only">
                Pembelian Asal
              </th>
              <th scope="col" className="w-[16%] px-2 py-3 max-lg:sr-only">
                Vendor
              </th>
              <th scope="col" className="px-2 py-3 max-lg:sr-only">
                Alasan
              </th>
              <th scope="col" className="w-[22%] px-4 py-3 text-right">
                Nilai & Dampak
              </th>
            </tr>
          </thead>
          <tbody className="max-lg:block">
            {loading || filteredReturns.length === 0 ? (
              <tr className="max-lg:block">
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-slate-600 dark:text-slate-300 max-lg:block"
                >
                  {loading
                    ? "Memuat retur pembelian..."
                    : awal && akhir && awal > akhir
                      ? "Tanggal akhir harus sama atau setelah tanggal awal."
                      : data.returns.length
                        ? "Tidak ada retur pembelian yang sesuai."
                        : "Belum ada retur pembelian."}
                </td>
              </tr>
            ) : (
              filteredReturns.map((retur) => {
                const terbuka = expandedId === retur.id;
                const nomorAsal =
                  retur.source?.nomor_pembelian ||
                  retur.source?.nomor_faktur ||
                  retur.pembelian_id;
                return (
                  <Fragment key={retur.id}>
                    <tr
                      onClick={() => setExpandedId(terbuka ? null : retur.id)}
                      className="cursor-pointer border-b border-slate-200 wrap-anywhere text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:gap-x-3 max-lg:gap-y-2 max-lg:p-4 max-lg:[&>td]:p-0"
                    >
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          aria-label={`Rincian ${retur.nomor_retur}`}
                          aria-expanded={terbuka}
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedId(terbuka ? null : retur.id);
                          }}
                          className="text-left font-bold text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue)] dark:text-cyan-300 dark:focus-visible:outline-[var(--cyan)]"
                        >
                          {retur.nomor_retur}
                        </button>
                      </td>
                      <td className="px-2 py-4 text-sm text-slate-700 dark:text-slate-200 max-lg:text-right">
                        {formatTanggal(retur.tanggalTampil)}
                      </td>
                      <td className="px-2 py-4 text-sm max-lg:col-span-2" onClick={(e) => e.stopPropagation()}>
                        <span className="mr-1.5 text-xs text-slate-500 dark:text-slate-400 lg:hidden">
                          Pembelian:
                        </span>
                        {retur.source?.id ? (
                          <Link
                            className="font-semibold text-blue-700 hover:underline dark:text-cyan-300"
                            href={`/pembelian?id=${retur.source.id}`}
                          >
                            {nomorAsal}
                          </Link>
                        ) : (
                          <span className="font-medium">{nomorAsal}</span>
                        )}
                      </td>
                      <td className="px-2 py-4 text-sm font-medium max-lg:col-span-2">
                        <span className="mr-1.5 text-xs font-normal text-slate-500 dark:text-slate-400 lg:hidden">
                          Vendor:
                        </span>
                        {retur.vendorTampil}
                      </td>
                      <td className="px-2 py-4 text-sm text-slate-700 dark:text-slate-300 max-lg:col-span-2">
                        <span className="line-clamp-1">{retur.alasan || retur.catatan || "—"}</span>
                      </td>
                      <td className="px-4 py-4 lg:text-right max-lg:col-span-2">
                        <div className="font-bold tabular-nums">
                          {rupiah(retur.total_retur)}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1.5 lg:justify-end">
                          {Number(retur.debt_reduction || 0) > 0 && (
                            <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-blue-900 dark:bg-blue-900/70 dark:text-blue-100">
                              Hutang −{rupiah(retur.debt_reduction)}
                            </span>
                          )}
                          {Number(retur.refund_amount || 0) > 0 && (
                            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-100">
                              Refund {rupiah(retur.refund_amount)}
                            </span>
                          )}
                          {Number(retur.debt_reduction || 0) === 0 &&
                            Number(retur.refund_amount || 0) === 0 && (
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                Tanpa dampak kas/hutang
                              </span>
                            )}
                        </div>
                      </td>
                    </tr>
                    {terbuka && (
                      <tr className="bg-blue-50 dark:bg-blue-950/50 max-lg:block">
                        <td
                          colSpan={6}
                          className="space-y-3 p-4 wrap-anywhere text-sm text-[var(--navy)] dark:text-slate-100 max-lg:block"
                        >
                          <div className="font-bold">Rincian {retur.nomor_retur}</div>
                          <div className="grid gap-2 rounded-lg bg-white/80 p-3 dark:bg-slate-900/70 sm:grid-cols-2">
                            <div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                Pengurangan Hutang
                              </div>
                              <strong className="tabular-nums text-[var(--blue)] dark:text-[var(--cyan)]">
                                {rupiah(retur.debt_reduction)}
                              </strong>
                            </div>
                            <div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                Pengembalian Uang (Refund)
                              </div>
                              <strong className="tabular-nums text-emerald-700 dark:text-emerald-300">
                                {rupiah(retur.refund_amount)}
                              </strong>
                            </div>
                          </div>
                          {(retur.alasan || retur.catatan) && (
                            <p className="rounded-lg bg-white/80 px-3 py-2 text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                              <strong>Alasan:</strong> {retur.alasan || retur.catatan}
                            </p>
                          )}
                          {retur.items && retur.items.length > 0 ? (
                            <div className="space-y-2">
                              {retur.items.map((it, i) => (
                                <div
                                  key={it.id || i}
                                  className="flex justify-between rounded-lg bg-white p-3 dark:bg-slate-900"
                                >
                                  <span className="font-semibold">{it.nama_barang || "Barang"}</span>
                                  <span className="tabular-nums">
                                    {it.qty} {it.nama_satuan || ""}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              Dampak stok: stok barang yang diretur berkurang sesuai transaksi pembelian asal.
                            </p>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {filteredReturns.length > 0 && (
        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          Pilih baris atau nomor untuk melihat rincian dampak hutang, pengembalian uang, dan alasan.
        </p>
      )}

      <ModalFormShell
        open={bukaModal}
        onClose={() => {
          if (!saving) setBukaModal(false);
        }}
        maxWidthClass="max-w-lg"
        allowDismiss={!saving}
        header={
          <div className="flex items-center justify-between bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] px-5 py-4 text-white">
            <h2 className="text-lg font-bold">Buat Retur Pembelian</h2>
            <button
              type="button"
              aria-label="Tutup"
              disabled={saving}
              onClick={() => setBukaModal(false)}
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
              onClick={() => setBukaModal(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={submit}
              className="rounded-lg bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
            >
              {saving ? "Menyimpan..." : "Posting Retur"}
            </button>
          </div>
        }
      >
        <div className="space-y-4 p-5 text-sm">
          {galatForm && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
            >
              {galatForm}
            </div>
          )}

          <div className="space-y-1">
            <label
              htmlFor="retur-pembelian-select"
              className="font-semibold text-slate-700 dark:text-slate-200"
            >
              Pembelian Asal
            </label>
            <select
              id="retur-pembelian-select"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              value={purchaseId}
              onChange={(e) => {
                setPurchaseId(e.target.value);
                setQtyByItem({});
                setGalatForm("");
              }}
              disabled={saving}
            >
              <option value="">Pilih pembelian...</option>
              {data.purchases.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.nomor_pembelian || row.nomor_faktur} — {row.vendor_name || "Tanpa Vendor"} —{" "}
                  {rupiah(row.total_harga || row.total_jumlah || 0)}
                </option>
              ))}
            </select>
          </div>

          {purchase ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Jumlah Barang yang Diretur
              </p>
              {(purchase.items || []).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {item.nama_barang || item.barang_id}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Maks {item.jumlah} {item.nama_satuan || ""}
                    </div>
                  </div>
                  <input
                    aria-label={`Qty retur ${item.nama_barang || item.barang_id}`}
                    className="w-24 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-right tabular-nums text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
                    type="number"
                    min="0"
                    max={item.jumlah}
                    step="any"
                    inputMode="decimal"
                    placeholder="0"
                    value={qtyByItem[item.id] ?? ""}
                    onChange={(e) =>
                      setQtyByItem((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-slate-600 dark:border-slate-600 dark:text-slate-300">
              Pilih pembelian asal untuk menampilkan daftar barang.
            </div>
          )}

          <div className="space-y-1">
            <label
              htmlFor="retur-pembelian-alasan"
              className="font-semibold text-slate-700 dark:text-slate-200"
            >
              Alasan Retur
            </label>
            <textarea
              id="retur-pembelian-alasan"
              rows={3}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
              placeholder="Tuliskan alasan retur (wajib)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>
      </ModalFormShell>

      <DialogKonfirmasi
        show={confirmState.show}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Ya, Posting Retur"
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
