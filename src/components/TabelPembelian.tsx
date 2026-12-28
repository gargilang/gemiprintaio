"use client";

import { useState, useMemo, memo, useRef, useEffect } from "react";
import { SearchIcon } from "./icons/ContentIcons";
import MenuAksi from "./MenuAksi";

interface Purchase {
  id: string;
  tanggal: string;
  nomor_pembelian?: string;
  nomor_faktur: string;
  id_vendor: string | null;
  vendor_name: string | null;
  vendor_alamat?: string | null;
  vendor_telepon?: string | null;
  vendor_kontak_person?: string | null;
  metode_pembayaran?: string;
  status_pembayaran?: string;
  status_transaksi?: string;
  catatan: string | null;
  diterima_oleh?: string | null;
  created_by_name?: string | null;
  total_harga: number;
  jumlah_dibayar?: number;
  dibuat_pada?: string;
  /** Tipe pembelian (BARANG secara bawaan, MAKLON untuk pekerjaan subkontrak). */
  tipe_pembelian?: "BARANG" | "MAKLON";
  /** ID penjualan sumber untuk pesanan maklon. */
  penjualan_id_sumber?: string | null;
  items: {
    id: string;
    id_barang: string;
    nama_barang: string;
    id_satuan: string;
    nama_satuan: string;
    faktor_konversi: number;
    jumlah: number;
    harga_beli: number;
    panjang?: number | null;
    lebar?: number | null;
    jumlah_roll?: number | null;
  }[];
}

interface PurchaseTableProps {
  purchases: Purchase[];
  aksiTagihan?: React.ReactNode;
  loading: boolean;
  onEdit: (purchase: Purchase) => void;
  onDelete: (purchase: Purchase) => void;
  onRevert?: (purchase: Purchase) => void;
  onRetur?: (purchase: Purchase) => void;
  onError?: (msg: string) => void;
}

const pilihan = ["Semua", "Lunas", "Belum Lunas"] as const;
const formatAngka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 6 });
const rupiah = (nilai: number) => "Rp " + formatAngka.format(nilai);
const statusBayar = (p: Purchase) => p.status_pembayaran || "LUNAS";

function ukuran(item: Purchase["items"][number]) {
  if (item.lebar && item.panjang) {
    return `${item.jumlah_roll || 1} rol × ${formatAngka.format(item.lebar)} m × ${formatAngka.format(item.panjang)} m`;
  }
  return `${formatAngka.format(item.jumlah)} ${item.nama_satuan || ""}`;
}

const PurchaseRow = memo(
  ({
    purchase,
    onEdit,
    onDelete,
    onRevert,
    onRetur,
    onError,
  }: {
    purchase: Purchase;
    onEdit: (purchase: Purchase) => void;
    onDelete: (purchase: Purchase) => void;
    onRevert?: (purchase: Purchase) => void;
    onRetur?: (purchase: Purchase) => void;
    onError?: (msg: string) => void;
  }) => {
    const [showDetails, setShowDetails] = useState(false);
    const [printing, setPrinting] = useState(false);

    const handlePreview = async (e?: React.MouseEvent) => {
      e?.stopPropagation();
      setPrinting(true);
      try {
        const { generateFakturPembelianHTML, formatUkuranPembelian } = await import(
          "@/lib/faktur-pembelian-print"
        );
        let shop:
          | { nama_toko?: string | null; slogan?: string | null }
          | undefined;
        try {
          const { getShopSettingsAction } = await import(
            "@/app/pengaturan/actions"
          );
          const settings = await getShopSettingsAction();
          shop = { nama_toko: settings.nama_toko, slogan: settings.slogan };
        } catch {
          // Gunakan pengaturan bawaan.
        }
        const html = generateFakturPembelianHTML({
          nomor_pembelian: purchase.nomor_pembelian || purchase.nomor_faktur,
          nomor_faktur_vendor: purchase.nomor_faktur,
          tanggal: purchase.tanggal,
          shop,
          vendor_nama: purchase.vendor_name || undefined,
          vendor_alamat: purchase.vendor_alamat || undefined,
          vendor_telepon: purchase.vendor_telepon || undefined,
          vendor_kontak: purchase.vendor_kontak_person || undefined,
          dibuat_oleh: purchase.created_by_name || undefined,
          diterima_oleh: purchase.diterima_oleh || undefined,
          catatan: purchase.catatan || undefined,
          items: purchase.items.map((item) => ({
            nama: item.nama_barang,
            ukuran: formatUkuranPembelian(item.panjang, item.lebar, item.jumlah_roll),
            qty: item.jumlah,
            satuan: item.nama_satuan,
            harga: item.harga_beli,
            jumlah: item.jumlah * item.harga_beli,
          })),
          total: purchase.total_harga,
          jumlah_dibayar: purchase.jumlah_dibayar ?? purchase.total_harga,
          status_pembayaran: purchase.status_pembayaran || "LUNAS",
        });
        window.dispatchEvent(
          new CustomEvent("gemi:preview-faktur", {
            detail: {
              html,
              title: `Bukti Pembelian ${purchase.nomor_pembelian || purchase.nomor_faktur}`,
            },
          })
        );
      } catch (e) {
        console.error("previewFakturPembelian error:", e);
        onError?.("Gagal menyiapkan pratinjau.");
      } finally {
        setPrinting(false);
      }
    };

    const handlePrint = async (e?: React.MouseEvent) => {
      e?.stopPropagation();
      setPrinting(true);
      try {
        const { printFakturPembelian, formatUkuranPembelian } = await import(
          "@/lib/faktur-pembelian-print"
        );
        let shop:
          | { nama_toko?: string | null; slogan?: string | null }
          | undefined;
        try {
          const { getShopSettingsAction } = await import(
            "@/app/pengaturan/actions"
          );
          const settings = await getShopSettingsAction();
          shop = {
            nama_toko: settings.nama_toko,
            slogan: settings.slogan,
          };
        } catch (settingsError) {
          console.warn("Data usaha tidak bisa dimuat untuk mencetak pembelian:", settingsError);
        }
        await printFakturPembelian({
          nomor_pembelian:
            purchase.nomor_pembelian || purchase.nomor_faktur,
          nomor_faktur_vendor: purchase.nomor_faktur,
          tanggal: purchase.tanggal,
          shop,
          vendor_nama: purchase.vendor_name || undefined,
          vendor_alamat: purchase.vendor_alamat || undefined,
          vendor_telepon: purchase.vendor_telepon || undefined,
          vendor_kontak: purchase.vendor_kontak_person || undefined,
          dibuat_oleh: purchase.created_by_name || undefined,
          diterima_oleh: purchase.diterima_oleh || undefined,
          catatan: purchase.catatan || undefined,
          items: purchase.items.map((item) => ({
            nama: item.nama_barang,
            ukuran: formatUkuranPembelian(item.panjang, item.lebar, item.jumlah_roll),
            qty: item.jumlah,
            satuan: item.nama_satuan,
            harga: item.harga_beli,
            jumlah: item.jumlah * item.harga_beli,
          })),
          total: purchase.total_harga,
          jumlah_dibayar: purchase.jumlah_dibayar ?? purchase.total_harga,
          status_pembayaran: purchase.status_pembayaran || "LUNAS",
        });
      } catch (e) {
        console.error("printFakturPembelian error:", e);
        onError?.("Gagal menyiapkan dokumen untuk dicetak.");
      } finally {
        setPrinting(false);
      }
    };
    // Parse tanggal sebagai tanggal lokal (format YYYY-MM-DD dari database)
    // Don't use new Date() directly as it treats YYYY-MM-DD as UTC midnight
    const [year, month, day] = purchase.tanggal.slice(0, 10).split("-").map(Number);
    const tanggalFormatted = new Date(year, month - 1, day).toLocaleDateString(
      "id-ID",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );

    const isVoid = purchase.status_transaksi === "VOIDED";
    const nomor = purchase.nomor_pembelian || purchase.nomor_faktur;
    const pertama = purchase.items[0];
    const status = statusBayar(purchase);

    return (
      <>
        <tr
          className="cursor-pointer border-b border-slate-200 wrap-anywhere text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-center max-lg:gap-3 max-lg:p-4 max-lg:[&>td]:p-0"
          onClick={() => setShowDetails(!showDetails)}
        >
          <td className="px-4 py-4">
            <button
              type="button"
              aria-label={`Rincian ${nomor}`}
              aria-expanded={showDetails}
              onClick={(e) => {
                e.stopPropagation();
                setShowDetails(!showDetails);
              }}
              className={`text-left font-bold text-blue-700 hover:underline dark:text-cyan-300 ${isVoid ? "line-through" : ""}`}
            >
              {nomor}
            </button>
            {purchase.nomor_faktur && purchase.nomor_faktur !== nomor && (
              <div className="text-sm text-slate-600 dark:text-slate-300">{purchase.nomor_faktur}</div>
            )}
            {purchase.tipe_pembelian === "MAKLON" && (
              <span className="rounded bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-900 dark:bg-blue-950 dark:text-blue-200">Maklon</span>
            )}
          </td>
          <td className="px-2 py-4 text-sm max-lg:text-right">{tanggalFormatted}</td>
          <td className="px-2 py-4">{purchase.vendor_name || "Tanpa Vendor"}</td>
          <td className="px-2 py-4 max-lg:col-span-2">
            <div className="font-bold">{pertama?.nama_barang || "—"}</div>
            {pertama && <div className="text-sm text-slate-600 dark:text-slate-300">{ukuran(pertama)}</div>}
            {purchase.items.length > 1 && (
              <div className="text-sm font-medium text-blue-700 dark:text-cyan-300">+{purchase.items.length - 1} barang lainnya</div>
            )}
            {purchase.catatan && <div className="line-clamp-1 text-sm italic text-slate-600 dark:text-slate-300">{purchase.catatan}</div>}
          </td>
          <td className="px-2 py-4 font-bold tabular-nums lg:text-right">{rupiah(purchase.total_harga)}</td>
          <td className="px-1 py-4 text-center">
            <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${isVoid
              ? "bg-rose-100 text-rose-900 dark:bg-rose-900 dark:text-rose-100"
              : status === "LUNAS"
                ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100"
                : "bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100"}`}>
              {isVoid ? "Dibatalkan" : status === "LUNAS" ? "Lunas" : status === "SEBAGIAN" ? "Sebagian" : "Belum Lunas"}
            </span>
          </td>
          <td className="py-3 max-lg:col-start-2 max-lg:row-start-2 max-lg:justify-self-end" onClick={(e) => e.stopPropagation()}>
            <MenuAksi
              labelMenu={`Aksi untuk ${nomor}`}
              aksi={[
                {
                  label: "Pratinjau Faktur",
                  judul: "Pratinjau faktur pembelian (jendela mengambang)",
                  disabled: printing,
                  onClick: handlePreview,
                  ikon: (
                    <svg
                      className="w-5 h-5 text-indigo-600 dark:text-indigo-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  ),
                },
                {
                  label: "Cetak Bukti Penerimaan",
                  judul: "Cetak Bukti Penerimaan Barang",
                  disabled: printing,
                  onClick: handlePrint,
                  ikon: (
                    <svg
                      className="w-5 h-5 text-blue-600 dark:text-blue-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                      />
                    </svg>
                  ),
                },
                {
                  label: "Ubah",
                  judul: "Ubah",
                  tampil:
                    purchase.status_transaksi !== "VOIDED" &&
                    (purchase.status_pembayaran !== "LUNAS" ||
                      purchase.metode_pembayaran === "CASH"),
                  onClick: () => onEdit(purchase),
                  ikon: (
                    <svg
                      className="w-5 h-5 text-indigo-600 dark:text-indigo-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  ),
                },
                {
                  label: "Kembalikan ke TAGIHAN",
                  judul: "Kembalikan ke Status TAGIHAN",
                  tampil:
                    purchase.status_transaksi !== "VOIDED" &&
                    purchase.status_pembayaran === "LUNAS" &&
                    purchase.metode_pembayaran !== "CASH" &&
                    !!onRevert,
                  onClick: () => onRevert?.(purchase),
                  ikon: (
                    <svg
                      className="w-5 h-5 text-indigo-600 dark:text-indigo-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                      />
                    </svg>
                  ),
                },
                {
                  label: "Retur ke Vendor",
                  judul: "Retur ke vendor",
                  tampil: purchase.status_transaksi !== "VOIDED" && !!onRetur,
                  onClick: () => onRetur?.(purchase),
                  ikon: (
                    <svg
                      className="w-5 h-5 text-amber-600 dark:text-amber-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 10h10a8 8 0 018 8v2M3 10l6-6m-6 6l6 6"
                      />
                    </svg>
                  ),
                },
                {
                  label: "Batalkan",
                  judul: "Batalkan",
                  varian: "bahaya",
                  disabled: purchase.status_transaksi === "VOIDED",
                  onClick: () => onDelete(purchase),
                  ikon: (
                    <svg
                      className="w-5 h-5 text-red-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  ),
                },
              ]}
            />
          </td>
        </tr>
        {showDetails && (
          <tr className="bg-blue-50 dark:bg-blue-950/50 max-lg:block">
            <td colSpan={7} className="space-y-2 p-4 wrap-anywhere text-sm text-[var(--navy)] dark:text-slate-100 max-lg:block">
              <div className="font-bold">Rincian Pembelian {nomor}</div>
              {purchase.catatan && <p>{purchase.catatan}</p>}
              {purchase.metode_pembayaran && <p>Metode pembayaran {purchase.metode_pembayaran}</p>}
              {purchase.items.map((item, i) => (
                <div key={item.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-white p-3 dark:bg-slate-900">
                  <div className="font-semibold">{i + 1}. {item.nama_barang}</div>
                  <div className="tabular-nums">
                    {formatAngka.format(item.jumlah)} {item.nama_satuan} × {rupiah(item.harga_beli || 0)} ={" "}
                    <strong>{rupiah(item.jumlah * (item.harga_beli || 0))}</strong>
                    {item.lebar && item.panjang ? <div>{ukuran(item)}</div> : null}
                  </div>
                </div>
              ))}
            </td>
          </tr>
        )}
      </>
    );
  }
);

PurchaseRow.displayName = "PurchaseRow";

export default function TabelPembelian({
  purchases,
  aksiTagihan,
  loading,
  onEdit,
  onDelete,
  onRevert,
  onRetur,
  onError,
}: PurchaseTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  // Secara bawaan pembelian yang dibatalkan (VOID) disembunyikan dari daftar
  // utama. Data tidak dihapus, hanya disembunyikan dari tampilan.
  const [tampilkanVoid, setTampilkanVoid] = useState(false);
  const [sortBy, setSortBy] = useState<"date" | "total" | "status" | "created">(
    "created"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [awal, setAwal] = useState("");
  const [akhir, setAkhir] = useState("");
  const [status, setStatus] = useState<(typeof pilihan)[number]>("Semua");
  const wadah = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (wadah.current) wadah.current.scrollTop = 0;
  }, [awal, akhir, searchQuery, status, sortBy, sortOrder, tampilkanVoid]);

  const hasil = useMemo(() => {
    const kata = searchQuery.trim().toLowerCase();
    return purchases.filter((p) => {
      const tanggal = p.tanggal.slice(0, 10);
      if ((awal && tanggal < awal) || (akhir && tanggal > akhir)) return false;
      return !kata || [p.nomor_pembelian, p.nomor_faktur, p.vendor_name, p.catatan]
        .some((teks) => teks?.toLowerCase().includes(kata)) ||
        p.items.some((item) => item.nama_barang?.toLowerCase().includes(kata));
    });
  }, [purchases, awal, akhir, searchQuery]);

  const jumlahVoid = hasil.filter((p) => p.status_transaksi === "VOIDED").length;
  const aktif = hasil.filter((p) => p.status_transaksi !== "VOIDED");
  const lunas = aktif.filter((p) => statusBayar(p) === "LUNAS").length;
  const jumlah = {
    Semua: aktif.length + (tampilkanVoid ? jumlahVoid : 0),
    Lunas: lunas,
    "Belum Lunas": aktif.length - lunas,
  };

  const filteredPurchases = useMemo(() => {
    const filtered = hasil.filter((p) => {
      if (p.status_transaksi === "VOIDED") return tampilkanVoid && status === "Semua";
      return status === "Semua" || (statusBayar(p) === "LUNAS") === (status === "Lunas");
    });

    filtered.sort((a, b) => {
      let comparison = 0;
      if (sortBy === "date") {
        comparison =
          new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime();
      } else if (sortBy === "total") {
        comparison = a.total_harga - b.total_harga;
      } else if (sortBy === "status") {
        // Urutkan berdasarkan status: HUTANG > SEBAGIAN > LUNAS
        const statusOrder = { HUTANG: 0, SEBAGIAN: 1, LUNAS: 2 };
        const aStatus = a.status_pembayaran || "LUNAS";
        const bStatus = b.status_pembayaran || "LUNAS";
        comparison =
          (statusOrder[aStatus as keyof typeof statusOrder] ?? 3) -
          (statusOrder[bStatus as keyof typeof statusOrder] ?? 3);
        // Kalau status sama, urut tanggal (terlama duluan untuk hutang)
        if (comparison === 0) {
          comparison =
            new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime();
        }
      } else if (sortBy === "created") {
        // Urut berdasarkan tanggal pembuatan (dibuat_pada)
        const aTime = a.dibuat_pada ? new Date(a.dibuat_pada).getTime() : 0;
        const bTime = b.dibuat_pada ? new Date(b.dibuat_pada).getTime() : 0;
        comparison = aTime - bTime;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

    return filtered;
  }, [hasil, status, sortBy, sortOrder, tampilkanVoid]);

  // Pembelian yang dibatalkan tidak masuk total meski terlihat.
  const totalPembelian = useMemo(() => {
    return filteredPurchases
      .filter((p) => p.status_transaksi !== "VOIDED")
      .reduce((sum, p) => sum + p.total_harga, 0);
  }, [filteredPurchases]);

  const handleSort = (field: "date" | "total" | "status") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder(field === "status" ? "asc" : "desc");
    }
  };

  function kepala(kolom: "date" | "total" | "status", label: string, gaya: string) {
    const dipilih = sortBy === kolom;
    return (
      <th scope="col" className={gaya} aria-sort={!dipilih ? "none" : sortOrder === "asc" ? "ascending" : "descending"}>
        <button type="button" className="py-3 hover:text-[var(--cyan)] dark:hover:text-[var(--cyan)]" onClick={() => handleSort(kolom)}>
          {label} {dipilih && <span aria-hidden>{sortOrder === "asc" ? "↑" : "↓"}</span>}
        </button>
      </th>
    );
  }

  const gayaTanggal = "block min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:[color-scheme:dark] dark:focus:ring-[var(--cyan)]";

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl border border-blue-100 bg-white p-4 text-sm text-[var(--navy)] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" aria-label="Dari tanggal" className={gayaTanggal} max={akhir} value={awal} onChange={(e) => setAwal(e.target.value)} />
            <span aria-hidden>–</span>
            <input type="date" aria-label="Sampai tanggal" className={gayaTanggal} min={awal} value={akhir} onChange={(e) => setAkhir(e.target.value)} />
          </div>
          <div role="group" aria-label="Filter pembayaran" className="flex flex-wrap gap-2">
            {pilihan.map((nama) => (
              <button key={nama} type="button" aria-pressed={status === nama} onClick={() => setStatus(nama)}
                className={`flex items-center gap-2 rounded-lg border px-2 py-2 font-medium sm:px-3 ${status === nama
                  ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                  : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"}`}>
                {nama} <span className="font-semibold tabular-nums">{jumlah[nama]}</span>
              </button>
            ))}
          </div>
          <label className="relative w-full sm:w-72">
            <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <input type="search" aria-label="Cari pembelian, faktur, vendor, barang atau catatan"
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pembelian, vendor, barang..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]" />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
          <div className="mr-auto">
            {filteredPurchases.length} transaksi · Total pembelian <strong className="text-base">{rupiah(totalPembelian)}</strong>
          </div>
          {(jumlahVoid > 0 || tampilkanVoid) && (
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={tampilkanVoid} onChange={(e) => {
                setTampilkanVoid(e.target.checked);
                if (e.target.checked) setStatus("Semua");
              }} />
              Tampilkan yang dibatalkan ({jumlahVoid})
            </label>
          )}
          {aksiTagihan}
        </div>
      </div>

      <div ref={wadah} className="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <table aria-label="Daftar Pembelian" className="w-full table-fixed text-left max-lg:block">
          <thead className="sticky top-0 z-10 bg-[var(--navy)] text-sm text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:block">
            <tr className="max-lg:flex max-lg:justify-between max-lg:px-3 max-lg:[&>th]:w-auto">
              <th scope="col" className="w-[17%] px-4 max-lg:sr-only">No. Pembelian</th>
              {kepala("date", "Tanggal", "w-[13%] px-2")}
              <th scope="col" className="w-[16%] px-2 max-lg:sr-only">Vendor</th>
              <th scope="col" className="px-2 max-lg:sr-only">Barang</th>
              {kepala("total", "Total", "w-[15%] px-2 text-right")}
              {kepala("status", "Pembayaran", "w-[14%] text-center")}
              <th scope="col" className="w-14 text-center max-lg:sr-only">Aksi</th>
            </tr>
          </thead>
          <tbody className="max-lg:block">
            {loading || !filteredPurchases.length ? (
              <tr className="max-lg:block">
                <td colSpan={7} className="px-4 py-12 text-center text-slate-600 dark:text-slate-300 max-lg:block">
                  {loading ? "Memuat pembelian..." : awal && akhir && awal > akhir ? "Tanggal akhir harus sama atau setelah tanggal awal" : purchases.length ? "Tidak ada pembelian yang sesuai" : "Belum ada pembelian"}
                </td>
              </tr>
            ) : filteredPurchases.map((purchase) => (
              <PurchaseRow
                key={purchase.id}
                purchase={purchase}
                onEdit={onEdit}
                onDelete={onDelete}
                onRevert={onRevert}
                onRetur={onRetur}
                onError={onError}
              />
            ))}
          </tbody>
        </table>
      </div>
      {filteredPurchases.length > 0 && (
        <p className="text-center text-sm text-slate-600 dark:text-slate-300">Pilih baris untuk melihat rincian pembelian.</p>
      )}
    </div>
  );
}
