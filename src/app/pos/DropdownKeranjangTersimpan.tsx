"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ParkedCart } from "@/lib/services/keranjang-tersimpan-service";

interface DropdownKeranjangTersimpanProps {
  parkedCarts: ParkedCart[];
  onLoad: (id: string) => void;
  onJadikanPenawaran: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function DropdownKeranjangTersimpan({
  parkedCarts,
  onLoad,
  onJadikanPenawaran,
  onDelete,
}: DropdownKeranjangTersimpanProps) {
  const [open, setOpen] = useState(false);
  // Koordinat popup relatif viewport (fixed). Dihitung dari rect tombol supaya
  // popup lepas dari ancestor `overflow-hidden` (root cart) yang memotong
  // popup absolut saat cart pendek.
  // `openUp` = true → popup membuka ke atas (pakai `bottom`), false → ke bawah (pakai `top`).
  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    right: number;
    maxH: number;
    openUp: boolean;
  }>({ right: 0, maxH: 384, openUp: false });
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const count = parkedCarts.length;
  const showWarning = count > 30;

  const sorted = useMemo(
    () =>
      [...parkedCarts].sort((a, b) =>
        b.dibuat_pada.localeCompare(a.dibuat_pada),
      ),
    [parkedCarts],
  );

  useEffect(() => {
    if (!open || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const lebar = panelRef.current?.offsetWidth ?? 0;
    const right = Math.max(
      8,
      Math.min(window.innerWidth - rect.right, window.innerWidth - lebar - 8),
    );
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const POPUP_MAX = 384;

    // Buka ke atas jika ruang di bawah tidak cukup DAN ruang di atas lebih besar
    const openUp = spaceBelow < Math.min(POPUP_MAX, 200) && spaceAbove > spaceBelow;

    if (openUp) {
      const maxH = Math.max(200, Math.min(POPUP_MAX, spaceAbove));
      // `bottom` = jarak dari bawah viewport ke atas tombol
      const bottom = window.innerHeight - rect.top + 4;
      setCoords({ bottom, right, maxH, openUp: true });
    } else {
      const top = rect.bottom + 4;
      const maxH = Math.max(200, Math.min(POPUP_MAX, spaceBelow));
      setCoords({ top, right, maxH, openUp: false });
    }
  }, [open]);

  // Tutup saat scroll/resize agar popup tidak menempel di posisi usang.
  useEffect(() => {
    if (!open) return;
    const close = (e?: Event) => {
      if (e?.target === panelRef.current) return;
      setOpen(false);
    };
    const tutup = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      btnRef.current?.focus();
    };
    window.addEventListener("keydown", tutup);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("keydown", tutup);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const popup = (
    <div
      ref={panelRef}
      className="fixed z-[100] w-96 max-w-[calc(100vw-1rem)] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl p-2"
      style={{
        ...(coords.openUp ? { bottom: coords.bottom } : { top: coords.top }),
        right: coords.right,
        maxHeight: coords.maxH,
        overflowY: "auto",
      }}
    >
      {showWarning && (
        <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 px-2 py-1.5 rounded mb-2">
          Finalisasi atau jadikan penawaran dulu — sudah lebih dari 30 keranjang
          tersimpan.
        </p>
      )}
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 px-2 py-3 text-center">
          Belum ada keranjang tersimpan
        </p>
      ) : (
        sorted.map((p) => {
          const status = p.status;
          return (
            <div
              key={p.id}
              className="border border-slate-100 dark:border-slate-800 rounded-lg p-2 mb-2 last:mb-0"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {p.label}
                  </p>
                  <span
                    className={`inline-block mt-1 text-[11px] px-1.5 py-0.5 rounded font-bold uppercase ${
                      status === "KEDALUWARSA"
                        ? "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                        : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    {status}
                  </span>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onLoad(p.id);
                      setOpen(false);
                    }}
                    className="text-xs px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold cursor-pointer transition-colors"
                  >
                    Muat
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onJadikanPenawaran(p.id);
                      setOpen(false);
                    }}
                    className="text-xs px-2 py-1 rounded bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-semibold cursor-pointer transition-colors"
                  >
                    Jadikan Penawaran
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(p.id);
                      setOpen(false);
                    }}
                    className="text-xs px-2 py-1 rounded bg-rose-100 hover:bg-rose-200 dark:bg-rose-900/30 dark:hover:bg-rose-900/60 active:bg-rose-300 dark:active:bg-rose-900/80 text-rose-700 dark:text-rose-300 font-semibold cursor-pointer transition-colors"
                    aria-label="Hapus"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
        title="Keranjang tersimpan"
        aria-expanded={open}
      >
        <svg
          className="w-3.5 h-3.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
          />
        </svg>
        Tersimpan ({count})
      </button>

      {open &&
        createPortal(
          <>
            <button
              type="button"
              className="fixed inset-0 z-[90]"
              aria-label="Tutup daftar"
              onClick={() => setOpen(false)}
            />
            {popup}
          </>,
          document.body,
        )}
    </div>
  );
}
