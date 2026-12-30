"use client";

export default function DokumentasiError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm dark:border-rose-800 dark:bg-slate-900">
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
        Halaman Dokumentasi gagal dimuat
      </h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Terjadi kendala saat menampilkan panduan. Coba muat ulang halaman ini.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-xl bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
      >
        Coba Lagi
      </button>
    </div>
  );
}
