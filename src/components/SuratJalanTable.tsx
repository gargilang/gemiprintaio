"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import type {
  SuratJalan,
  SuratJalanStatus,
} from "@/lib/services/surat-jalan-service";
import { SearchIcon, TrashIcon } from "./icons/ContentIcons";
import MenuAksi from "./MenuAksi";

interface SuratJalanTableProps {
  data: SuratJalan[];
  loading: boolean;
  onPreview: (sj: SuratJalan) => void;
  onPrint: (sj: SuratJalan) => void;
  onEdit: (sj: SuratJalan) => void;
  onDelete: (sj: SuratJalan) => void;
  onAdvanceStatus: (sj: SuratJalan, next: SuratJalanStatus) => void;
}

function formatTanggal(dateStr?: string | null) {
  if (!dateStr) return "—";
  const bagian = String(dateStr).slice(0, 10).split("-").map(Number);
  if (bagian.length !== 3 || bagian.some((n) => !n)) return String(dateStr);
  return new Date(bagian[0], bagian[1] - 1, bagian[2]).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function labelStatusSj(status: SuratJalanStatus) {
  switch (status) {
    case "DRAFT":
      return "Draf";
    case "TERKIRIM":
      return "Terkirim";
    case "DITERIMA":
      return "Diterima";
    case "BATAL":
      return "Batal";
    default:
      return status;
  }
}

function kelasStatusSj(status: SuratJalanStatus) {
  switch (status) {
    case "DITERIMA":
      return "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-100";
    case "TERKIRIM":
      return "bg-amber-100 text-amber-900 dark:bg-amber-900/70 dark:text-amber-100";
    case "BATAL":
      return "bg-rose-100 text-rose-900 dark:bg-rose-900/70 dark:text-rose-100";
    default:
      return "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-100";
  }
}

const daftarFilter = [
  { id: "SEMUA" as const, label: "Semua" },
  { id: "DRAFT" as const, label: "Draf" },
  { id: "TERKIRIM" as const, label: "Terkirim" },
  { id: "DITERIMA" as const, label: "Diterima" },
  { id: "BATAL" as const, label: "Batal" },
];

const BarisSuratJalan = memo(function BarisSuratJalan({
  sj,
  onPreview,
  onPrint,
  onEdit,
  onDelete,
  onAdvanceStatus,
}: {
  sj: SuratJalan;
  onPreview: (sj: SuratJalan) => void;
  onPrint: (sj: SuratJalan) => void;
  onEdit: (sj: SuratJalan) => void;
  onDelete: (sj: SuratJalan) => void;
  onAdvanceStatus: (sj: SuratJalan, next: SuratJalanStatus) => void;
}) {
  const [terbuka, setTerbuka] = useState(false);
  const items = sj.items || [];
  const pertama = items[0];

  return (
    <>
      <tr
        onClick={() => setTerbuka((v) => !v)}
        className="cursor-pointer border-b border-slate-200 wrap-anywhere text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-start max-lg:gap-x-3 max-lg:gap-y-2 max-lg:p-4 max-lg:[&>td]:p-0"
      >
        <td className="px-4 py-4">
          <button
            type="button"
            aria-label={`Rincian ${sj.nomor_sj}`}
            aria-expanded={terbuka}
            onClick={(e) => {
              e.stopPropagation();
              setTerbuka((v) => !v);
            }}
            className={`text-left font-bold text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue)] dark:text-cyan-300 dark:focus-visible:outline-[var(--cyan)] ${
              sj.status === "BATAL" ? "line-through" : ""
            }`}
          >
            {sj.nomor_sj}
          </button>
          {sj.nomor_faktur ? (
            <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Faktur: {sj.nomor_faktur}
            </div>
          ) : (
            <div className="mt-0.5 text-xs italic text-slate-500 dark:text-slate-400">
              Manual
            </div>
          )}
        </td>

        <td className="px-2 py-4 text-sm text-slate-700 dark:text-slate-200 max-lg:text-right">
          {formatTanggal(sj.tanggal)}
        </td>

        <td className="px-2 py-4 max-lg:col-span-1">
          <div className="font-semibold">
            {sj.pelanggan_nama || "Tanpa nama penerima"}
          </div>
          {sj.pelanggan_alamat && (
            <div className="line-clamp-1 text-xs text-slate-600 dark:text-slate-300">
              {sj.pelanggan_alamat}
            </div>
          )}
        </td>

        <td className="px-2 py-4 max-lg:col-span-2">
          {pertama ? (
            <>
              <div className="font-semibold">{pertama.nama_barang}</div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                {pertama.qty}
                {pertama.satuan ? ` ${pertama.satuan}` : ""}
                {pertama.ukuran ? ` · ${pertama.ukuran}` : ""}
              </div>
              {items.length > 1 && (
                <div className="text-xs font-semibold text-blue-700 dark:text-cyan-300">
                  +{items.length - 1} barang lainnya
                </div>
              )}
            </>
          ) : (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Belum ada item
            </span>
          )}
          {(sj.pengirim_nama || sj.nomor_kendaraan) && (
            <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {[sj.pengirim_nama, sj.nomor_kendaraan].filter(Boolean).join(" · ")}
            </div>
          )}
        </td>

        <td className="px-2 py-4 text-center text-sm font-semibold tabular-nums max-lg:hidden">
          {items.length} item
        </td>

        <td className="px-2 py-4 lg:text-center max-lg:col-span-2 max-lg:flex max-lg:items-center max-lg:justify-between">
          <span className="text-xs text-slate-600 dark:text-slate-300 lg:hidden">
            {items.length} item
          </span>
          <span
            className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${kelasStatusSj(
              sj.status
            )}`}
          >
            {labelStatusSj(sj.status)}
          </span>
        </td>

        <td
          className="py-3 text-center max-lg:col-start-2 max-lg:row-start-2 max-lg:justify-self-end"
          onClick={(e) => e.stopPropagation()}
        >
          <MenuAksi
            ambangInline={0}
            labelMenu={`Aksi untuk ${sj.nomor_sj}`}
            aksi={[
              {
                label: "Pratinjau",
                judul: "Pratinjau surat jalan",
                onClick: () => onPreview(sj),
                ikon: (
                  <svg className="h-5 w-5 text-indigo-600 dark:text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                ),
              },
              {
                label: "Cetak",
                judul: "Cetak surat jalan",
                onClick: () => onPrint(sj),
                ikon: (
                  <svg className="h-5 w-5 text-blue-600 dark:text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                ),
              },
              {
                label: "Ubah",
                judul: "Ubah surat jalan",
                tampil: sj.status === "DRAFT",
                onClick: () => onEdit(sj),
                ikon: (
                  <svg className="h-5 w-5 text-amber-600 dark:text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                ),
              },
              {
                label: "Tandai Terkirim",
                judul: "Tandai sudah terkirim",
                tampil: sj.status === "DRAFT",
                onClick: () => onAdvanceStatus(sj, "TERKIRIM"),
                ikon: (
                  <svg className="h-5 w-5 text-amber-600 dark:text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                ),
              },
              {
                label: "Tandai Diterima",
                judul: "Tandai sudah diterima",
                tampil: sj.status === "TERKIRIM",
                onClick: () => onAdvanceStatus(sj, "DITERIMA"),
                ikon: (
                  <svg className="h-5 w-5 text-emerald-600 dark:text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ),
              },
              {
                label: "Hapus",
                judul: "Hapus draf surat jalan",
                varian: "bahaya",
                tampil: sj.status === "DRAFT",
                onClick: () => onDelete(sj),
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
            <div className="font-bold">Rincian {sj.nomor_sj}</div>

            <div className="grid gap-2 rounded-lg bg-white/80 p-3 dark:bg-slate-900/70 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Penerima & Alamat
                </div>
                <div className="font-semibold">{sj.pelanggan_nama || "—"}</div>
                {sj.pelanggan_alamat && (
                  <div className="text-slate-700 dark:text-slate-200">{sj.pelanggan_alamat}</div>
                )}
                {sj.pelanggan_telepon && (
                  <div className="text-slate-600 dark:text-slate-300">Telp: {sj.pelanggan_telepon}</div>
                )}
              </div>
              <div className="space-y-0.5 text-slate-700 dark:text-slate-200">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Pengiriman
                </div>
                <div>Pengirim: {sj.pengirim_nama || "—"}</div>
                <div>Kendaraan: {sj.nomor_kendaraan || "—"}</div>
                {sj.diterima_oleh && <div>Diterima oleh: {sj.diterima_oleh}</div>}
                {sj.dibuat_oleh_nama && <div>Dibuat oleh: {sj.dibuat_oleh_nama}</div>}
              </div>
            </div>

            {sj.catatan && (
              <p className="rounded-lg bg-white/80 px-3 py-2 text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                <strong>Catatan:</strong> {sj.catatan}
              </p>
            )}

            {items.length === 0 ? (
              <p className="text-slate-600 dark:text-slate-300">
                Tidak ada rincian barang pada surat jalan ini.
              </p>
            ) : (
              <div className="space-y-2">
                {items.map((item, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-3 dark:bg-slate-900"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold">
                        {i + 1}. {item.nama_barang}
                      </div>
                      {item.keterangan && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {item.keterangan}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs tabular-nums text-slate-700 dark:text-slate-200">
                      {item.ukuran && (
                        <span>
                          Ukuran: <strong>{item.ukuran}</strong>
                        </span>
                      )}
                      <span>
                        Qty:{" "}
                        <strong>
                          {item.qty}
                          {item.satuan ? ` ${item.satuan}` : ""}
                        </strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
});

export default function SuratJalanTable({
  data,
  loading,
  onPreview,
  onPrint,
  onEdit,
  onDelete,
  onAdvanceStatus,
}: SuratJalanTableProps) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"SEMUA" | SuratJalanStatus>("SEMUA");
  const [awal, setAwal] = useState("");
  const [akhir, setAkhir] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const wadah = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (wadah.current) wadah.current.scrollTop = 0;
  }, [search, filterStatus, awal, akhir, sortOrder]);

  const hasilDasar = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((sj) => {
      const tgl = sj.tanggal ? String(sj.tanggal).slice(0, 10) : "";
      if ((awal && (!tgl || tgl < awal)) || (akhir && (!tgl || tgl > akhir))) {
        return false;
      }
      if (!q) return true;
      const cocokHeader = [
        sj.nomor_sj,
        sj.pelanggan_nama,
        sj.pelanggan_alamat,
        sj.nomor_faktur,
        sj.pengirim_nama,
        sj.nomor_kendaraan,
        sj.catatan,
      ].some((v) => String(v || "").toLowerCase().includes(q));
      if (cocokHeader) return true;
      return (sj.items || []).some((it) =>
        String(it.nama_barang || "").toLowerCase().includes(q)
      );
    });
  }, [data, search, awal, akhir]);

  const statusCounts = useMemo(
    () =>
      daftarFilter.map((f) => ({
        ...f,
        jumlah:
          f.id === "SEMUA"
            ? hasilDasar.length
            : hasilDasar.filter((s) => s.status === f.id).length,
      })),
    [hasilDasar]
  );

  const filtered = useMemo(() => {
    const list =
      filterStatus === "SEMUA"
        ? [...hasilDasar]
        : hasilDasar.filter((sj) => sj.status === filterStatus);
    list.sort((a, b) => {
      const tA = a.tanggal ? new Date(a.tanggal).getTime() : 0;
      const tB = b.tanggal ? new Date(b.tanggal).getTime() : 0;
      return sortOrder === "asc" ? tA - tB : tB - tA;
    });
    return list;
  }, [hasilDasar, filterStatus, sortOrder]);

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
              aria-label="Cari surat jalan"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor SJ, penerima, barang..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
          <div
            role="group"
            aria-label="Filter status surat jalan"
            className="flex flex-wrap gap-2"
          >
            {statusCounts.map((chip) => {
              const aktif = filterStatus === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setFilterStatus(chip.id)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors ${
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

          <div className="text-sm text-slate-700 dark:text-slate-200">
            <strong className="tabular-nums text-[var(--navy)] dark:text-slate-100">
              {filtered.length}
            </strong>{" "}
            surat jalan
          </div>
        </div>
      </div>

      <div
        ref={wadah}
        className="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
      >
        <table
          aria-label="Daftar Surat Jalan"
          className="w-full table-fixed text-left max-lg:block"
        >
          <thead className="sticky top-0 z-10 bg-[var(--navy)] text-sm text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:block">
            <tr className="max-lg:flex max-lg:justify-between max-lg:px-3 max-lg:[&>th]:w-auto">
              <th scope="col" className="w-[18%] px-4 max-lg:sr-only">
                No. SJ
              </th>
              <th
                scope="col"
                className="w-[13%] px-2"
                aria-sort={sortOrder === "asc" ? "ascending" : "descending"}
              >
                <button
                  type="button"
                  className="py-3 hover:text-[var(--cyan)]"
                  onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
                >
                  Tanggal <span aria-hidden>{sortOrder === "asc" ? "↑" : "↓"}</span>
                </button>
              </th>
              <th scope="col" className="w-[20%] px-2 max-lg:sr-only">
                Penerima
              </th>
              <th scope="col" className="px-2 max-lg:sr-only">
                Barang & Pengiriman
              </th>
              <th scope="col" className="w-[10%] px-2 text-center max-lg:sr-only">
                Item
              </th>
              <th scope="col" className="w-[12%] px-2 text-center max-lg:sr-only">
                Status
              </th>
              <th scope="col" className="w-14 text-center max-lg:sr-only">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="max-lg:block">
            {loading || filtered.length === 0 ? (
              <tr className="max-lg:block">
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-slate-600 dark:text-slate-300 max-lg:block"
                >
                  {loading
                    ? "Memuat surat jalan..."
                    : awal && akhir && awal > akhir
                      ? "Tanggal akhir harus sama atau setelah tanggal awal."
                      : data.length
                        ? "Tidak ada surat jalan yang sesuai."
                        : "Belum ada surat jalan."}
                </td>
              </tr>
            ) : (
              filtered.map((sj) => (
                <BarisSuratJalan
                  key={sj.id}
                  sj={sj}
                  onPreview={onPreview}
                  onPrint={onPrint}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onAdvanceStatus={onAdvanceStatus}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > 0 && (
        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          Pilih baris atau nomor untuk melihat alamat lengkap, pengiriman, dan barang.
        </p>
      )}
    </div>
  );
}
