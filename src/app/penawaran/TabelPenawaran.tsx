"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import MenuAksi from "@/components/MenuAksi";
import { SearchIcon, TrashIcon } from "@/components/icons/ContentIcons";
import { formatTampilanQtyItem } from "@/lib/dokumen-item-display";

export interface QuotationItemRow {
  id?: string;
  barang_id: string;
  barang_nama?: string;
  jumlah: number;
  nama_satuan?: string;
  harga_satuan: number;
  subtotal?: number;
  panjang?: number | null;
  lebar?: number | null;
  jumlah_lembar?: number | null;
}

export interface QuotationRowData {
  id: string;
  nomor_penawaran: string;
  tanggal?: string | null;
  berlaku_sampai?: string | null;
  pelanggan_id?: string | null;
  pelanggan_nama_snapshot?: string | null;
  pelanggan_kota?: string | null;
  status: string;
  total_jumlah: number;
  kena_ppn?: number | boolean | null;
  ppn_persen?: number | null;
  ppn_metode?: string | null;
  dpp_total?: number | null;
  ppn_total?: number | null;
  catatan?: string | null;
  dibuat_pada?: string | null;
  items?: QuotationItemRow[];
}

interface TabelPenawaranProps {
  quotations: QuotationRowData[];
  loading: boolean;
  saving: boolean;
  onEdit: (quote: QuotationRowData) => void;
  onPrint: (quote: QuotationRowData) => void;
  onAccept: (quote: QuotationRowData) => void;
  onConvert: (quote: QuotationRowData) => void;
  onDelete: (quote: QuotationRowData) => void;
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

export function labelStatusPenawaran(status: string) {
  switch (status) {
    case "DRAFT":
      return "Draf";
    case "SENT":
      return "Terkirim";
    case "ACCEPTED":
      return "Diterima";
    case "CONVERTED":
      return "Jadi Faktur";
    case "CANCELLED":
      return "Dibatalkan";
    case "EXPIRED":
      return "Kedaluwarsa";
    default:
      return status;
  }
}

function kelasStatusPenawaran(status: string) {
  switch (status) {
    case "CONVERTED":
      return "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-100";
    case "ACCEPTED":
      return "bg-cyan-100 text-cyan-900 dark:bg-cyan-900/70 dark:text-cyan-100";
    case "SENT":
      return "bg-blue-100 text-blue-900 dark:bg-blue-900/70 dark:text-blue-100";
    case "EXPIRED":
      return "bg-amber-100 text-amber-900 dark:bg-amber-900/70 dark:text-amber-100";
    case "CANCELLED":
      return "bg-rose-100 text-rose-900 dark:bg-rose-900/70 dark:text-rose-100";
    default:
      return "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-100";
  }
}

const daftarFilterStatus = [
  { id: "SEMUA", label: "Semua" },
  { id: "DRAFT", label: "Draf" },
  { id: "SENT", label: "Terkirim" },
  { id: "ACCEPTED", label: "Diterima" },
  { id: "CONVERTED", label: "Jadi Faktur" },
  { id: "CANCELLED", label: "Dibatalkan" },
  { id: "EXPIRED", label: "Kedaluwarsa" },
] as const;

const BarisPenawaran = memo(function BarisPenawaran({
  quote,
  saving,
  onEdit,
  onPrint,
  onAccept,
  onConvert,
  onDelete,
}: {
  quote: QuotationRowData;
  saving: boolean;
  onEdit: (q: QuotationRowData) => void;
  onPrint: (q: QuotationRowData) => void;
  onAccept: (q: QuotationRowData) => void;
  onConvert: (q: QuotationRowData) => void;
  onDelete: (q: QuotationRowData) => void;
}) {
  const [terbuka, setTerbuka] = useState(false);
  const daftarItem = quote.items || [];
  const pertama = daftarItem[0];
  const nonaktif =
    quote.status === "CONVERTED" ||
    quote.status === "CANCELLED" ||
    quote.status === "EXPIRED";
  const bisaEdit = !nonaktif;
  const bisaTerima =
    quote.status === "DRAFT" || quote.status === "SENT";
  const bisaKonversi = !nonaktif;
  const bisaHapus = quote.status === "DRAFT";
  const isBatal = quote.status === "CANCELLED";

  return (
    <>
      <tr
        onClick={() => setTerbuka((v) => !v)}
        className="cursor-pointer border-b border-slate-200 wrap-anywhere text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-start max-lg:gap-x-3 max-lg:gap-y-2 max-lg:p-4 max-lg:[&>td]:p-0"
      >
        <td className="px-4 py-4">
          <button
            type="button"
            aria-label={`Rincian ${quote.nomor_penawaran}`}
            aria-expanded={terbuka}
            onClick={(e) => {
              e.stopPropagation();
              setTerbuka((v) => !v);
            }}
            className={`text-left font-bold text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue)] dark:text-cyan-300 dark:focus-visible:outline-[var(--cyan)] ${
              isBatal ? "line-through" : ""
            }`}
          >
            {quote.nomor_penawaran}
          </button>
          {quote.berlaku_sampai && (
            <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Berlaku s.d. {formatTanggalLokal(quote.berlaku_sampai)}
            </div>
          )}
        </td>

        <td className="px-2 py-4 text-sm text-slate-700 dark:text-slate-200 max-lg:text-right">
          {formatTanggalLokal(quote.tanggal)}
        </td>

        <td className="px-2 py-4 max-lg:col-span-1">
          <div className="font-medium">{quote.pelanggan_nama_snapshot || "Pelanggan Umum"}</div>
          {quote.pelanggan_kota && (
            <div className="line-clamp-1 text-xs text-slate-600 dark:text-slate-300">
              {quote.pelanggan_kota}
            </div>
          )}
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
                  jumlah_lembar: pertama.jumlah_lembar,
                })}
              </div>
              {daftarItem.length > 1 && (
                <div className="text-xs font-semibold text-blue-700 dark:text-cyan-300">
                  +{daftarItem.length - 1} barang lainnya
                </div>
              )}
            </>
          ) : (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Tidak ada rincian barang
            </span>
          )}
          {quote.catatan && (
            <div className="mt-0.5 line-clamp-1 text-xs italic text-slate-600 dark:text-slate-300">
              {quote.catatan}
            </div>
          )}
        </td>

        <td className="px-2 py-4 font-bold tabular-nums lg:text-right">
          <span className="mr-2 text-xs font-normal text-slate-600 dark:text-slate-300 lg:hidden">
            Total
          </span>
          {rupiah(quote.total_jumlah)}
        </td>

        <td className="px-2 py-4 lg:text-center max-lg:justify-self-end">
          <span
            className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${kelasStatusPenawaran(
              quote.status
            )}`}
          >
            {labelStatusPenawaran(quote.status)}
          </span>
        </td>

        <td
          className="py-3 text-center max-lg:col-start-2 max-lg:row-start-2 max-lg:justify-self-end"
          onClick={(e) => e.stopPropagation()}
        >
          <MenuAksi
            ambangInline={0}
            labelMenu={`Aksi untuk ${quote.nomor_penawaran}`}
            aksi={[
              {
                label: "Ubah",
                judul: "Ubah penawaran",
                tampil: bisaEdit,
                disabled: saving,
                onClick: () => onEdit(quote),
                ikon: (
                  <svg className="h-5 w-5 text-indigo-600 dark:text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                ),
              },
              {
                label: "Cetak",
                judul: "Cetak penawaran",
                onClick: () => onPrint(quote),
                ikon: (
                  <svg className="h-5 w-5 text-blue-600 dark:text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                ),
              },
              {
                label: "Terima",
                judul: "Tandai penawaran diterima",
                tampil: bisaTerima,
                disabled: saving,
                onClick: () => onAccept(quote),
                ikon: (
                  <svg className="h-5 w-5 text-cyan-600 dark:text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ),
              },
              {
                label: "Konversi ke Faktur",
                judul: "Konversi penawaran menjadi faktur penjualan",
                tampil: bisaKonversi,
                disabled: saving,
                onClick: () => onConvert(quote),
                ikon: (
                  <svg className="h-5 w-5 text-emerald-600 dark:text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                ),
              },
              {
                label: "Hapus Draf",
                judul: "Hapus draf penawaran",
                varian: "bahaya",
                tampil: bisaHapus,
                disabled: saving,
                onClick: () => onDelete(quote),
                ikon: <TrashIcon size={20} className="text-rose-600 dark:text-rose-400" />,
              },
            ]}
          />
        </td>
      </tr>

      {terbuka && (
        <tr className="bg-blue-50 dark:bg-blue-950/50 max-lg:block">
          <td
            colSpan={7}
            className="space-y-3 p-4 wrap-anywhere text-sm text-[var(--navy)] dark:text-slate-100 max-lg:block"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold">Rincian Penawaran {quote.nomor_penawaran}</div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                Tanggal: {formatTanggalLokal(quote.tanggal)}
                {quote.berlaku_sampai
                  ? ` · Berlaku s.d. ${formatTanggalLokal(quote.berlaku_sampai)}`
                  : ""}
              </div>
            </div>

            <div className="text-sm text-slate-700 dark:text-slate-200">
              Pelanggan: <strong>{quote.pelanggan_nama_snapshot || "Pelanggan Umum"}</strong>
              {quote.pelanggan_kota ? ` · ${quote.pelanggan_kota}` : ""}
            </div>

            {quote.catatan && (
              <p className="rounded-lg bg-white/80 px-3 py-2 text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                <strong>Catatan:</strong> {quote.catatan}
              </p>
            )}

            {daftarItem.length === 0 ? (
              <p className="text-slate-600 dark:text-slate-300">
                Tidak ada barang pada penawaran ini.
              </p>
            ) : (
              <div className="space-y-2">
                {daftarItem.map((item, i) => {
                  const sub =
                    Number(item.subtotal) ||
                    Number(item.jumlah || 0) * Number(item.harga_satuan || 0);
                  return (
                    <div
                      key={item.id || `${item.barang_id}-${i}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-3 dark:bg-slate-900"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold">
                          {i + 1}. {item.barang_nama || item.barang_id}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {formatTampilanQtyItem({
                            jumlah: Number(item.jumlah || 0),
                            nama_satuan: item.nama_satuan || "",
                            panjang: item.panjang,
                            lebar: item.lebar,
                            jumlah_lembar: item.jumlah_lembar,
                          })}
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {formatAngka.format(Number(item.jumlah || 0))} × {rupiah(item.harga_satuan || 0)}
                        </div>
                        <strong>{rupiah(sub)}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {Number(quote.kena_ppn) === 1 && Number(quote.ppn_total || 0) > 0 && (
              <div className="text-right text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                DPP {rupiah(Number(quote.dpp_total || 0))} · PPN {Number(quote.ppn_persen || 0)}% ({quote.ppn_metode || "EKSKLUSIF"}): {rupiah(Number(quote.ppn_total || 0))}
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
});

export default function TabelPenawaran({
  quotations,
  loading,
  saving,
  onEdit,
  onPrint,
  onAccept,
  onConvert,
  onDelete,
}: TabelPenawaranProps) {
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

  // Saring tanggal & kata kunci terlebih dahulu agar hitungan chip status akurat.
  const hasilDasar = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    return quotations.filter((q) => {
      const tgl = q.tanggal ? String(q.tanggal).slice(0, 10) : "";
      if ((awal && (!tgl || tgl < awal)) || (akhir && (!tgl || tgl > akhir))) {
        return false;
      }
      if (!kata) return true;
      const cocokHeader = [
        q.nomor_penawaran,
        q.pelanggan_nama_snapshot,
        q.pelanggan_kota,
        q.catatan,
      ].some((teks) => String(teks || "").toLowerCase().includes(kata));
      if (cocokHeader) return true;
      return (q.items || []).some((it) =>
        String(it.barang_nama || it.barang_id || "").toLowerCase().includes(kata)
      );
    });
  }, [quotations, cari, awal, akhir]);

  const hitunganStatus = useMemo(() => {
    const peta: Record<string, number> = { SEMUA: hasilDasar.length };
    for (const q of hasilDasar) {
      peta[q.status] = (peta[q.status] || 0) + 1;
    }
    return daftarFilterStatus
      .map((f) => ({ ...f, jumlah: peta[f.id] || 0 }))
      .filter(
        (f) =>
          f.id === "SEMUA" ||
          f.id === "DRAFT" ||
          f.id === "SENT" ||
          f.id === "ACCEPTED" ||
          f.id === "CONVERTED" ||
          f.jumlah > 0 ||
          filterStatus === f.id
      );
  }, [hasilDasar, filterStatus]);

  const hasilAkhir = useMemo(() => {
    const filtered =
      filterStatus === "SEMUA"
        ? [...hasilDasar]
        : hasilDasar.filter((q) => q.status === filterStatus);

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
        .filter((q) => q.status !== "CANCELLED" && q.status !== "EXPIRED")
        .reduce((sum, q) => sum + Number(q.total_jumlah || 0), 0),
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
              aria-label="Cari nomor, pelanggan, barang, atau catatan"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari nomor, pelanggan, barang..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
          <div
            role="group"
            aria-label="Filter status penawaran"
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
            {hasilAkhir.length} penawaran · Nilai aktif{" "}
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
          aria-label="Daftar Penawaran"
          className="w-full table-fixed text-left max-lg:block"
        >
          <thead className="sticky top-0 z-10 bg-[var(--navy)] text-sm text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:block">
            <tr className="max-lg:flex max-lg:justify-between max-lg:px-3 max-lg:[&>th]:w-auto">
              <th scope="col" className="w-[18%] px-4 max-lg:sr-only">
                No. Penawaran
              </th>
              {kepalaUrut("date", "Tanggal", "w-[13%] px-2")}
              <th scope="col" className="w-[18%] px-2 max-lg:sr-only">
                Pelanggan
              </th>
              <th scope="col" className="px-2 max-lg:sr-only">
                Isi Penawaran
              </th>
              {kepalaUrut("total", "Total", "w-[14%] px-2 text-right")}
              <th scope="col" className="w-[12%] px-2 text-center max-lg:sr-only">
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
                  colSpan={7}
                  className="px-4 py-12 text-center text-slate-600 dark:text-slate-300 max-lg:block"
                >
                  {loading
                    ? "Memuat penawaran..."
                    : awal && akhir && awal > akhir
                      ? "Tanggal akhir harus sama atau setelah tanggal awal."
                      : quotations.length
                        ? "Tidak ada penawaran yang sesuai."
                        : "Belum ada penawaran."}
                </td>
              </tr>
            ) : (
              hasilAkhir.map((quote) => (
                <BarisPenawaran
                  key={quote.id}
                  quote={quote}
                  saving={saving}
                  onEdit={onEdit}
                  onPrint={onPrint}
                  onAccept={onAccept}
                  onConvert={onConvert}
                  onDelete={onDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {hasilAkhir.length > 0 && (
        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          Pilih baris atau nomor untuk melihat rincian barang dan catatan.
        </p>
      )}
    </div>
  );
}
