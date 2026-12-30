"use client";
export default function Galat({ reset }: { reset: () => void }) {
  return (
    <div className="space-y-3">
      <p role="alert">Gagal menampilkan papan Senin.com.</p>
      <button
        onClick={reset}
        className="rounded-xl bg-indigo-600 px-4 py-2 text-white dark:bg-indigo-500 dark:text-white"
      >
        Coba Lagi
      </button>
    </div>
  );
}
