"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import ModalFormShell from "@/components/ModalFormShell";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import FormPenggunaModal, { type AppRole } from "./FormPenggunaModal";
import MenuAksi from "@/components/MenuAksi";
import JudulDaftar from "@/components/JudulDaftar";
import ToastNotifikasi, {
  NotificationToastProps,
} from "@/components/ToastNotifikasi";
import {
  UsersIcon,
  KeyIcon,
  SearchIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
} from "@/components/icons/ContentIcons";
import { getUsersAction, updateUserAction, deleteUserAction } from "./actions";
import { fetchSessionUser, getCachedSessionUser } from "@/lib/client-session";
import { useCachedData } from "@/lib/use-cached-data";

interface User {
  id: string;
  nama_pengguna: string;
  email?: string | null;
  nama_lengkap?: string;
  role: AppRole;
  aktif_status: number;
  dibuat_pada?: string;
  created_at?: string;
  updated_at?: string;
}

interface Credential {
  id: string;
  pemilik_id: string;
  nama_layanan: string;
  nama_pengguna_akun: string;
  catatan: string;
  privat_status: boolean;
  dapat_melihat_password: boolean;
}

type SectionTab = "users" | "passwords";
type StatusFilter = "Semua" | "Aktif" | "Nonaktif";
type CredFilter = "Semua" | "Pribadi" | "Tim";

const ROLE_LABEL: Record<AppRole, string> = {
  admin: "Admin",
  manager: "Manajer",
  staff: "Staf",
  kasir: "Kasir",
  operator: "Operator",
  user: "Pengguna",
  demo: "Demo",
};

const ROLE_BADGE_CLASS: Record<AppRole, string> = {
  admin:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200",
  manager: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
  staff: "bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200",
  kasir:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  operator: "bg-cyan-100 text-cyan-900 dark:bg-cyan-900/50 dark:text-cyan-200",
  demo: "bg-orange-100 text-orange-900 dark:bg-orange-900/50 dark:text-orange-200",
  user: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
};

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => Array.from(part)[0])
      .join("")
      .toUpperCase() || "?"
  );
}

export default function UsersPage() {
  const router = useRouter();
  const initialUser =
    typeof window !== "undefined"
      ? (getCachedSessionUser() as User | null)
      : null;
  const [currentUser, setCurrentUser] = useState<User | null>(initialUser);

  const isAdmin = currentUser?.role === "admin";
  const isDemo = currentUser?.role === "demo";
  const canViewUsers = Boolean(currentUser);
  const canManageAllUsers = isAdmin;
  const showUserFilters = isAdmin || isDemo;

  const [activeTab, setActiveTab] = useState<SectionTab>("users");

  const {
    data: usersData,
    isLoading: usersLoading,
    error: usersError,
    mutate: mutateUsers,
  } = useCachedData<User[]>(canViewUsers ? "users" : null, async () => {
    const u = await getUsersAction();
    return (u as User[]) || [];
  });
  const users = useMemo(() => usersData ?? [], [usersData]);

  // Filter & pencarian pengguna
  const [userSearch, setUserSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Semua");
  const [sortAsc, setSortAsc] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Pengelola Kata Sandi state
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [credLoading, setCredLoading] = useState(false);
  const [credError, setCredError] = useState<string | null>(null);
  const [credSearch, setCredSearch] = useState("");
  const [credFilter, setCredFilter] = useState<CredFilter>("Semua");
  const [showCredModal, setShowCredModal] = useState(false);
  const [editingCred, setEditingCred] = useState<Credential | null>(null);
  const [credSaving, setCredSaving] = useState(false);
  const [credModalError, setCredModalError] = useState<string | null>(null);
  const [credForm, setCredForm] = useState({
    nama_layanan: "",
    nama_pengguna_akun: "",
    password: "",
    catatan: "",
    privat_status: true,
  });
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, string>
  >({});
  const [showingPasswordId, setShowingPasswordId] = useState<string | null>(
    null,
  );
  const [showCredPassword, setShowCredPassword] = useState(false);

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

  const showMsg = useCallback((type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 3000);
  }, []);

  const loadCredentials = useCallback(
    async (viewer?: User | null) => {
      const v = viewer ?? currentUser;
      if (!v) return;
      setCredLoading(true);
      setCredError(null);
      try {
        const res = await fetch("/api/passwords", {
          cache: "no-store",
          credentials: "include",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Gagal memuat kredensial");
        setCredentials(data.kredensial || []);
      } catch (err) {
        setCredError(
          err instanceof Error
            ? err.message
            : "Tidak dapat memuat daftar kredensial",
        );
      } finally {
        setCredLoading(false);
      }
    },
    [currentUser],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const user = await fetchSessionUser();
      if (cancelled) return;
      if (!user) {
        router.push("/auth/login");
        return;
      }
      const typedUser = user as User;
      setCurrentUser(typedUser);
      await mutateUsers();
      await loadCredentials(typedUser);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, mutateUsers]);

  // Daftar pengguna: pencarian terlebih dahulu, lalu hitung status, lalu filter status & urutkan.
  const searchedUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.nama_lengkap, u.nama_pengguna, u.email, ROLE_LABEL[u.role]].some(
        (val) => val?.toLowerCase().includes(q),
      ),
    );
  }, [users, userSearch]);

  const userCounts = useMemo(() => {
    const aktif = searchedUsers.filter((u) => u.aktif_status === 1).length;
    return {
      Semua: searchedUsers.length,
      Aktif: aktif,
      Nonaktif: searchedUsers.length - aktif,
    };
  }, [searchedUsers]);

  const filteredUsers = useMemo(() => {
    const base = searchedUsers.filter((u) => {
      if (statusFilter === "Aktif") return u.aktif_status === 1;
      if (statusFilter === "Nonaktif") return u.aktif_status !== 1;
      return true;
    });
    const collator = new Intl.Collator("id", {
      numeric: true,
      sensitivity: "base",
    });
    return [...base].sort((a, b) => {
      const nameA = a.nama_lengkap || a.nama_pengguna;
      const nameB = b.nama_lengkap || b.nama_pengguna;
      return (sortAsc ? 1 : -1) * collator.compare(nameA, nameB);
    });
  }, [searchedUsers, statusFilter, sortAsc]);

  // Daftar kredensial: pencarian lalu filter visibilitas.
  const searchedCreds = useMemo(() => {
    const q = credSearch.trim().toLowerCase();
    if (!q) return credentials;
    return credentials.filter((c) =>
      [c.nama_layanan, c.nama_pengguna_akun, c.catatan].some((val) =>
        val?.toLowerCase().includes(q),
      ),
    );
  }, [credentials, credSearch]);

  const credCounts = useMemo(() => {
    const pribadi = searchedCreds.filter((c) => c.privat_status).length;
    return {
      Semua: searchedCreds.length,
      Pribadi: pribadi,
      Tim: searchedCreds.length - pribadi,
    };
  }, [searchedCreds]);

  const filteredCreds = useMemo(() => {
    if (credFilter === "Pribadi")
      return searchedCreds.filter((c) => c.privat_status);
    if (credFilter === "Tim")
      return searchedCreds.filter((c) => !c.privat_status);
    return searchedCreds;
  }, [searchedCreds, credFilter]);

  const loadUsers = async () => {
    if (!canViewUsers) return;
    try {
      await mutateUsers();
      const updatedSession = await fetchSessionUser({ refresh: true });
      if (updatedSession) {
        setCurrentUser(updatedSession as User);
      }
    } catch {
      showMsg("error", "Tidak dapat memuat data pengguna");
    }
  };

  const handleOpenUserModal = (user?: User) => {
    if (isDemo) return;
    if (!user && !canManageAllUsers) return;
    if (user && !canManageAllUsers && user.id !== currentUser?.id) return;
    setEditingUser(user ?? null);
    setShowModal(true);
  };

  const handleCloseUserModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const handleOpenCredModal = (cred?: Credential) => {
    setEditingCred(cred ?? null);
    setShowCredPassword(false);
    setCredModalError(null);
    setCredForm(
      cred
        ? {
            nama_layanan: cred.nama_layanan,
            nama_pengguna_akun: cred.nama_pengguna_akun,
            password: "",
            catatan: cred.catatan || "",
            privat_status: cred.privat_status,
          }
        : {
            nama_layanan: "",
            nama_pengguna_akun: "",
            password: "",
            catatan: "",
            privat_status: true,
          },
    );
    setShowCredModal(true);
  };

  const handleCloseCredModal = () => {
    if (credSaving) return;
    setShowCredModal(false);
    setEditingCred(null);
    setShowCredPassword(false);
    setCredModalError(null);
  };

  const handleCredSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setCredSaving(true);
    setCredModalError(null);
    try {
      if (editingCred) {
        const res = await fetch(`/api/passwords/${editingCred.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(credForm),
        });
        const data = await res.json();
        if (!res.ok)
          throw new Error(data?.error || "Gagal memperbarui kredensial");

        if (credForm.password.trim() !== "") {
          setVisiblePasswords((prev) => {
            const updated = { ...prev };
            delete updated[editingCred.id];
            return updated;
          });
          if (showingPasswordId === editingCred.id) {
            setShowingPasswordId(null);
          }
        }
        showMsg("success", "Kredensial berhasil diperbarui");
      } else {
        const res = await fetch("/api/passwords", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(credForm),
        });
        const data = await res.json();
        if (!res.ok)
          throw new Error(data?.error || "Gagal menambahkan kredensial");
        showMsg("success", "Kredensial berhasil ditambahkan");
      }
      setShowCredModal(false);
      setEditingCred(null);
      await loadCredentials();
    } catch (err) {
      const pesan =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan kredensial";
      setCredModalError(pesan);
      showMsg("error", pesan);
    } finally {
      setCredSaving(false);
    }
  };

  const handleDeleteUser = (userToDelete: User) => {
    if (userToDelete.id === currentUser?.id) {
      showMsg("error", "Tidak dapat menghapus akun yang sedang masuk");
      return;
    }

    setConfirmDialog({
      show: true,
      title: "Hapus Pengguna",
      message: `Yakin ingin menghapus pengguna "${userToDelete.nama_lengkap || userToDelete.nama_pengguna}" (@${userToDelete.nama_pengguna})?\n\nEmail: ${userToDelete.email || "—"}\nPeran: ${ROLE_LABEL[userToDelete.role]}\n\nTindakan ini tidak dapat dibatalkan.`,
      confirmText: "Ya, Hapus",
      cancelText: "Batal",
      type: "danger",
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await deleteUserAction(userToDelete.id);
          showMsg("success", "Pengguna berhasil dihapus");
          await loadUsers();
        } catch (err) {
          showMsg(
            "error",
            err instanceof Error
              ? err.message
              : "Gagal menghapus pengguna",
          );
        }
      },
    });
  };

  const handleToggleActive = (userTarget: User) => {
    if (userTarget.id === currentUser?.id) {
      showMsg("error", "Tidak dapat menonaktifkan akun yang sedang masuk");
      return;
    }

    const nextStatus = userTarget.aktif_status ? 0 : 1;
    const actionLabel = nextStatus ? "Aktifkan" : "Nonaktifkan";

    setConfirmDialog({
      show: true,
      title: `${actionLabel} Pengguna`,
      message: `${actionLabel} akses masuk untuk "${userTarget.nama_lengkap || userTarget.nama_pengguna}" (@${userTarget.nama_pengguna})?`,
      confirmText: `Ya, ${actionLabel}`,
      cancelText: "Batal",
      type: nextStatus ? "info" : "warning",
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await updateUserAction(userTarget.id, { aktif_status: nextStatus });
          showMsg(
            "success",
            nextStatus
              ? "Pengguna berhasil diaktifkan"
              : "Pengguna berhasil dinonaktifkan",
          );
          await loadUsers();
        } catch (err) {
          showMsg(
            "error",
            err instanceof Error
              ? err.message
              : "Gagal mengubah status pengguna",
          );
        }
      },
    });
  };

  const showingUsersTab = canViewUsers && activeTab === "users";

  const credInputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30";

  return (
    <div className="space-y-6">
      {/* Header merek gemiprint */}
      {showingUsersTab && canManageAllUsers ? (
        <JudulDaftar
          ikon={UsersIcon}
          judul="Manajemen Pengguna"
          keterangan="Kelola akun pengguna, hak akses peran, dan brankas kredensial internal"
          aksi="Tambah Pengguna"
          onClick={() => handleOpenUserModal()}
        />
      ) : !showingUsersTab && !isDemo ? (
        <JudulDaftar
          ikon={KeyIcon}
          judul="Manajemen Pengguna"
          keterangan="Kelola brankas kata sandi dan kredensial layanan internal"
          aksi="Tambah Kredensial"
          onClick={() => handleOpenCredModal()}
        />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
              <UsersIcon
                size={32}
                className="shrink-0 text-[var(--cyan)] dark:text-[var(--cyan)]"
              />
              Manajemen Pengguna
            </h1>
            <p className="mt-1 text-sm text-blue-50 dark:text-blue-50">
              {isDemo
                ? "Mode demo hanya lihat: perubahan pengguna dan kredensial dinonaktifkan"
                : "Kelola profil akun kamu, ganti nama atau kata sandi, dan brankas kredensial"}
            </p>
          </div>
        </div>
      )}

      {/* Tab pemisah Kelola Pengguna / Pengelola Kata Sandi */}
      {canViewUsers && (
        <div
          role="tablist"
          aria-label="Bagian Manajemen Pengguna"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "users"}
            onClick={() => setActiveTab("users")}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === "users"
                ? "border-[var(--blue)] bg-[var(--blue)] text-white shadow-sm dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <UsersIcon size={18} />
            Kelola Pengguna
            <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs tabular-nums dark:bg-black/20">
              {users.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "passwords"}
            onClick={() => setActiveTab("passwords")}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === "passwords"
                ? "border-[var(--blue)] bg-[var(--blue)] text-white shadow-sm dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <KeyIcon size={18} />
            Pengelola Kata Sandi
            <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs tabular-nums dark:bg-black/20">
              {credentials.length}
            </span>
          </button>
        </div>
      )}

      {/* TAB 1: KELOLA PENGGUNA */}
      {showingUsersTab && (
        <>
          {showUserFilters && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div
                role="group"
                aria-label="Filter status pengguna"
                className="flex flex-wrap gap-2"
              >
                {(["Semua", "Aktif", "Nonaktif"] as const).map((status) => {
                  const dipilih = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={dipilih}
                      onClick={() => setStatusFilter(status)}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                        dipilih
                          ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                          : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {status !== "Semua" && (
                        <span
                          aria-hidden
                          className={`h-2 w-2 rounded-full ${
                            status === "Aktif" ? "bg-emerald-500" : "bg-amber-400"
                          }`}
                        />
                      )}
                      {status}{" "}
                      <span className="font-semibold tabular-nums">
                        {userCounts[status]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <label className="relative w-full sm:w-72">
                <SearchIcon
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
                />
                <input
                  type="search"
                  aria-label="Cari nama, username, email, atau peran pengguna"
                  placeholder="Cari nama atau email pengguna..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30"
                />
              </label>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <table
              aria-label="Daftar Pengguna"
              className="w-full table-fixed text-left max-lg:block"
            >
              <thead className="bg-[var(--navy)] text-sm font-semibold text-white max-lg:block">
                <tr className="max-lg:block">
                  <th
                    scope="col"
                    aria-sort={sortAsc ? "ascending" : "descending"}
                    className="w-[32%] px-4 py-3 max-lg:block max-lg:w-full"
                  >
                    <button
                      type="button"
                      onClick={() => setSortAsc((prev) => !prev)}
                      className="inline-flex items-center gap-1 hover:text-[var(--cyan)]"
                    >
                      Pengguna <span aria-hidden>{sortAsc ? "↑" : "↓"}</span>
                    </button>
                  </th>
                  <th scope="col" className="w-[28%] px-4 py-3 max-lg:sr-only">
                    Email
                  </th>
                  <th
                    scope="col"
                    className="w-[15%] px-4 py-3 text-center max-lg:sr-only"
                  >
                    Peran
                  </th>
                  <th
                    scope="col"
                    className="w-[14%] px-4 py-3 text-center max-lg:sr-only"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="w-[11%] px-4 py-3 text-center max-lg:sr-only"
                  >
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 max-lg:block">
                {filteredUsers.length === 0 ? (
                  <tr className="max-lg:block">
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-sm text-slate-600 dark:text-slate-300 max-lg:block"
                    >
                      {usersLoading ? (
                        "Memuat daftar pengguna..."
                      ) : usersError ? (
                        <>
                          Gagal memuat data pengguna.{" "}
                          <button
                            type="button"
                            onClick={loadUsers}
                            className="font-semibold underline"
                          >
                            Coba Lagi
                          </button>
                        </>
                      ) : users.length > 0 ? (
                        "Tidak ada pengguna yang sesuai"
                      ) : (
                        "Belum ada pengguna"
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const displayName =
                      user.nama_lengkap?.trim() || user.nama_pengguna;
                    const isSelf = user.id === currentUser?.id;
                    const isActive = user.aktif_status === 1;

                    return (
                      <tr
                        key={user.id}
                        className="bg-white text-[var(--navy)] transition-colors hover:bg-blue-50/70 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-blue-950/40 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-center max-lg:gap-3 max-lg:p-4 max-lg:[&>td]:p-0"
                      >
                        <td className="px-4 py-4 max-lg:col-span-2">
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[var(--blue)] to-blue-800 text-sm font-bold text-white dark:from-blue-600 dark:to-blue-900"
                            >
                              {getInitials(displayName)}
                            </span>
                            <div className="min-w-0 wrap-anywhere">
                              <div className="flex flex-wrap items-center gap-2 font-bold leading-tight">
                                <span>{displayName}</span>
                                {isSelf && (
                                  <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[11px] font-semibold text-[var(--blue)] dark:bg-cyan-950 dark:text-[var(--cyan)]">
                                    Akun Kamu
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                                @{user.nama_pengguna}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-600 wrap-anywhere dark:text-slate-300 max-lg:col-span-2">
                          <span className="mr-1.5 text-xs text-slate-500 dark:text-slate-400 lg:hidden">
                            Email:
                          </span>
                          {user.email || "—"}
                        </td>
                        <td className="px-4 py-4 lg:text-center">
                          <span
                            className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
                              ROLE_BADGE_CLASS[user.role] ??
                              ROLE_BADGE_CLASS.user
                            }`}
                          >
                            {ROLE_LABEL[user.role] ?? user.role}
                          </span>
                        </td>
                        <td className="px-4 py-4 lg:text-center">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                              isActive
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"
                                : "bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200"
                            }`}
                          >
                            <span
                              aria-hidden
                              className={`h-1.5 w-1.5 rounded-full ${
                                isActive ? "bg-emerald-500" : "bg-amber-500"
                              }`}
                            />
                            {isActive ? "Aktif" : "Nonaktif"}
                          </span>
                        </td>
                        <td className="px-4 py-4 max-lg:col-span-2 max-lg:flex max-lg:justify-end">
                          {!isDemo && (canManageAllUsers || isSelf) ? (
                            <div className="flex justify-center">
                              <MenuAksi
                                labelMenu={`Aksi untuk ${displayName}`}
                                aksi={[
                                  {
                                    label: canManageAllUsers
                                      ? "Ubah Pengguna"
                                      : "Ubah Akun",
                                    judul: canManageAllUsers
                                      ? "Ubah data dan kata sandi pengguna"
                                      : "Ubah nama atau kata sandi akun kamu",
                                    onClick: () => handleOpenUserModal(user),
                                    ikon: (
                                      <PencilIcon
                                        size={18}
                                        className="text-[var(--blue)] dark:text-[var(--cyan)]"
                                      />
                                    ),
                                  },
                                  {
                                    label: isActive
                                      ? "Nonaktifkan Akun"
                                      : "Aktifkan Akun",
                                    judul: isActive
                                      ? "Nonaktifkan akses pengguna"
                                      : "Aktifkan akses pengguna",
                                    tampil: canManageAllUsers && !isSelf,
                                    onClick: () => handleToggleActive(user),
                                    ikon: (
                                      <CheckIcon
                                        size={18}
                                        className={
                                          isActive
                                            ? "text-amber-600 dark:text-amber-300"
                                            : "text-emerald-600 dark:text-emerald-300"
                                        }
                                      />
                                    ),
                                  },
                                  {
                                    label: "Hapus Pengguna",
                                    judul: "Hapus pengguna secara permanen",
                                    varian: "bahaya",
                                    tampil: canManageAllUsers && !isSelf,
                                    onClick: () => handleDeleteUser(user),
                                    ikon: (
                                      <TrashIcon
                                        size={18}
                                        className="text-rose-600 dark:text-rose-300"
                                      />
                                    ),
                                  },
                                ]}
                              />
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              Hanya lihat
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* TAB 2: PENGELOLA KATA SANDI */}
      {!showingUsersTab && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div
              role="group"
              aria-label="Filter visibilitas kredensial"
              className="flex flex-wrap gap-2"
            >
              {(["Semua", "Pribadi", "Tim"] as const).map((vis) => {
                const dipilih = credFilter === vis;
                return (
                  <button
                    key={vis}
                    type="button"
                    aria-pressed={dipilih}
                    onClick={() => setCredFilter(vis)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      dipilih
                        ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                        : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {vis}{" "}
                    <span className="font-semibold tabular-nums">
                      {credCounts[vis]}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="relative w-full sm:w-72">
              <SearchIcon
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
              />
              <input
                type="search"
                aria-label="Cari layanan, akun, atau catatan kredensial"
                placeholder="Cari layanan atau akun..."
                value={credSearch}
                onChange={(e) => setCredSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30"
              />
            </label>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <table
              aria-label="Daftar Kredensial"
              className="w-full table-fixed text-left max-lg:block"
            >
              <thead className="bg-[var(--navy)] text-sm font-semibold text-white max-lg:hidden">
                <tr>
                  <th scope="col" className="w-[26%] px-4 py-3">
                    Layanan
                  </th>
                  <th scope="col" className="w-[25%] px-4 py-3">
                    Akun
                  </th>
                  <th scope="col" className="w-[24%] px-4 py-3">
                    Kata Sandi
                  </th>
                  <th scope="col" className="w-[14%] px-4 py-3 text-center">
                    Visibilitas
                  </th>
                  <th scope="col" className="w-[11%] px-4 py-3 text-center">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 max-lg:block">
                {filteredCreds.length === 0 ? (
                  <tr className="max-lg:block">
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-sm text-slate-600 dark:text-slate-300 max-lg:block"
                    >
                      {credLoading ? (
                        "Memuat kredensial..."
                      ) : credError ? (
                        <>
                          {credError}.{" "}
                          <button
                            type="button"
                            onClick={() => void loadCredentials()}
                            className="font-semibold underline"
                          >
                            Coba Lagi
                          </button>
                        </>
                      ) : credentials.length > 0 ? (
                        "Tidak ada kredensial yang sesuai"
                      ) : (
                        "Belum ada kredensial tersimpan"
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredCreds.map((c) => (
                    <tr
                      key={c.id}
                      className="bg-white text-[var(--navy)] transition-colors hover:bg-blue-50/70 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-blue-950/40 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:items-center max-lg:gap-2 max-lg:p-4 max-lg:[&>td]:p-0"
                    >
                      <td className="px-4 py-4 wrap-anywhere max-lg:col-span-2">
                        <div className="font-bold">{c.nama_layanan}</div>
                        {c.catatan && (
                          <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                            {c.catatan}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600 wrap-anywhere dark:text-slate-300 max-lg:col-span-2">
                        <span className="mr-1.5 text-xs text-slate-500 dark:text-slate-400 lg:hidden">
                          Akun:
                        </span>
                        {c.nama_pengguna_akun}
                      </td>
                      <td className="px-4 py-4 max-lg:col-span-2">
                        {c.dapat_melihat_password ? (
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm">
                              {showingPasswordId === c.id &&
                              visiblePasswords[c.id]
                                ? visiblePasswords[c.id]
                                : "••••••••"}
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                if (showingPasswordId === c.id) {
                                  setShowingPasswordId(null);
                                  return;
                                }
                                try {
                                  const res = await fetch(
                                    `/api/passwords/${c.id}`,
                                    { credentials: "include" },
                                  );
                                  const data = await res.json();
                                  if (!res.ok)
                                    throw new Error(
                                      data?.error ||
                                        "Gagal mengambil kata sandi",
                                    );
                                  setVisiblePasswords((prev) => ({
                                    ...prev,
                                    [c.id]: data.password,
                                  }));
                                  setShowingPasswordId(c.id);
                                } catch {
                                  showMsg(
                                    "error",
                                    "Tidak dapat menampilkan kata sandi",
                                  );
                                }
                              }}
                              aria-label={
                                showingPasswordId === c.id
                                  ? `Sembunyikan kata sandi ${c.nama_layanan}`
                                  : `Tampilkan kata sandi ${c.nama_layanan}`
                              }
                              className="rounded p-1.5 text-[var(--blue)] hover:bg-blue-100 dark:text-[var(--cyan)] dark:hover:bg-blue-900"
                            >
                              {showingPasswordId === c.id ? (
                                <svg
                                  className="h-4 w-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                                  />
                                </svg>
                              ) : (
                                <svg
                                  className="h-4 w-4"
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
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs italic text-slate-500 dark:text-slate-400">
                            Tidak ada akses
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 lg:text-center">
                        <span
                          className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
                            c.privat_status
                              ? "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200"
                              : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"
                          }`}
                        >
                          {c.privat_status ? "Pribadi" : "Tim"}
                        </span>
                      </td>
                      <td className="px-4 py-4 max-lg:flex max-lg:justify-end">
                        <div className="flex justify-center">
                          <MenuAksi
                            labelMenu={`Aksi untuk ${c.nama_layanan}`}
                            aksi={[
                              {
                                label: "Salin Kata Sandi",
                                judul: "Salin kata sandi ke papan klip",
                                tampil: !!c.dapat_melihat_password,
                                onClick: async () => {
                                  try {
                                    let password = visiblePasswords[c.id];
                                    if (!password) {
                                      const res = await fetch(
                                        `/api/passwords/${c.id}`,
                                        { credentials: "include" },
                                      );
                                      const data = await res.json();
                                      if (!res.ok)
                                        throw new Error(
                                          data?.error ||
                                            "Gagal mengambil kata sandi",
                                        );
                                      password = data.password;
                                      setVisiblePasswords((prev) => ({
                                        ...prev,
                                        [c.id]: password,
                                      }));
                                    }
                                    await navigator.clipboard.writeText(
                                      password,
                                    );
                                    showMsg(
                                      "success",
                                      "Kata sandi disalin ke papan klip",
                                    );
                                  } catch {
                                    showMsg(
                                      "error",
                                      "Tidak dapat menyalin kata sandi",
                                    );
                                  }
                                },
                                ikon: (
                                  <svg
                                    className="h-4 w-4 text-emerald-700 dark:text-emerald-300"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                                    />
                                  </svg>
                                ),
                              },
                              {
                                label: "Ubah Kredensial",
                                judul: "Ubah data kredensial",
                                tampil: !isDemo,
                                onClick: () => handleOpenCredModal(c),
                                ikon: (
                                  <PencilIcon
                                    size={18}
                                    className="text-[var(--blue)] dark:text-[var(--cyan)]"
                                  />
                                ),
                              },
                              {
                                label: "Hapus Kredensial",
                                judul: "Hapus kredensial secara permanen",
                                varian: "bahaya",
                                tampil: !isDemo,
                                onClick: () => {
                                  setConfirmDialog({
                                    show: true,
                                    title: "Hapus Kredensial",
                                    message: `Yakin ingin menghapus kredensial "${c.nama_layanan}" (${c.nama_pengguna_akun})?\n\nTindakan ini tidak dapat dibatalkan.`,
                                    confirmText: "Ya, Hapus",
                                    cancelText: "Batal",
                                    type: "danger",
                                    onConfirm: async () => {
                                      setConfirmDialog(null);
                                      try {
                                        const res = await fetch(
                                          `/api/passwords/${c.id}`,
                                          {
                                            method: "DELETE",
                                            credentials: "include",
                                          },
                                        );
                                        const data = await res.json();
                                        if (!res.ok)
                                          throw new Error(
                                            data?.error || "Gagal menghapus",
                                          );
                                        showMsg(
                                          "success",
                                          "Kredensial berhasil dihapus",
                                        );
                                        await loadCredentials();
                                      } catch {
                                        showMsg(
                                          "error",
                                          "Tidak dapat menghapus kredensial",
                                        );
                                      }
                                    },
                                  });
                                },
                                ikon: (
                                  <TrashIcon
                                    size={18}
                                    className="text-rose-600 dark:text-rose-300"
                                  />
                                ),
                              },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Modal Tambah / Ubah Pengguna */}
      {showModal && (
        <FormPenggunaModal
          pengguna={editingUser}
          isSelf={editingUser?.id === currentUser?.id}
          isAdmin={isAdmin}
          onClose={handleCloseUserModal}
          onSuccess={loadUsers}
          showNotification={showMsg}
        />
      )}

      {/* Modal Tambah / Ubah Kredensial */}
      <ModalFormShell
        open={showCredModal}
        onClose={handleCloseCredModal}
        allowDismiss={!credSaving}
        maxWidthClass="max-w-md"
        header={
          <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-6 py-4 text-white dark:from-[var(--navy)] dark:to-blue-800 shrink-0">
            <div className="flex min-w-0 items-center gap-3">
              <div className="rounded-lg bg-white/20 p-2 shrink-0">
                <KeyIcon size={22} className="text-white" />
              </div>
              <h3 className="truncate text-lg font-bold sm:text-xl">
                {editingCred ? "Ubah Kredensial" : "Tambah Kredensial"}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleCloseCredModal}
              disabled={credSaving}
              className="rounded-lg p-2 transition-colors hover:bg-white/20 disabled:opacity-50 shrink-0"
              aria-label="Tutup"
            >
              <svg
                className="h-5 w-5 text-white"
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
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-700 dark:bg-slate-800 shrink-0">
            <button
              type="button"
              onClick={handleCloseCredModal}
              disabled={credSaving}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              form="cred-manager-form"
              disabled={credSaving}
              className="rounded-lg bg-[var(--blue)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
            >
              {credSaving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        }
      >
        <form
          id="cred-manager-form"
          onSubmit={handleCredSubmit}
          className="space-y-4 p-6"
        >
          {credModalError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
            >
              {credModalError}
            </div>
          )}

          <div>
            <label
              htmlFor="cred-layanan"
              className="mb-1.5 block text-sm font-semibold text-[var(--navy)] dark:text-slate-100"
            >
              Nama Layanan <span className="text-rose-500">*</span>
            </label>
            <input
              id="cred-layanan"
              type="text"
              value={credForm.nama_layanan}
              onChange={(e) =>
                setCredForm({ ...credForm, nama_layanan: e.target.value })
              }
              required
              className={credInputClass}
              placeholder="Contoh: Google Workspace, BCA, GitHub"
            />
          </div>
          <div>
            <label
              htmlFor="cred-akun"
              className="mb-1.5 block text-sm font-semibold text-[var(--navy)] dark:text-slate-100"
            >
              Akun (Email / Nama Pengguna){" "}
              <span className="text-rose-500">*</span>
            </label>
            <input
              id="cred-akun"
              type="text"
              value={credForm.nama_pengguna_akun}
              onChange={(e) =>
                setCredForm({
                  ...credForm,
                  nama_pengguna_akun: e.target.value,
                })
              }
              required
              className={credInputClass}
              placeholder="akun@gemiprint.com"
            />
          </div>
          <div>
            <label
              htmlFor="cred-sandi"
              className="mb-1.5 block text-sm font-semibold text-[var(--navy)] dark:text-slate-100"
            >
              Kata Sandi{" "}
              {editingCred ? (
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  (kosongkan jika tidak diubah)
                </span>
              ) : (
                <span className="text-rose-500">*</span>
              )}
            </label>
            <div className="relative">
              <input
                id="cred-sandi"
                type={showCredPassword ? "text" : "password"}
                value={credForm.password}
                onChange={(e) =>
                  setCredForm({ ...credForm, password: e.target.value })
                }
                required={!editingCred}
                className={`${credInputClass} pr-11`}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowCredPassword(!showCredPassword)}
                aria-label={
                  showCredPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[var(--blue)] dark:text-slate-400 dark:hover:text-[var(--cyan)]"
              >
                {showCredPassword ? (
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                    />
                  </svg>
                ) : (
                  <svg
                    className="h-5 w-5"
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
                )}
              </button>
            </div>
          </div>
          <div>
            <label
              htmlFor="cred-catatan"
              className="mb-1.5 block text-sm font-semibold text-[var(--navy)] dark:text-slate-100"
            >
              Catatan
            </label>
            <textarea
              id="cred-catatan"
              rows={2}
              value={credForm.catatan}
              onChange={(e) =>
                setCredForm({ ...credForm, catatan: e.target.value })
              }
              className={credInputClass}
              placeholder="Keterangan tambahan (opsional)"
            />
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/70">
            <input
              type="checkbox"
              id="cred_private"
              checked={credForm.privat_status}
              onChange={(e) =>
                setCredForm({
                  ...credForm,
                  privat_status: e.target.checked,
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-[var(--blue)] focus:ring-[var(--blue)]"
            />
            <label
              htmlFor="cred_private"
              className="text-sm font-medium text-[var(--navy)] dark:text-slate-100"
            >
              Pribadi (sembunyikan dari pengguna lain)
            </label>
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
