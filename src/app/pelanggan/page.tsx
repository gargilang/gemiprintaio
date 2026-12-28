"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import ModalFormShell from "@/components/ModalFormShell";
import ToastNotifikasi, {
  NotificationToastProps,
} from "@/components/ToastNotifikasi";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import { UsersIcon, SearchIcon } from "@/components/icons/ContentIcons";
import type { Pelanggan } from "@/lib/services/customers-service";
import {
  getPelangganAction,
  createPelangganAction,
  updatePelangganAction,
  deletePelangganAction,
} from "./actions";
import { fetchSessionUser } from "@/lib/client-session";
import { useCachedData } from "@/lib/use-cached-data";

import JudulDaftar from "@/components/JudulDaftar";
import BarisPelanggan from "./BarisPelanggan";

const pilihanStatus = ["Semua", "Member", "Reguler"] as const;
const ukuranKelompok = 100;

export default function PelangganPage() {
  const router = useRouter();
  const {
    data: pelangganData,
    isLoading: pelangganLoading,
    error: galatPelanggan,
    mutate: mutatePelanggan,
  } = useCachedData<Pelanggan[]>("pelanggan", () => getPelangganAction());
  const customers = useMemo(() => pelangganData ?? [], [pelangganData]);
  const [showModal, setShowModal] = useState(false);
  const [editingPelanggan, setEditingPelanggan] = useState<Pelanggan | null>(
    null,
  );
  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    telepon: "",
    alamat: "",
    nama_perusahaan: "",
    tipe_pelanggan: "RETAIL",
    npwp: "",
    member_status: 0,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMember, setFilterMember] = useState<(typeof pilihanStatus)[number]>("Semua");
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
    if (!kata) return customers;
    return customers.filter((c) =>
      [c.nama, c.email, c.telepon, c.nama_perusahaan, c.alamat].some(
        (nilai) => nilai?.toLowerCase().includes(kata),
      ),
    );
  }, [customers, searchQuery]);

  const jumlahMember = useMemo(
    () => hasilCari.filter((c) => c.member_status === 1).length,
    [hasilCari],
  );
  const jumlah = {
    Semua: hasilCari.length,
    Member: jumlahMember,
    Reguler: hasilCari.length - jumlahMember,
  };

  const daftar = useMemo(() => {
    const hasil = hasilCari.filter((c) =>
      filterMember === "Semua" || (c.member_status === 1) === (filterMember === "Member"),
    );
    const urutan = new Intl.Collator("id", { numeric: true, sensitivity: "base" });
    return hasil.sort((a, b) =>
      (menaik ? 1 : -1) * urutan.compare(a.nama || a.nama_perusahaan || "", b.nama || b.nama_perusahaan || ""),
    );
  }, [hasilCari, filterMember, menaik]);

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
  }, [searchQuery, filterMember, menaik]);

  const showMsg = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 3000);
  };

  const loadPelanggan = async () => {
    try {
      await mutatePelanggan();
    } catch (error) {
      console.error("Gagal memuat pelanggan:", error);
      showMsg("error", "Gagal memuat data pelanggan");
    }
  };

  const handleAdd = () => {
    setEditingPelanggan(null);
    setFormData({
      nama: "",
      email: "",
      telepon: "",
      alamat: "",
      nama_perusahaan: "",
      tipe_pelanggan: "RETAIL",
      npwp: "",
      member_status: 0,
    });
    setShowModal(true);
  };

  const handleEdit = (customer: Pelanggan) => {
    setEditingPelanggan(customer);
    setFormData({
      nama: customer.nama || "",
      email: customer.email || "",
      telepon: customer.telepon || "",
      alamat: customer.alamat || "",
      nama_perusahaan: customer.nama_perusahaan || "",
      tipe_pelanggan: customer.tipe_pelanggan || "RETAIL",
      npwp: customer.npwp || "",
      member_status: customer.member_status,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama.trim()) {
      showMsg("error", "Nama pelanggan wajib diisi");
      return;
    }

    try {
      setSaving(true);

      if (editingPelanggan) {
        await updatePelangganAction(editingPelanggan.id, formData);
      } else {
        await createPelangganAction(formData);
      }
      setShowModal(false);
      await loadPelanggan();
      showMsg("success", editingPelanggan ? "Pelanggan berhasil diperbarui" : "Pelanggan berhasil ditambahkan");
    } catch (error) {
      showMsg("error", error instanceof Error ? error.message : "Gagal menyimpan data");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (customer: Pelanggan) => {
    setConfirmDialog({
      show: true,
      title: "Hapus Pelanggan",
      message: `Yakin ingin menghapus pelanggan "${customer.nama}"?\n\nSurel: ${
        customer.email
      }\nTelepon: ${customer.telepon}\nStatus: ${
        customer.member_status === 1 ? "Member" : "Reguler"
      }\n\nData akan dihapus permanen dari basis data.`,
      confirmText: "Ya, Hapus",
      cancelText: "Batal",
      type: "danger",
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await deletePelangganAction(customer.id);
          await mutatePelanggan(
            (data) => data?.filter((c) => c.id !== customer.id),
            { revalidate: false },
          );
          showMsg("success", "Pelanggan berhasil dihapus");
        } catch (error) {
          showMsg("error", error instanceof Error ? error.message : "Gagal menghapus pelanggan");
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <JudulDaftar
        ikon={UsersIcon}
        judul="Data Pelanggan"
        keterangan="Kelola kontak dan keanggotaan pelanggan"
        aksi="Tambah Pelanggan"
        onClick={handleAdd}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div role="group" aria-label="Filter pelanggan" className="flex flex-wrap gap-2">
          {pilihanStatus.map((status) => {
            const dipilih = filterMember === status;
            return (
              <button
                key={status}
                type="button"
                aria-pressed={dipilih}
                onClick={() => setFilterMember(status)}
                className={`flex items-center gap-2 rounded-lg border px-2 py-2 text-sm font-medium sm:px-3 transition-colors ${
                  dipilih
                    ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                    : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {status !== "Semua" && (
                  <span aria-hidden className={`h-2 w-2 rounded-full ${status === "Member" ? "bg-amber-400 dark:bg-amber-400" : "bg-slate-400 dark:bg-slate-400"}`} />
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
              aria-label="Cari nama, surel, telepon, perusahaan atau alamat"
              placeholder="Cari pelanggan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)] sm:w-72"
            />
          </label>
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
          <table aria-label="Data Pelanggan" className="w-full table-fixed text-left max-lg:block">
            <thead className="sticky top-0 z-10 max-lg:block bg-[var(--navy)] text-sm font-semibold text-white dark:bg-[var(--navy)] dark:text-blue-50">
              <tr className="max-lg:block">
                <th scope="col" aria-sort={menaik ? "ascending" : "descending"} className="w-[31%] px-4 py-3 max-lg:block max-lg:w-full">
                  <button
                    type="button"
                    onClick={() => setMenaik((nilai) => !nilai)}
                    className="inline-flex items-center gap-1 hover:text-[var(--cyan)] dark:hover:text-[var(--cyan)]"
                  >
                    Nama Pelanggan <span aria-hidden>{menaik ? "↑" : "↓"}</span>
                  </button>
                </th>
                <th scope="col" className="max-lg:sr-only w-[18%] px-4 py-3">Telepon</th>
                <th scope="col" className="max-lg:sr-only w-[26%] px-4 py-3">Perusahaan</th>
                <th scope="col" className="max-lg:sr-only w-[12%] py-3 text-center">Status</th>
                <th scope="col" className="max-lg:sr-only w-[13%] py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="max-lg:block">
              {daftar.length === 0 ? (
                <tr className="max-lg:block">
                  <td colSpan={5} className="max-lg:block px-4 py-12 text-center text-slate-600 dark:text-slate-300">
                    {pelangganLoading ? "Memuat pelanggan..." : galatPelanggan ? (
                      <>
                        Gagal memuat data pelanggan.{" "}
                        <button type="button" className="font-semibold underline" onClick={loadPelanggan}>Coba Lagi</button>
                      </>
                    ) : customers.length ? "Tidak ada pelanggan yang sesuai" : "Belum ada pelanggan"}
                  </td>
                </tr>
              ) : (
                daftar.slice(0, batasBaris).map((pelanggan) => (
                  <BarisPelanggan
                    key={pelanggan.id}
                    pelanggan={pelanggan}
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
                <UsersIcon size={28} className="text-white" />
              </div>
              <h3 className="text-lg sm:text-2xl font-bold text-white dark:text-white">
                {editingPelanggan ? "Ubah Pelanggan" : "Tambah Pelanggan"}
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
              form="customers-modal-form"
              disabled={saving}
              className="px-6 py-2 bg-[var(--blue)] text-white rounded-lg hover:bg-blue-700 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        }
      >
        <form
          id="customers-modal-form"
          onSubmit={handleSave}
          className="p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="pelanggan-nama" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Nama Lengkap <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="pelanggan-nama"
                value={formData.nama}
                onChange={(e) =>
                  setFormData({ ...formData, nama: e.target.value })
                }
                placeholder="Contoh: John Doe"
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:focus:ring-[var(--cyan)] dark:bg-slate-800 dark:text-slate-100"
                required
              />
            </div>

            <div>
              <label htmlFor="pelanggan-email" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Surel
              </label>
              <input
                type="email"
                id="pelanggan-email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="email@example.com"
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:focus:ring-[var(--cyan)] dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="pelanggan-telepon" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Telepon
              </label>
              <input
                type="tel"
                id="pelanggan-telepon"
                value={formData.telepon}
                onChange={(e) =>
                  setFormData({ ...formData, telepon: e.target.value })
                }
                placeholder="08xx-xxxx-xxxx"
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:focus:ring-[var(--cyan)] dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="pelanggan-nama_perusahaan" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Perusahaan / Instansi
              </label>
              <input
                type="text"
                id="pelanggan-nama_perusahaan"
                value={formData.nama_perusahaan}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    nama_perusahaan: e.target.value,
                  })
                }
                placeholder="Nama perusahaan (opsional)"
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:focus:ring-[var(--cyan)] dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="pelanggan-alamat" className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                Alamat
              </label>
              <textarea
                id="pelanggan-alamat"
                value={formData.alamat}
                onChange={(e) =>
                  setFormData({ ...formData, alamat: e.target.value })
                }
                placeholder="Alamat lengkap"
                rows={3}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--blue)] dark:focus:ring-[var(--cyan)] dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="md:col-span-2">
              <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-slate-800 rounded-lg border-2 border-amber-200 dark:border-amber-800/50">
                <input
                  type="checkbox"
                  id="member_status"
                  checked={formData.member_status === 1}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      member_status: e.target.checked ? 1 : 0,
                    })
                  }
                  className="w-5 h-5 text-amber-600 dark:text-amber-300 border-gray-300 dark:border-slate-600 rounded focus:ring-amber-500"
                />
                <label
                  htmlFor="member_status"
                  className="flex-1 text-sm cursor-pointer"
                >
                  <span className="font-semibold text-amber-900 dark:text-amber-200 block">
                    Member - Harga Khusus
                  </span>
                  <span className="text-sm text-amber-700 dark:text-amber-300">
                    Pelanggan member mendapat diskon khusus untuk semua produk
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
