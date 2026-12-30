"use client";

import { useState } from "react";
import ModalFormShell from "@/components/ModalFormShell";
import { UsersIcon } from "@/components/icons/ContentIcons";
import {
  createUserAction,
  updateUserAction,
  changePasswordAction,
} from "./actions";

export type AppRole =
  | "admin"
  | "manager"
  | "staff"
  | "kasir"
  | "operator"
  | "user"
  | "demo";

export interface PenggunaForm {
  id: string;
  nama_pengguna: string;
  email?: string | null;
  nama_lengkap?: string;
  role: AppRole;
  aktif_status: number;
}

interface Props {
  /** null = mode tambah; objek = mode ubah. */
  pengguna: PenggunaForm | null;
  /** Apakah yang diubah adalah akun pengguna yang sedang masuk. */
  isSelf?: boolean;
  /** Apakah pengguna yang masuk memiliki peran admin (boleh ubah peran & status). */
  isAdmin?: boolean;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  showNotification: (type: "success" | "error", message: string) => void;
}

/**
 * Modal tambah/ubah pengguna dengan state formulir terisolasi.
 */
export default function FormPenggunaModal({
  pengguna,
  isSelf = false,
  isAdmin = true,
  onClose,
  onSuccess,
  showNotification,
}: Props) {
  const isEdit = !!pengguna;
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    nama_pengguna: pengguna?.nama_pengguna ?? "",
    email: pengguna?.email ?? "",
    nama_lengkap: pengguna?.nama_lengkap ?? "",
    password: "",
    role: (pengguna?.role ?? "user") as AppRole,
    aktif_status: pengguna?.aktif_status ?? 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      if (pengguna) {
        if (isAdmin) {
          await updateUserAction(pengguna.id, {
            email: form.email.trim() || null,
            nama_lengkap: form.nama_lengkap.trim(),
            role: isSelf ? pengguna.role : form.role,
            aktif_status: isSelf ? 1 : form.aktif_status,
          });
        } else {
          await updateUserAction(pengguna.id, {
            email: form.email.trim() || null,
            nama_lengkap: form.nama_lengkap.trim(),
          });
        }
        if (form.password) {
          await changePasswordAction(pengguna.id, "", form.password);
        }
        showNotification(
          "success",
          isAdmin ? "Pengguna berhasil diperbarui" : "Akun kamu berhasil diperbarui",
        );
      } else {
        await createUserAction({
          nama_pengguna: form.nama_pengguna,
          email: form.email || undefined,
          nama_lengkap: form.nama_lengkap,
          password: form.password,
          role: form.role,
          aktif_status: form.aktif_status,
        });
        showNotification("success", "Pengguna berhasil ditambahkan");
      }
      await onSuccess();
      onClose();
    } catch (err) {
      const pesan =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan pengguna";
      setErrorMsg(pesan);
      showNotification("error", pesan);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30 dark:disabled:bg-slate-800/60 dark:disabled:text-slate-400";

  return (
    <ModalFormShell
      open
      onClose={onClose}
      allowDismiss={!saving}
      maxWidthClass="max-w-md"
      header={
        <div className="flex items-center justify-between bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-6 py-4 text-white dark:from-[var(--navy)] dark:to-blue-800 shrink-0">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-lg bg-white/20 p-2 shrink-0">
              <UsersIcon size={24} className="text-white" />
            </div>
            <h3 className="truncate text-lg font-bold sm:text-xl">
              {isEdit
                ? isAdmin
                  ? "Ubah Pengguna"
                  : "Ubah Akun Saya"
                : "Tambah Pengguna Baru"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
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
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Batal
          </button>
          <button
            type="submit"
            form="users-manage-form"
            disabled={saving}
            className="rounded-lg bg-[var(--blue)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      }
    >
      <form
        id="users-manage-form"
        onSubmit={handleSubmit}
        className="space-y-4 p-6"
      >
        {errorMsg && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            {errorMsg}
          </div>
        )}

        <div>
          <label
            htmlFor="pengguna-username"
            className="mb-1.5 block text-sm font-semibold text-[var(--navy)] dark:text-slate-100"
          >
            Nama Pengguna <span className="text-rose-500">*</span>
          </label>
          <input
            id="pengguna-username"
            type="text"
            value={form.nama_pengguna}
            onChange={(e) =>
              setForm({ ...form, nama_pengguna: e.target.value })
            }
            required
            disabled={isEdit}
            className={inputClass}
            placeholder="nama_pengguna"
          />
        </div>

        <div>
          <label
            htmlFor="pengguna-nama-lengkap"
            className="mb-1.5 block text-sm font-semibold text-[var(--navy)] dark:text-slate-100"
          >
            Nama Lengkap <span className="text-rose-500">*</span>
          </label>
          <input
            id="pengguna-nama-lengkap"
            type="text"
            value={form.nama_lengkap}
            onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
            required
            className={inputClass}
            placeholder="Contoh: Aldo Rachman"
          />
        </div>

        <div>
          <label
            htmlFor="pengguna-email"
            className="mb-1.5 block text-sm font-semibold text-[var(--navy)] dark:text-slate-100"
          >
            Email{" "}
            {isAdmin ? (
              <span className="text-rose-500">*</span>
            ) : (
              <span className="font-normal text-slate-500 dark:text-slate-400">
                (opsional)
              </span>
            )}
          </label>
          <input
            id="pengguna-email"
            type="email"
            value={form.email ?? ""}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required={isAdmin}
            className={inputClass}
            placeholder="nama@gemiprint.com"
          />
        </div>

        <div>
          <label
            htmlFor="pengguna-sandi"
            className="mb-1.5 block text-sm font-semibold text-[var(--navy)] dark:text-slate-100"
          >
            Kata Sandi{" "}
            {isEdit ? (
              <span className="font-normal text-slate-500 dark:text-slate-400">
                (kosongkan jika tidak diubah)
              </span>
            ) : (
              <span className="text-rose-500">*</span>
            )}
          </label>
          <div className="relative">
            <input
              id="pengguna-sandi"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required={!isEdit}
              className={`${inputClass} pr-11`}
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-[var(--blue)] dark:text-slate-400 dark:hover:text-[var(--cyan)]"
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
            >
              {showPassword ? (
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

        {isAdmin && (
          <>
            <div>
              <label
                htmlFor="pengguna-role"
                className="mb-1.5 block text-sm font-semibold text-[var(--navy)] dark:text-slate-100"
              >
                Peran
              </label>
              <select
                id="pengguna-role"
                value={form.role}
                disabled={isSelf}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as AppRole })
                }
                className={inputClass}
              >
                <option value="user">Pengguna</option>
                <option value="operator">Operator</option>
                <option value="kasir">Kasir</option>
                <option value="staff">Staf</option>
                <option value="manager">Manajer</option>
                <option value="admin">Admin</option>
                <option value="demo">Demo (Hanya Lihat)</option>
              </select>
              {isSelf && (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Peran akun admin yang sedang masuk tidak dapat diturunkan.
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/70">
              <input
                type="checkbox"
                id="aktif_status"
                checked={isSelf ? true : form.aktif_status === 1}
                disabled={isSelf}
                onChange={(e) =>
                  setForm({ ...form, aktif_status: e.target.checked ? 1 : 0 })
                }
                className="h-4 w-4 rounded border-slate-300 text-[var(--blue)] focus:ring-[var(--blue)]"
              />
              <label
                htmlFor="aktif_status"
                className="text-sm font-medium text-[var(--navy)] dark:text-slate-100"
              >
                Pengguna Aktif
                {isSelf && (
                  <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                    Akun yang sedang masuk tidak dapat dinonaktifkan.
                  </span>
                )}
              </label>
            </div>
          </>
        )}
      </form>
    </ModalFormShell>
  );
}
