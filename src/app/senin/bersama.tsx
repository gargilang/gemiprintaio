import { type CSSProperties, type ReactNode, useState } from "react";
import { TutupIcon } from "@/components/icons/ContentIcons";
import ModalFormShell from "@/components/ModalFormShell";
import type { Aksi, Papan, Ruang } from "@/lib/senin";

export const tombol =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-base font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800";
export const utama =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-1.5 text-base font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:text-white dark:hover:bg-indigo-600";
export const kolom =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-900 focus:outline-2 focus:outline-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:outline-indigo-400";
export const redup = "text-sm text-slate-600 dark:text-slate-300";
export const warna: Record<string, string> = {
  putih: "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900",
  kuning:
    "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950",
  biru: "border-sky-200 bg-sky-50 dark:border-sky-800 dark:bg-sky-950",
  hijau:
    "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950",
  merah: "border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950",
  ungu: "border-violet-200 bg-violet-50 dark:border-violet-800 dark:bg-violet-950",
};

const hexBawaan: Record<string, string> = {
  putih: "#ffffff",
  kuning: "#f59e0b",
  biru: "#0ea5e9",
  hijau: "#10b981",
  merah: "#f43f5e",
  ungu: "#8b5cf6",
};

export function adalahHexWarna(kode: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(kode);
}

/** Mengubah nama preset atau kode hex menjadi kelas dan style kartu yang aman untuk mode gelap/terang. */
export function gayaWarnaKartu(kode: string): {
  className: string;
  style?: CSSProperties;
} {
  if (adalahHexWarna(kode)) {
    return {
      className: "senin-kartu-kustom",
      style: { "--warna-kartu": kode } as CSSProperties,
    };
  }
  return { className: warna[kode] ?? warna.putih };
}

/** Mengambil nilai hex untuk pratinjau color picker dari preset atau kode hex. */
export function nilaiHexWarna(kode: string): string {
  if (adalahHexWarna(kode)) return kode;
  return hexBawaan[kode] ?? "#0ea5e9";
}

export function waktu(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
export function nama(p: Papan, id: string) {
  return p.pengguna.find((u) => u.id === id)?.nama || "Pengguna";
}
export function judulRuang(r: Ruang) {
  return r.nama + (r.privat ? " · Privat" : "");
}
export async function minta<T>(alamat: string, opsi?: RequestInit): Promise<T> {
  const res = await fetch(alamat, { cache: "no-store", ...opsi }).catch(() => {
    throw new Error("Periksa koneksi dan coba lagi.");
  });
  const hasil = await res.json().catch(() => null);
  if (res.status === 401 || res.status === 403)
    throw Object.assign(
      new Error("Akses ditolak. Periksa akun dan izin ruang."),
      { status: res.status },
    );
  if (!res.ok || !hasil)
    throw new Error(
      hasil?.error || "Layanan tidak tersedia. Silakan coba lagi.",
    );
  return hasil;
}
export type Kirim = (aksi: Aksi) => Promise<void>;
export function useSimpan(kirim: Kirim) {
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");
  async function simpan(
    aksi: Aksi | (() => Promise<Aksi>),
    sukses?: () => void,
  ) {
    if (sibuk) return;
    setSibuk(true);
    setGalat("");
    try {
      await kirim(typeof aksi === "function" ? await aksi() : aksi);
      sukses?.();
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Gagal menyimpan. Coba lagi.");
    } finally {
      setSibuk(false);
    }
  }
  return { sibuk, galat, simpan };
}
export type Dialog = { papan: Papan; tutup: () => void; kirim: Kirim };
export function Jendela({
  judul,
  tutup,
  sibuk,
  galat,
  aksi,
  children,
}: {
  judul: string;
  tutup: () => void;
  sibuk: boolean;
  galat: string;
  aksi: ReactNode;
  children: ReactNode;
}) {
  return (
    <ModalFormShell
      open
      maxWidthClass="max-w-3xl"
      allowDismiss={!sibuk}
      onClose={tutup}
      header={
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6 dark:border-slate-700">
          <h2 className="truncate text-xl font-bold">{judul}</h2>
          <button
            disabled={sibuk}
            onClick={tutup}
            className="p-2"
            aria-label="Tutup"
          >
            <TutupIcon size={20} />
          </button>
        </header>
      }
      footer={
        <footer className="border-t border-slate-200 p-3 dark:border-slate-700">
          {galat && (
            <p
              className="mb-2 px-2 text-base text-rose-700 dark:text-rose-300"
              role="alert"
            >
              {galat}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-end gap-2">
            {aksi}
          </div>
        </footer>
      }
    >
      <fieldset
        disabled={sibuk}
        className="min-w-0 space-y-4 p-4 text-base sm:p-5 [&_input[type=checkbox]]:size-4 [&_input[type=checkbox]]:shrink-0 [&_input[type=radio]]:size-4 [&_input[type=radio]]:shrink-0 [overflow-wrap:anywhere]"
      >
        {children}
      </fieldset>
    </ModalFormShell>
  );
}
export function PilihAnggota({
  daftar,
  pilihan,
  ubah,
}: {
  daftar: Papan["pengguna"];
  pilihan: string[];
  ubah: (nilai: string[]) => void;
}) {
  return (
    <div className="mt-2 flex max-h-36 flex-wrap gap-2 overflow-auto">
      {daftar.map((u) => (
        <label key={u.id} className={tombol}>
          <input
            type="checkbox"
            checked={pilihan.includes(u.id)}
            onChange={(e) =>
              ubah(
                e.target.checked
                  ? [...pilihan, u.id]
                  : pilihan.filter((id) => id !== u.id),
              )
            }
          />
          {u.nama}
        </label>
      ))}
    </div>
  );
}
