"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import ModalFormShell from "@/components/ModalFormShell";
import ToastNotifikasi, {
  NotificationToastProps,
} from "@/components/ToastNotifikasi";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import { CompanyIcon, SearchIcon } from "@/components/icons/ContentIcons";
import type { Vendor } from "@/lib/services/vendors-service";
import {
  getVendorsAction,
  createVendorAction,
  updateVendorAction,
  deleteVendorAction,
} from "./actions";
import { fetchSessionUser } from "@/lib/client-session";
import { useCachedData } from "@/lib/use-cached-data";

import JudulDaftar from "@/components/JudulDaftar";
import BarisVendor from "./BarisVendor";

const pilihanStatus = ["Semua", "Aktif", "Nonaktif"] as const;
const ukuranKelompok = 100;

export default function VendorPage() {
  const router = useRouter();
  const {
    data: vendorData,
    isLoading: vendorLoading,
    error: galatVendor,
    mutate: mutateVendor,
  } = useCachedData<Vendor[]>("vendors", () => getVendorsAction());
  const vendors = useMemo(() => vendorData ?? [], [vendorData]);
  const [showModal, setShowModal] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [formData, setFormData] = useState({
    nama_perusahaan: "",
    email: "",
    telepon: "",
    alamat: "",
    kontak_person: "",
    ketentuan_bayar: "",
    aktif_status: 1,
    catatan: "",
    tipe_vendor: "SUPPLIER" as "SUPPLIER" | "SUBKONTRAKTOR" | "KEDUANYA",
  });
  const [tipe, setTipe] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<(typeof pilihanStatus)[number]>("Semua");
  const [menaik, setMenaik] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    show: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: "warning" | "danger" | "info";
    onConfirm: () => void;
  } | null>(null);

  const [batasBaris, setBatasBaris] = useState(ukuranKelompok);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  const hasilCari = useMemo(() => {
    const kata = searchQuery.trim().toLowerCase();
    return vendors.filter((vendor) => {
      if (tipe && (vendor.tipe_vendor ?? "SUPPLIER") !== tipe) return false;
      return !kata || [vendor.nama_perusahaan, vendor.email, vendor.telepon, vendor.kontak_person].some(
        (nilai) => nilai?.toLowerCase().includes(kata),
      );
    });
  }, [vendors, searchQuery, tipe]);

  const jumlahAktif = useMemo(
    () => hasilCari.filter((c) => c.aktif_status === 1).length,
    [hasilCari],
  );
  const jumlah = {
    Semua: hasilCari.length,
    Aktif: jumlahAktif,
    Nonaktif: hasilCari.length - jumlahAktif,
  };

  const daftar = useMemo(() => {
    const hasil = hasilCari.filter((c) =>
      filterStatus === "Semua" || (c.aktif_status === 1) === (filterStatus === "Aktif"),
    );
    const urutan = new Intl.Collator("id", { numeric: true, sensitivity: "base" });
    return hasil.sort((a, b) =>
      (menaik ? 1 : -1) * urutan.compare(a.nama_perusahaan, b.nama_perusahaan),
    );
  }, [hasilCari, filterStatus, menaik]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const user = await fetchSessionUser();
      if (cancelled) return;
      if (!user) {
        router.push("/auth/login");
        return;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (tableContainerRef.current) tableContainerRef.current.scrollTop = 0;
    setBatasBaris(ukuranKelompok);
  }, [searchQuery, filterStatus, tipe, menaik]);

  const showMsg = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 3000);
  };

  const loadVendor = async () => {
    try {
      await mutateVendor();
    } catch (error) {
      console.error("Gagal memuat vendor:", error);
      showMsg("error", "Gagal memuat data vendor");
    }
  };

  const handleAdd = () => {
    setEditingVendor(null);
    setFormData({
      nama_perusahaan: "",
      email: "",
      telepon: "",
      alamat: "",
      kontak_person: "",
      ketentuan_bayar: "",
      aktif_status: 1,
      catatan: "",
      tipe_vendor: "SUPPLIER",
    });
    setShowModal(true);
  };

  const handleEdit = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setFormData({
      nama_perusahaan: vendor.nama_perusahaan || "",
      email: vendor.email || "",
      telepon: vendor.telepon || "",
      alamat: vendor.alamat || "",
      kontak_person: vendor.kontak_person || "",
      ketentuan_bayar: vendor.ketentuan_bayar || "",
      aktif_status: vendor.aktif_status,
      catatan: vendor.catatan || "",
      tipe_vendor: vendor.tipe_vendor || "SUPPLIER",
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama_perusahaan.trim()) {
      showMsg("error", "Nama perusahaan wajib diisi");
      return;
    }

    try {
      setSaving(true);

      if (editingVendor) {
        await updateVendorAction(editingVendor.id, formData);
      } else {
        await createVendorAction(formData);
      }
      setShowModal(false);
      await loadVendor();
      showMsg("success", editingVendor ? "Vendor berhasil diperbarui" : "Vendor berhasil ditambahkan");
    } catch (error) {
      showMsg("error", error instanceof Error ? error.message : "Gagal menyimpan data");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (vendor: Vendor) => {
    setConfirmDialog({
      show: true,
      title: "Hapus Vendor",
      message: `Yakin ingin menghapus vendor "${vendor.nama_perusahaan}"?\n\nSurel: ${
        vendor.email
      }\nTelepon: ${vendor.telepon}\nStatus: ${
        vendor.aktif_status === 1 ? "Aktif" : "Nonaktif"
      }\n\nData akan dihapus permanen dari basis data.`,
      confirmText: "Ya, Hapus",
      cancelText: "Batal",
      type: "danger",
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await deleteVendorAction(vendor.id);
          await mutateVendor(
            (data) => data?.filter((c) => c.id !== vendor.id),
            { revalidate: false },
          );
          showMsg("success", "Vendor berhasil dihapus");
        } catch (error) {
          showMsg("error", error instanceof Error ? error.message : "Gagal menghapus vendor");
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <JudulDaftar
        ikon={CompanyIcon}
        judul="Data Vendor"
        keterangan="Kelola pemasok, subkontraktor, dan ketentuan pembayaran"
        aksi="Tambah Vendor"
        onClick={handleAdd}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div role="group" aria-label="Filter vendor" className="flex flex-wrap gap-2">
          {pilihanStatus.map((status) => {
            const dipilih = filterStatus === status;
            return (
              <button
                key={status}
                type="button"
                aria-pressed={dipilih}
                onClick={() => setFilterStatus(status)}
                className={`flex items-center gap-2 rounded-lg border px-2 py-2 text-sm font-medium sm:px-3 transition-colors ${
                  dipilih
                    ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                    : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {status !== "Semua" && (
                  <span aria-hidden className={`h-2 w-2 rounded-full ${status === "Aktif" ? "bg-emerald-400 dark:bg-emerald-400" : "bg-slate-400 dark:bg-slate-400"}`} />
                )}
                {status} <span className="font-semibold tabular-nums">{jumlah[status]}</span>
              </button>
            );
          })}
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <label className="relative min-w-48 flex-1">
            <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <input
              type="search"
              aria-label="Cari perusahaan, email, telepon, atau narahubung"
              placeholder="Cari vendor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)] sm:w-72"
            />
          </label>
          <select
            aria-label="Tipe vendor"
            value={tipe}
            onChange={(e) => setTipe(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)] max-sm:w-full"
          >
            <option value="">Semua Tipe</option>
            <option value="SUPPLIER">Pemasok</option>
            <option value="SUBKONTRAKTOR">Subkontraktor</option>
            <option value="KEDUANYA">Keduanya</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div
          ref={tableContainerRef}
          className="max-h-[70vh] overflow-auto"
          onScroll={(e) => {
            const { scrollHeight, clientHeight, scrollTop } = e.currentTarget;
            if (batasBaris < daftar.length && scrollHeight - scrollTop - clientHeight < 400) {
              setBatasBaris(batasBaris + ukuranKelompok);
            }
          }}
        >
          <table aria-label="Data Vendor" className="w-full table-fixed text-left max-lg:block">
            <thead className="sticky top-0 z-10 max-lg:block bg-[var(--navy)] text-sm font-semibold text-white dark:bg-[var(--navy)] dark:text-blue-50">
              <tr className="max-lg:block">
                <th scope="col" aria-sort={menaik ? "ascending" : "descending"} className="w-[31%] px-4 py-3 max-lg:block max-lg:w-full">
                  <button
                    type="button"
                    onClick={() => setMenaik((nilai) => !nilai)}
                    className="inline-flex items-center gap-1 hover:text-[var(--cyan)] dark:hover:text-[var(--cyan)]"
                  >
                    Nama Vendor <span aria-hidden>{menaik ? "↑" : "↓"}</span>
                  </button>
                </th>
                <th scope="col" className="max-lg:sr-only w-[18%] px-4 py-3">Telepon</th>
                <th scope="col" className="max-lg:sr-only w-[26%] px-4 py-3">Ketentuan Bayar</th>
                <th scope="col" className="max-lg:sr-only w-[12%] py-3 text-center">Status</th>
                <th scope="col" className="max-lg:sr-only w-[13%] py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="max-lg:block">
              {daftar.length === 0 ? (
                <tr className="max-lg:block">
                  <td colSpan={5} className="max-lg:block px-4 py-12 text-center text-slate-600 dark:text-slate-300">
                    {vendorLoading ? "Memuat vendor..." : galatVendor ? (
                      <>
                        Gagal memuat data vendor.{" "}
                        <button type="button" className="font-semibold underline" onClick={loadVendor}>Coba Lagi</button>
                      </>
                    ) : vendors.length ? "Tidak ada vendor yang sesuai" : "Belum ada vendor"}
                  </td>
                </tr>
              ) : (
                daftar.slice(0, batasBaris).map((vendor) => (
                  <BarisVendor
                    key={vendor.id}
                    vendor={vendor}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ModalFormShell
        open={showModal}
        onClose={() => setShowModal(false)}
        allowDismiss={!saving}
        maxWidthClass="max-w-2xl"
        header={
          <div className="bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] dark:from-[var(--navy)] dark:to-blue-800 px-6 py-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 bg-white/20 rounded-lg shrink-0">
                <CompanyIcon size={28} className="text-white" />
              </div>
              <h3 className="text-lg sm:text-2xl font-bold text-white dark:text-white">
                {editingVendor ? "Ubah Vendor" : "Tambah Vendor"}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              disabled={saving}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors shrink-0 disabled:opacity-50"
              aria-label="Tutup"
            >
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        }
        footer={
          <div className="bg-gray-50 dark:bg-slate-800 px-6 py-4 flex items-center justify-end gap-3 border-t border-gray-200 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              disabled={saving}
              className="px-6 py-2 bg-white dark:bg-slate-900 border-2 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-slate-300 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors font-semibold disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              form="vendors-modal-form"
              disabled={saving}
              className="px-6 py-2 bg-[var(--blue)] text-white rounded-lg hover:bg-blue-700 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        }
      >
        <form
          id="vendors-modal-form"
          onSubmit={handleSave}
          className="p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="vendor-nama_perusahaan" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Nama Perusahaan <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <input
                type="text"
                id="vendor-nama_perusahaan"
                value={formData.nama_perusahaan}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    nama_perusahaan: e.target.value,
                  })
                }
                placeholder="Contoh: PT. Pemasok Indonesia"
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-slate-100"
                required
              />
            </div>

            <div>
              <label htmlFor="vendor-kontak_person" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Narahubung
              </label>
              <input
                type="text"
                id="vendor-kontak_person"
                value={formData.kontak_person}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    kontak_person: e.target.value,
                  })
                }
                placeholder="Nama narahubung"
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="vendor-telepon" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Telepon
              </label>
              <input
                type="tel"
                id="vendor-telepon"
                value={formData.telepon}
                onChange={(e) =>
                  setFormData({ ...formData, telepon: e.target.value })
                }
                placeholder="08xx-xxxx-xxxx"
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="vendor-email" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Email
              </label>
              <input
                type="email"
                id="vendor-email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="vendor@example.com"
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="vendor-alamat" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Alamat
              </label>
              <textarea
                id="vendor-alamat"
                value={formData.alamat}
                onChange={(e) =>
                  setFormData({ ...formData, alamat: e.target.value })
                }
                placeholder="Alamat lengkap vendor"
                rows={3}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Tipe Vendor
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    {
                      value: "SUPPLIER",
                      label: "Pemasok",
                      hint: "Bahan / barang",
                    },
                    {
                      value: "SUBKONTRAKTOR",
                      label: "Subkontraktor",
                      hint: "Maklon cetak",
                    },
                    {
                      value: "KEDUANYA",
                      label: "Keduanya",
                      hint: "Bahan + maklon",
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    aria-pressed={formData.tipe_vendor === opt.value}
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, tipe_vendor: opt.value })
                    }
                    className={`px-3 py-2 rounded-lg border-2 text-base font-semibold transition-all ${
                      formData.tipe_vendor === opt.value
                        ? "bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] text-white border-[var(--blue)] dark:from-[var(--navy)] dark:to-blue-800 dark:text-white dark:border-[var(--cyan)] shadow-sm"
                        : "bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-300 border-gray-300 hover:border-[var(--blue)] dark:border-slate-600 dark:hover:border-[var(--cyan)]"
                    }`}
                  >
                    <div>{opt.label}</div>
                    <div
                      className={`text-xs ${
                        formData.tipe_vendor === opt.value
                          ? "text-white/90 dark:text-white/90"
                          : "text-gray-500 dark:text-slate-400"
                      }`}
                    >
                      {opt.hint}
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                Subkontraktor muncul di POS sebagai pilihan vendor maklon.
              </p>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="vendor-ketentuan_bayar" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Ketentuan Bayar
              </label>
              <input
                type="text"
                id="vendor-ketentuan_bayar"
                value={formData.ketentuan_bayar}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    ketentuan_bayar: e.target.value,
                  })
                }
                placeholder="Contoh: NET 30, COD, TOP 14 hari"
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-slate-100"
              />
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                Syarat pembayaran (contoh: NET 30 = bayar 30 hari setelah
                faktur)
              </p>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="vendor-catatan" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Catatan
              </label>
              <textarea
                id="vendor-catatan"
                value={formData.catatan}
                onChange={(e) =>
                  setFormData({ ...formData, catatan: e.target.value })
                }
                placeholder="Catatan tambahan (opsional)"
                rows={2}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="md:col-span-2">
              <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-slate-800 rounded-lg border-2 border-green-200 dark:border-slate-700">
                <input
                  type="checkbox"
                  id="aktif_status"
                  checked={formData.aktif_status === 1}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      aktif_status: e.target.checked ? 1 : 0,
                    })
                  }
                  className="w-5 h-5 text-green-600 dark:text-emerald-300 border-gray-300 dark:border-slate-600 rounded focus:ring-green-500"
                />
                <label
                  htmlFor="aktif_status"
                  className="flex-1 text-sm cursor-pointer"
                >
                  <span className="font-semibold text-green-900 dark:text-emerald-200 block">
                    Vendor Aktif
                  </span>
                  <span className="text-sm text-green-700 dark:text-emerald-300">
                    Vendor aktif dapat dipilih saat melakukan pembelian
                  </span>
                </label>
              </div>
            </div>
          </div>
        </form>
      </ModalFormShell>

      {confirmDialog?.show && (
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
