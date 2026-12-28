"use client";

import JudulDaftar from "@/components/JudulDaftar";
import { useMemo, useState, useRef, useEffect } from "react";
import { useCachedData, useInvalidate } from "@/lib/use-cached-data";
import { PrinterIcon } from "@/components/icons/PageIcons";
import {
  PencilIcon,
  SearchIcon,
  TrashIcon,
} from "@/components/icons/ContentIcons";
import ToastNotifikasi, {
  NotificationToastProps,
} from "@/components/ToastNotifikasi";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import ModalKatalogMaklon from "./ModalKatalogMaklon";
import ModalReconcilePendingMaklon from "./ModalReconcilePendingMaklon";
import type { Vendor } from "@/lib/services/vendors-service";
import type { KatalogMaklon } from "@/lib/services/katalog-maklon-service";
import type { PendingMaklonRow } from "@/lib/services/pending-maklon-service";
import { getVendorsAction } from "@/app/vendors/actions";
import {
  deleteKatalogMaklonAction,
  listKatalogMaklonAction,
  listPendingMaklonAction,
} from "./actions";

const rupiah = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });
const money = (value: number) => rupiah.format(Number(value || 0));

const namaKategori = (item: KatalogMaklon) => item.kategori_nama || item.kategori || "";
const pilihanStatus = ["Semua", "Aktif", "Nonaktif"] as const;
const gayaPilihan = "min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)] sm:w-44";

export default function KatalogMaklonPage() {
  // Sertakan produk nonaktif agar bisa diaktifkan kembali.
  const {
    data: itemsData,
    isLoading,
    error: galatKatalog,
    mutate,
  } = useCachedData<KatalogMaklon[]>("katalog-maklon", () =>
    listKatalogMaklonAction(false),
  );
  const items = useMemo(() => itemsData ?? [], [itemsData]);

  const { data: vendorsData } = useCachedData<Vendor[]>("vendors", async () => {
    const result = await getVendorsAction();
    return (result as Vendor[]) || [];
  });
  const vendors = useMemo(() => vendorsData ?? [], [vendorsData]);
  const vendorMap = useMemo(() => {
    const map = new Map<string, Vendor>();
    for (const v of vendors) map.set(v.id, v);
    return map;
  }, [vendors]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterKategori, setFilterKategori] = useState("");
  const [filterVendor, setFilterVendor] = useState("");
  const [status, setStatus] = useState<(typeof pilihanStatus)[number]>("Semua");
  const [antrean, setAntrean] = useState(false);
  const [urutan, setUrutan] = useState<"none" | "ascending" | "descending">("none");
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<KatalogMaklon | null>(null);
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    show: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);
  const [reconcileItem, setReconcileItem] = useState<PendingMaklonRow | null>(
    null,
  );

  // Pekerjaan yang dicatat tanpa vendor atau biaya saat transaksi.
  const {
    data: pendingData,
    isLoading: pendingLoading,
    error: galatAntrean,
    mutate: mutatePending,
  } = useCachedData<PendingMaklonRow[]>("pending-maklon-v1", () =>
    listPendingMaklonAction(),
  );
  const pendingItems = useMemo(() => pendingData ?? [], [pendingData]);
  const invalidate = useInvalidate();

  const showMsg = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 3000);
  };

  const reload = async () => {
    await mutate();
  };

  // Perbarui antrean, katalog, laporan dan buku kas setelah pengisian biaya.
  const reloadAfterReconcile = async () => {
    await Promise.all([mutatePending(), mutate()]);
    invalidate("katalog-maklon");
    invalidate("pos-init");
    invalidate("keuangan");
    invalidate("penjualan");
    invalidate("riwayat");
  };

  const kategoriOptions = useMemo(
    () => Array.from(new Set(items.map(namaKategori).filter(Boolean))).sort(),
    [items],
  );
  const pilihanVendor = useMemo(() => {
    const terpakai = new Set(items.map((item) => item.vendor_subkontrak_id_default));
    if (filterVendor) terpakai.add(filterVendor);
    return vendors.filter((vendor) => terpakai.has(vendor.id));
  }, [items, vendors, filterVendor]);

  const hasilCari = useMemo(() => {
    const kata = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const id = item.vendor_subkontrak_id_default;
      if (filterKategori && namaKategori(item) !== filterKategori) return false;
      if (filterVendor && (filterVendor === "tanpa" ? !!id : id !== filterVendor)) return false;
      return !kata || [item.nama_produk, namaKategori(item), id && vendorMap.get(id)?.nama_perusahaan]
        .some((nilai) => nilai?.toLowerCase().includes(kata));
    });
  }, [items, searchQuery, filterKategori, filterVendor, vendorMap]);

  const aktif = hasilCari.filter((item) => Number(item.is_aktif) === 1).length;
  const jumlah = { Semua: hasilCari.length, Aktif: aktif, Nonaktif: hasilCari.length - aktif };
  const filteredItems = useMemo(() => {
    const hasil = hasilCari.filter((item) =>
      status === "Semua" || (Number(item.is_aktif) === 1) === (status === "Aktif"),
    );
    if (urutan === "none") return hasil;
    const pembanding = new Intl.Collator("id", { numeric: true, sensitivity: "base" });
    return hasil.sort((a, b) =>
      (urutan === "ascending" ? 1 : -1) * pembanding.compare(a.nama_produk, b.nama_produk),
    );
  }, [hasilCari, status, urutan]);

  const wadah = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (wadah.current) wadah.current.scrollTop = 0;
  }, [antrean, status, filterKategori, filterVendor, searchQuery, urutan]);

  const handleAdd = () => {
    setEditingItem(null);
    setShowModal(true);
  };

  const handleEdit = (item: KatalogMaklon) => {
    setEditingItem(item);
    setShowModal(true);
  };

  const handleDelete = (item: KatalogMaklon) => {
    setConfirmDialog({
      show: true,
      title: "Hapus Katalog Extra",
      message: `Yakin ingin menghapus "${item.nama_produk}" dari katalog extra?\n\nData akan dihapus permanen dari daftar.`,
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await deleteKatalogMaklonAction(item.id);
          showMsg("success", "Katalog extra berhasil dihapus");
          await reload();
        } catch (error) {
          showMsg("error", error instanceof Error ? error.message : "Gagal menghapus katalog extra");
        }
      },
    });
  };

  const loading = isLoading && items.length === 0;

  return (
    <div className="space-y-6">
      <JudulDaftar
        ikon={PrinterIcon}
        judul="Katalog Extra"
        keterangan="Produk dan layanan maklon dari vendor rekanan"
        aksi="Tambah Produk"
        onClick={handleAdd}
      />

      <div className="space-y-4 rounded-xl border border-blue-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap justify-between gap-3">
          <div role="group" aria-label="Tampilan katalog" className="flex flex-wrap gap-2">
            {[false, true].map((tertunda) => {
              const dipilih = antrean === tertunda;
              return (
                <button
                  key={String(tertunda)}
                  type="button"
                  aria-pressed={dipilih}
                  onClick={() => setAntrean(tertunda)}
                  className={`flex items-center gap-2 rounded-lg border px-2 py-2 text-sm font-medium sm:px-3 transition-colors ${
                  dipilih
                    ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                    : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                }`}
                >
                  {tertunda ? "Perlu Vendor & HPP" : "Katalog"}
                  {tertunda && (
                    <span className="rounded-full bg-amber-100 px-2 font-semibold text-amber-900 dark:bg-amber-200 dark:text-amber-950">
                      {galatAntrean ? "!" : pendingLoading && !pendingItems.length ? "…" : pendingItems.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {!antrean && (
            <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap">
              <label className="relative">
                <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                <input
                  type="search"
                  aria-label="Cari produk, kategori atau vendor"
                  placeholder="Cari produk, kategori, vendor..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)] sm:w-64"
                />
              </label>
              <select aria-label="Kategori" className={gayaPilihan} value={filterKategori} onChange={(e) => setFilterKategori(e.target.value)}>
                <option value="">Semua Kategori</option>
                {filterKategori && !kategoriOptions.includes(filterKategori) && <option>{filterKategori}</option>}
                {kategoriOptions.map((kategori) => <option key={kategori}>{kategori}</option>)}
              </select>
              <select aria-label="Vendor" className={gayaPilihan} value={filterVendor} onChange={(e) => setFilterVendor(e.target.value)}>
                <option value="">Semua Vendor</option>
                <option value="tanpa">Tanpa Vendor</option>
                {pilihanVendor.map((v) => <option key={v.id} value={v.id}>{v.nama_perusahaan}</option>)}
              </select>
            </div>
          )}
        </div>
        {!antrean && (
          <div role="group" aria-label="Status produk" className="flex flex-wrap gap-2">
            {pilihanStatus.map((nama) => (
              <button
                key={nama}
                type="button"
                aria-pressed={status === nama}
                onClick={() => setStatus(nama)}
                className={`rounded-md px-2 py-1 text-sm font-medium ${status === nama
                  ? "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-cyan-200"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}
              >
                {nama} <span className="font-bold tabular-nums">{jumlah[nama]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900" ref={wadah}>
        {!antrean ? (
          <table aria-label="Katalog Extra" className="w-full table-fixed text-left max-lg:block">
            <thead className="sticky top-0 z-10 bg-[var(--navy)] text-sm text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:block">
              <tr className="max-lg:block">
                <th scope="col" aria-sort={urutan} className="px-4 py-3 max-lg:block">
                  <button
                    type="button"
                    onClick={() => setUrutan(urutan === "none" ? "ascending" : urutan === "ascending" ? "descending" : "none")}
                    className="hover:text-[var(--cyan)] dark:hover:text-[var(--cyan)]"
                  >
                    Nama Produk <span aria-hidden>{urutan === "ascending" ? "↑" : urutan === "descending" ? "↓" : "↕"}</span>
                  </button>
                </th>
                <th scope="col" className="w-[13%] px-2 py-3 max-lg:sr-only">Satuan</th>
                <th scope="col" className="w-[16%] px-2 py-3 max-lg:sr-only">Harga Jual</th>
                <th scope="col" className="w-[16%] px-2 py-3 max-lg:sr-only">HPP</th>
                <th scope="col" className="w-[20%] px-2 py-3 max-lg:sr-only">Vendor</th>
                <th scope="col" className="w-24 py-3 text-center max-lg:sr-only">Aksi</th>
              </tr>
            </thead>
            <tbody className="max-lg:block">
              {!filteredItems.length ? (
                <tr className="max-lg:block">
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-600 dark:text-slate-300 max-lg:block">
                    {loading ? "Memuat produk..." : galatKatalog ? (
                      <>Gagal memuat katalog. <button onClick={reload} className="underline">Coba Lagi</button></>
                    ) : items.length ? "Tidak ada produk yang sesuai" : "Belum ada produk dalam katalog"}
                  </td>
                </tr>
              ) : filteredItems.map((item) => {
                const vendor = vendorMap.get(item.vendor_subkontrak_id_default || "");
                const tersedia = Number(item.is_aktif) === 1;
                const satuan = item.butuh_dimensi_status === 1 ? "m²" : item.nama_satuan;
                return (
                  <tr key={item.id} className="wrap-anywhere border-b border-slate-200 text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-2 max-lg:items-center max-lg:gap-3 max-lg:p-4 max-lg:[&>td]:p-0">
                    <td className="px-4 py-4 max-lg:col-span-2">
                      <div className="text-lg font-bold">{item.nama_produk}</div>
                      <div className="text-sm text-slate-600 dark:text-slate-300">{namaKategori(item)}</div>
                    </td>
                    <td className="px-2 py-4 max-lg:col-span-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {satuan}
                        <span className={`rounded-md px-2 py-1 text-xs font-semibold ${tersedia
                          ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100"
                          : "bg-rose-100 text-rose-900 dark:bg-rose-900 dark:text-rose-100"}`}>
                          {tersedia ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>
                    </td>
                    {[["Harga Jual", money(item.harga_jual_default)], ["HPP", money(item.biaya_subkontrak_default)]].map(([label, nilai]) => (
                      <td key={label} className="px-2 py-4">
                        <div className="text-sm text-slate-600 dark:text-slate-300 lg:hidden">{label}</div>
                        <div className="font-bold tabular-nums">{nilai}</div>
                        <div className="text-sm text-slate-600 dark:text-slate-300">per {satuan}</div>
                      </td>
                    ))}
                    <td className="px-2 py-4 max-lg:col-span-2">
                      <div className="text-sm text-slate-600 dark:text-slate-300 lg:hidden">Vendor</div>
                      <div className="font-semibold">{vendor?.nama_perusahaan || (item.vendor_subkontrak_id_default ? "Tidak ditemukan" : "Pilih saat transaksi")}</div>
                      {vendor?.alamat && <div className="text-sm text-slate-600 dark:text-slate-300">{vendor.alamat}</div>}
                    </td>
                    <td className="py-4 max-lg:col-span-2">
                      <div className="flex justify-center gap-1 max-lg:justify-end">
                        <button type="button" onClick={() => handleEdit(item)} aria-label={`Ubah ${item.nama_produk}`} title="Ubah"
                          className="rounded-lg p-2 text-blue-700 hover:bg-blue-100 dark:text-cyan-300 dark:hover:bg-blue-900">
                          <PencilIcon size={20} />
                        </button>
                        <button type="button" onClick={() => handleDelete(item)} aria-label={`Hapus ${item.nama_produk}`} title="Hapus"
                          className="rounded-lg p-2 text-rose-700 hover:bg-rose-100 dark:text-rose-300 dark:hover:bg-rose-950">
                          <TrashIcon size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table aria-label="Pekerjaan yang perlu vendor dan HPP" className="w-full table-fixed text-left max-lg:block">
            <thead className="sticky top-0 z-10 bg-[var(--navy)] text-sm text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:sr-only">
              <tr>
                <th scope="col" className="px-4 py-3">Faktur</th>
                <th scope="col" className="px-2 py-3">Pelanggan</th>
                <th scope="col" className="px-2 py-3">Pekerjaan</th>
                <th scope="col" className="w-20 px-2 py-3">Jumlah</th>
                <th scope="col" className="px-2 py-3">Subtotal</th>
                <th scope="col" className="w-48 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="max-lg:block">
              {!pendingItems.length ? (
                <tr className="max-lg:block">
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-600 dark:text-slate-300 max-lg:block">
                    {pendingLoading ? "Memuat pekerjaan..." : galatAntrean ? (
                      <>Gagal memuat pekerjaan. <button onClick={() => mutatePending()} className="underline">Coba Lagi</button></>
                    ) : "Semua pekerjaan maklon sudah dilengkapi vendor dan HPP"}
                  </td>
                </tr>
              ) : pendingItems.map((row) => (
                <tr key={row.id} className="wrap-anywhere border-b border-slate-200 text-[var(--navy)] hover:bg-blue-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-2 max-lg:gap-3 max-lg:p-4 max-lg:[&>td]:p-0">
                  <td className="px-4 py-4 max-lg:col-span-2">
                    <div className="font-semibold">{row.nomor_faktur || "Tanpa faktur"}</div>
                    <div className="text-sm text-slate-600 dark:text-slate-300">{row.tanggal || "—"}</div>
                  </td>
                  <td className="px-2 py-4 max-lg:col-span-2">{row.pelanggan_nama || "—"}</td>
                  <td className="px-2 py-4 max-lg:col-span-2">
                    <div className="font-semibold">{row.deskripsi_pekerjaan || "—"}</div>
                    {row.katalog_maklon_id === null && <span className="text-sm text-amber-800 dark:text-amber-300">Sekali Pakai</span>}
                  </td>
                  <td className="px-2 py-4"><div className="text-sm lg:hidden">Jumlah</div>{row.jumlah}</td>
                  <td className="px-2 py-4"><div className="text-sm lg:hidden">Subtotal</div>{money(row.subtotal)}</td>
                  <td className="py-4 text-center max-lg:col-span-2">
                    <button type="button" onClick={() => setReconcileItem(row)}
                      className="inline-flex items-center gap-2 rounded-lg bg-[var(--blue)] px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200">
                      <PencilIcon size={16} />
                      Isi Vendor &amp; HPP
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <ModalKatalogMaklon
          item={editingItem}
          vendors={vendors}
          onClose={() => setShowModal(false)}
          onSuccess={reload}
          showNotification={showMsg}
        />
      )}

      {reconcileItem && (
        <ModalReconcilePendingMaklon
          item={reconcileItem}
          vendors={vendors}
          onClose={() => setReconcileItem(null)}
          onSuccess={reloadAfterReconcile}
          showNotification={showMsg}
        />
      )}

      {notice && (
        <ToastNotifikasi type={notice.type} message={notice.message} />
      )}

      {confirmDialog?.show && (
        <DialogKonfirmasi
          show={confirmDialog.show}
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmText="Ya, Hapus"
          cancelText="Batal"
          type="danger"
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
        />
      )}
    </div>
  );
}
