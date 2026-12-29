"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import MenuAksi from "@/components/MenuAksi";
import { SearchIcon, TrashIcon } from "@/components/icons/ContentIcons";
import {
  formatQtyAngkaItem,
  formatTampilanQtyItem,
} from "@/lib/dokumen-item-display";
import type { PoRowData } from "./ModalTerimaPo";

interface TabelPoProps {
  purchaseOrders: PoRowData[];
  loading: boolean;
  saving: boolean;
  onEdit: (po: PoRowData) => void;
  onPrint: (po: PoRowData) => void;
  onMarkSent: (po: PoRowData) => void;
  onReceive: (po: PoRowData) => void;
  onDelete: (po: PoRowData) => void;
}

const formatAngka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const rupiah = (nilai: number) =>
  "Rp " + new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(nilai || 0));

function formatTanggalLokal(raw?: string | null) {
  if (!raw) return "—";
  const bagian = String(raw).slice(0, 10).split("-").map(Number);
  if (bagian.length !== 3 || bagian.some((n) => !n)) return String(raw);
  return new Date(bagian[0], bagian[1] - 1, bagian[2]).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function normalisasiStatusPo(status: string) {
  if (status === "ORDERED" || status === "SENT") return "SENT";
  if (
    status === "PARTIAL" ||
    status === "PARTIALLY_RECEIVED" ||
    status === "PARTIAL_RECEIVED"
  ) {
    return "PARTIAL_RECEIVED";
  }
  if (status === "COMPLETED" || status === "RECEIVED") return "RECEIVED";
  if (status === "CANCELLED") return "CANCELLED";
  return "DRAFT";
}

export function labelStatusPo(status: string) {
  const norm = normalisasiStatusPo(status);
  switch (norm) {
    case "DRAFT":
      return "Draf";
    case "SENT":
      return "Dipesan";
    case "PARTIAL_RECEIVED":
      return "Sebagian";
    case "RECEIVED":
      return "Selesai";
    case "CANCELLED":
      return "Dibatalkan";
    default:
      return status;
  }
}

function kelasStatusPo(status: string) {
  const norm = normalisasiStatusPo(status);
  switch (norm) {
    case "RECEIVED":
      return "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-100";
    case "PARTIAL_RECEIVED":
      return "bg-amber-100 text-amber-900 dark:bg-amber-900/70 dark:text-amber-100";
    case "SENT":
      return "bg-blue-100 text-blue-900 dark:bg-blue-900/70 dark:text-blue-100";
    case "CANCELLED":
      return "bg-rose-100 text-rose-900 dark:bg-rose-900/70 dark:text-rose-100";
    default:
      return "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-100";
  }
}

/** Hitung ringkasan kemajuan tanpa menjumlahkan satuan yang berbeda. */
export function ringkasPenerimaan(po: PoRowData): {
  label: string;
  persen: number;
} {
  const items = po.items || [];
  if (items.length === 0) return { label: "Tidak ada barang", persen: 0 };

  const satuanSet = new Set(
    items.map((it) => {
      const isDim = Number(it.lebar) > 0 && Number(it.panjang) > 0;
      return isDim ? "m²" : (it.nama_satuan || "unit").trim().toLowerCase();
    })
  );

  // Bila seluruh item bersatuan sama, aman menjumlahkan dalam satuan tersebut.
  if (satuanSet.size === 1) {
    const satuanAsli =
      Number(items[0].lebar) > 0 && Number(items[0].panjang) > 0
        ? "m²"
        : items[0].nama_satuan || "unit";
    const totalPesan = items.reduce((s, it) => s + Number(it.jumlah || 0), 0);
    const totalTerima = items.reduce((s, it) => s + Number(it.qty_received || 0), 0);
    const persen =
      totalPesan > 0
        ? Math.min(100, Math.round((totalTerima / totalPesan) * 100))
        : 0;
    return {
      label: `${formatAngka.format(totalTerima)} / ${formatAngka.format(totalPesan)} ${satuanAsli}`,
      persen,
    };
  }

  // Satuan berbeda (mis. rol, botol, meter) → hitung jumlah baris barang yang lengkap.
  const selesai = items.filter(
    (it) => Number(it.qty_received || 0) >= Number(it.jumlah || 0) - 0.000001
  ).length;
  const persen = Math.round((selesai / items.length) * 100);
  return {
    label: `${selesai} dari ${items.length} barang selesai`,
    persen,
  };
}

const daftarFilter = [
  { id: "SEMUA", label: "Semua" },
  { id: "DRAFT", label: "Draf" },
  { id: "SENT", label: "Dipesan" },
  { id: "PARTIAL_RECEIVED", label: "Sebagian" },
  { id: "RECEIVED", label: "Selesai" },
  { id: "CANCELLED", label: "Dibatalkan" },
] as const;

const BarisPo = memo(function BarisPo({
  po,
  saving,
  onEdit,
  onPrint,
  onMarkSent,
  onReceive,
  onDelete,
}: {
  po: PoRowData;
  saving: boolean;
  onEdit: (po: PoRowData) => void;
  onPrint: (po: PoRowData) => void;
  onMarkSent: (po: PoRowData) => void;
  onReceive: (po: PoRowData) => void;
  onDelete: (po: PoRowData) => void;
}) {
  const [terbuka, setTerbuka] = useState(false);
  const items = po.items || [];
  const pertama = items[0];
  const norm = normalisasiStatusPo(po.status);
  const semuaDiterima =
    items.length > 0 &&
    items.every(
      (it) => Number(it.qty_received || 0) >= Number(it.jumlah || 0) - 0.000001
    );
  const progres = ringkasPenerimaan(po);
  const bisaEdit = norm === "DRAFT";
  const bisaTandaiTerkirim = norm === "DRAFT";
  const bisaTerima = norm !== "CANCELLED" && norm !== "RECEIVED" && !semuaDiterima && items.length > 0;
  const bisaHapus = norm === "DRAFT";

  return (
    <>
      <tr
        onClick={() => setTerbuka((v) => !v)}
        className="cursor-pointer border-b border-slate-200 wrap-anywhere text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-start max-lg:gap-x-3 max-lg:gap-y-2 max-lg:p-4 max-lg:[&>td]:p-0"
      >
        <td className="px-4 py-4">
          <button
            type="button"
            aria-label={`Rincian ${po.nomor_po}`}
            aria-expanded={terbuka}
            onClick={(e) => {
              e.stopPropagation();
              setTerbuka((v) => !v);
            }}
            className={`text-left font-bold text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue)] dark:text-cyan-300 dark:focus-visible:outline-[var(--cyan)] ${
              norm === "CANCELLED" ? "line-through" : ""
            }`}
          >
            {po.nomor_po}
          </button>
          {po.expected_date && (
            <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Target {formatTanggalLokal(po.expected_date)}
            </div>
          )}
        </td>

        <td className="px-2 py-4 text-sm text-slate-700 dark:text-slate-200 max-lg:text-right">
          {formatTanggalLokal(po.tanggal)}
        </td>

        <td className="px-2 py-4 font-medium">
          {po.vendor_name || "Vendor"}
        </td>

        <td className="px-2 py-4 max-lg:col-span-2">
          {pertama ? (
            <>
              <div className="font-semibold">
                {pertama.barang_nama || pertama.barang_id}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-300">
                {formatTampilanQtyItem({
                  jumlah: Number(pertama.jumlah || 0),
                  nama_satuan: pertama.nama_satuan || "",
                  panjang: pertama.panjang,
                  lebar: pertama.lebar,
                  jumlah_roll: pertama.jumlah_roll,
                })}
              </div>
              {items.length > 1 && (
                <div className="text-xs font-semibold text-blue-700 dark:text-cyan-300">
                  +{items.length - 1} barang lainnya
                </div>
              )}
            </>
          ) : (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Tidak ada barang
            </span>
          )}
        </td>

        <td className="px-2 py-4 max-lg:col-span-2">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-200">
            <span className="truncate">{progres.label}</span>
            <span className="shrink-0 font-semibold tabular-nums">
              {progres.persen}%
            </span>
          </div>
          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className={`h-full rounded-full transition-all ${
                progres.persen >= 100
                  ? "bg-emerald-500"
                  : progres.persen > 0
                    ? "bg-amber-500"
                    : "bg-slate-400"
              }`}
              style={{ width: `${progres.persen}%` }}
            />
          </div>
        </td>

        <td className="px-2 py-4 font-bold tabular-nums lg:text-right">
          <span className="mr-2 text-xs font-normal text-slate-600 dark:text-slate-300 lg:hidden">
            Total
          </span>
          {rupiah(po.total_jumlah)}
        </td>

        <td className="px-2 py-4 lg:text-center max-lg:justify-self-end">
          <span
            className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${kelasStatusPo(
              po.status
            )}`}
          >
            {labelStatusPo(po.status)}
          </span>
        </td>

        <td
          className="py-3 text-center max-lg:col-start-2 max-lg:row-start-2 max-lg:justify-self-end"
          onClick={(e) => e.stopPropagation()}
        >
          <MenuAksi
            ambangInline={0}
            labelMenu={`Aksi untuk ${po.nomor_po}`}
            aksi={[
              {
                label: "Ubah Draf",
                judul: "Ubah draf pesanan pembelian",
                tampil: bisaEdit,
                disabled: saving,
                onClick: () => onEdit(po),
                ikon: (
                  <svg className="h-5 w-5 text-indigo-600 dark:text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                ),
              },
              {
                label: "Cetak Pesanan",
                judul: "Cetak pesanan pembelian (A4)",
                onClick: () => onPrint(po),
                ikon: (
                  <svg className="h-5 w-5 text-blue-600 dark:text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                ),
              },
              {
                label: "Tandai Dipesan",
                judul: "Tandai pesanan sudah dikirim ke vendor",
                tampil: bisaTandaiTerkirim,
                disabled: saving,
                onClick: () => onMarkSent(po),
                ikon: (
                  <svg className="h-5 w-5 text-cyan-600 dark:text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                ),
              },
              {
                label: "Terima Barang",
                judul: "Catat penerimaan barang dari pesanan ini",
                tampil: bisaTerima,
                disabled: saving,
                onClick: () => onReceive(po),
                ikon: (
                  <svg className="h-5 w-5 text-emerald-600 dark:text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ),
              },
              {
                label: "Hapus Draf",
                judul: "Hapus draf pesanan pembelian",
                varian: "bahaya",
                tampil: bisaHapus,
                disabled: saving,
                onClick: () => onDelete(po),
                ikon: <TrashIcon size={20} className="text-rose-600 dark:text-rose-400" />,
              },
            ]}
          />
        </td>
      </tr>

      {terbuka && (
        <tr className="bg-blue-50 dark:bg-blue-950/50 max-lg:block">
          <td
            colSpan={8}
            className="space-y-3 p-4 wrap-anywhere text-sm text-[var(--navy)] dark:text-slate-100 max-lg:block"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold">Rincian Pesanan {po.nomor_po}</div>
              {bisaTerima && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => onReceive(po)}
                  className="rounded-lg bg-[var(--blue)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
                >
                  Terima Barang
                </button>
              )}
            </div>

            {po.catatan && (
              <p className="rounded-lg bg-white/80 px-3 py-2 text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                <strong>Catatan:</strong> {po.catatan}
              </p>
            )}

            {items.length === 0 ? (
              <p className="text-slate-600 dark:text-slate-300">
                Tidak ada rincian barang pada pesanan ini.
              </p>
            ) : (
              <div className="space-y-2">
                {items.map((item, i) => {
                  const itemDim = { ...item, nama_satuan: item.nama_satuan || "" };
                  const sudah = Number(item.qty_received || 0);
                  const sisa = Math.max(0, Number(item.jumlah || 0) - sudah);
                  return (
                    <div
                      key={item.id || `${item.barang_id}-${i}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-3 dark:bg-slate-900"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold">
                          {i + 1}.{" "}
                          {item.barang_id ? (
                            <Link
                              href={`/barang?id=${item.barang_id}`}
                              className="text-blue-700 hover:underline dark:text-cyan-300"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {item.barang_nama || item.barang_id}
                            </Link>
                          ) : (
                            item.barang_nama || "-"
                          )}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Dipesan: {formatTampilanQtyItem(itemDim)}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3 text-right text-xs tabular-nums">
                        <div>
                          <div className="text-slate-500 dark:text-slate-400">Diterima</div>
                          <strong className="text-emerald-700 dark:text-emerald-300">
                            {formatQtyAngkaItem(itemDim, sudah)}
                          </strong>
                        </div>
                        <div>
                          <div className="text-slate-500 dark:text-slate-400">Sisa</div>
                          <strong className={sisa > 0 ? "text-amber-700 dark:text-amber-300" : "text-slate-700 dark:text-slate-200"}>
                            {formatQtyAngkaItem(itemDim, sisa)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
});

export default function TabelPo({
  purchaseOrders,
  loading,
  saving,
  onEdit,
  onPrint,
  onMarkSent,
  onReceive,
  onDelete,
}: TabelPoProps) {
  const [cari, setCari] = useState("");
  const [filterStatus, setFilterStatus] = useState("SEMUA");
  const [awal, setAwal] = useState("");
  const [akhir, setAkhir] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "total">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const wadah = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (wadah.current) wadah.current.scrollTop = 0;
  }, [cari, filterStatus, awal, akhir, sortBy, sortOrder]);

  const hasilDasar = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    return purchaseOrders.filter((po) => {
      const tgl = po.tanggal ? String(po.tanggal).slice(0, 10) : "";
      if ((awal && (!tgl || tgl < awal)) || (akhir && (!tgl || tgl > akhir))) {
        return false;
      }
      if (!kata) return true;
      const cocokHeader = [po.nomor_po, po.vendor_name, po.catatan].some((v) =>
        String(v || "").toLowerCase().includes(kata)
      );
      if (cocokHeader) return true;
      return (po.items || []).some((it) =>
        String(it.barang_nama || it.barang_id || "").toLowerCase().includes(kata)
      );
    });
  }, [purchaseOrders, cari, awal, akhir]);

  const hitunganStatus = useMemo(() => {
    const peta: Record<string, number> = { SEMUA: hasilDasar.length };
    for (const po of hasilDasar) {
      const norm = normalisasiStatusPo(po.status);
      peta[norm] = (peta[norm] || 0) + 1;
    }
    return daftarFilter
      .map((f) => ({ ...f, jumlah: peta[f.id] || 0 }))
      .filter((f) => f.id !== "CANCELLED" || f.jumlah > 0 || filterStatus === "CANCELLED");
  }, [hasilDasar, filterStatus]);

  const hasilAkhir = useMemo(() => {
    const filtered =
      filterStatus === "SEMUA"
        ? [...hasilDasar]
        : hasilDasar.filter((po) => normalisasiStatusPo(po.status) === filterStatus);

    filtered.sort((a, b) => {
      let cmp = 0;
      if (sortBy === "total") {
        cmp = Number(a.total_jumlah || 0) - Number(b.total_jumlah || 0);
      } else {
        const tA = a.tanggal ? new Date(a.tanggal).getTime() : 0;
        const tB = b.tanggal ? new Date(b.tanggal).getTime() : 0;
        cmp = tA - tB;
        if (cmp === 0) {
          const cA = a.dibuat_pada ? new Date(a.dibuat_pada).getTime() : 0;
          const cB = b.dibuat_pada ? new Date(b.dibuat_pada).getTime() : 0;
          cmp = cA - cB;
        }
      }
      return sortOrder === "asc" ? cmp : -cmp;
    });
    return filtered;
  }, [hasilDasar, filterStatus, sortBy, sortOrder]);

  const totalNilaiAktif = useMemo(
    () =>
      hasilAkhir
        .filter((po) => normalisasiStatusPo(po.status) !== "CANCELLED")
        .reduce((s, po) => s + Number(po.total_jumlah || 0), 0),
    [hasilAkhir]
  );

  function ubahUrut(kolom: "date" | "total") {
    if (sortBy === kolom) {
      setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(kolom);
      setSortOrder("desc");
    }
  }

  function kepalaUrut(kolom: "date" | "total", label: string, kelas: string) {
    const dipilih = sortBy === kolom;
    return (
      <th
        scope="col"
        className={kelas}
        aria-sort={!dipilih ? "none" : sortOrder === "asc" ? "ascending" : "descending"}
      >
        <button
          type="button"
          className="py-3 hover:text-[var(--cyan)]"
          onClick={() => ubahUrut(kolom)}
        >
          {label} {dipilih && <span aria-hidden>{sortOrder === "asc" ? "↑" : "↓"}</span>}
        </button>
      </th>
    );
  }

  const gayaTanggal =
    "block min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:[color-scheme:dark] dark:focus:ring-[var(--cyan)]";

  return (
    <div className="space-y-4">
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

          <label className="relative w-full sm:w-72">
            <SearchIcon
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
            />
            <input
              type="search"
              aria-label="Cari nomor pesanan, vendor, barang, atau catatan"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari pesanan, vendor, barang..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
          <div
            role="group"
            aria-label="Filter status pesanan pembelian"
            className="flex flex-wrap gap-2"
          >
            {hitunganStatus.map((f) => {
              const aktif = filterStatus === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setFilterStatus(f.id)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors ${
                    aktif
                      ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                      : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {f.label} <span className="font-semibold tabular-nums">{f.jumlah}</span>
                </button>
              );
            })}
          </div>

          <div className="text-sm text-slate-700 dark:text-slate-200">
            {hasilAkhir.length} pesanan · Nilai aktif{" "}
            <strong className="tabular-nums text-[var(--navy)] dark:text-slate-100">
              {rupiah(totalNilaiAktif)}
            </strong>
          </div>
        </div>
      </div>

      <div
        ref={wadah}
        className="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
      >
        <table
          aria-label="Daftar Pesanan Pembelian"
          className="w-full table-fixed text-left max-lg:block"
        >
          <thead className="sticky top-0 z-10 bg-[var(--navy)] text-sm text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:block">
            <tr className="max-lg:flex max-lg:justify-between max-lg:px-3 max-lg:[&>th]:w-auto">
              <th scope="col" className="w-[16%] px-4 max-lg:sr-only">
                No. Pesanan
              </th>
              {kepalaUrut("date", "Tanggal", "w-[11%] px-2")}
              <th scope="col" className="w-[15%] px-2 max-lg:sr-only">
                Vendor
              </th>
              <th scope="col" className="px-2 max-lg:sr-only">
                Barang
              </th>
              <th scope="col" className="w-[16%] px-2 max-lg:sr-only">
                Penerimaan
              </th>
              {kepalaUrut("total", "Total", "w-[13%] px-2 text-right")}
              <th scope="col" className="w-[10%] px-2 text-center max-lg:sr-only">
                Status
              </th>
              <th scope="col" className="w-14 text-center max-lg:sr-only">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="max-lg:block">
            {loading || hasilAkhir.length === 0 ? (
              <tr className="max-lg:block">
                <td
                  colSpan={8}
                  className="px-4 py-12 text-center text-slate-600 dark:text-slate-300 max-lg:block"
                >
                  {loading
                    ? "Memuat pesanan pembelian..."
                    : awal && akhir && awal > akhir
                      ? "Tanggal akhir harus sama atau setelah tanggal awal."
                      : purchaseOrders.length
                        ? "Tidak ada pesanan pembelian yang sesuai."
                        : "Belum ada pesanan pembelian."}
                </td>
              </tr>
            ) : (
              hasilAkhir.map((po) => (
                <BarisPo
                  key={po.id}
                  po={po}
                  saving={saving}
                  onEdit={onEdit}
                  onPrint={onPrint}
                  onMarkSent={onMarkSent}
                  onReceive={onReceive}
                  onDelete={onDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {hasilAkhir.length > 0 && (
        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          Pilih baris atau nomor untuk melihat rincian penerimaan tiap barang.
        </p>
      )}
    </div>
  );
}
