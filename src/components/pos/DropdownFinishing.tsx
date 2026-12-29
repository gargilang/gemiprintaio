"use client";

import { useState } from "react";
import type { FinishingItem } from "@/app/pos/pos-types";

interface DropdownFinishingProps {
  options: string[];
  selected: FinishingItem[];
  onChange: (finishing: FinishingItem[]) => void;
}

/** Pilihan berada di dalam formulir agar tetap terjangkau saat dialog digulir. */
export default function DropdownFinishing({
  options,
  selected,
  onChange,
}: DropdownFinishingProps) {
  const [terbuka, buka] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => buka(!terbuka)}
        aria-expanded={terbuka}
        className="rounded-lg border-2 border-slate-200 px-1 py-2 text-sm font-semibold text-slate-700 hover:border-blue-400 aria-expanded:bg-blue-50 dark:border-slate-700 dark:text-slate-200 dark:hover:border-blue-400 dark:aria-expanded:bg-blue-950"
      >
        {selected.length
          ? "Finishing (" + selected.length + ")"
          : "+ Finishing"}
      </button>
      {terbuka && (
        <div
          role="group"
          aria-label="Pilihan finishing"
          className="col-span-2 row-start-2 flex flex-wrap gap-2 py-1"
        >
          {!options.length && (
            <span className="text-sm text-slate-600 dark:text-slate-300">
              Belum ada opsi finishing
            </span>
          )}
          {options.map((nama) => {
            const aktif = selected.some((f) => f.jenis_finishing === nama);
            return (
              <button
                key={nama}
                type="button"
                aria-pressed={aktif}
                onClick={() =>
                  onChange(
                    aktif
                      ? selected.filter((f) => f.jenis_finishing !== nama)
                      : [...selected, { jenis_finishing: nama }],
                  )
                }
                className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm font-medium text-slate-800 aria-pressed:bg-blue-700 aria-pressed:text-white dark:border-slate-600 dark:text-slate-100 dark:aria-pressed:bg-cyan-300 dark:aria-pressed:text-slate-950"
              >
                {nama}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
