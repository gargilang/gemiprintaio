import { useId, useState } from "react";
import {
  PersonIcon,
  PlusIcon,
  TutupIcon,
} from "@/components/icons/ContentIcons";
import type { Customer } from "./pos-types";

interface Props {
  daftar: Customer[];
  pilihan: Customer | null;
  nama: string;
  onCari: (nama: string) => void;
  onPilih: (pelanggan: Customer | null) => void;
  onTambah: () => void;
}

export default function PelangganKasir({
  daftar,
  pilihan,
  nama,
  onCari,
  onPilih,
  onTambah,
}: Props) {
  const id = useId();
  const [terbuka, buka] = useState(false);
  const [aktif, sorot] = useState(-1);
  const hasil = terbuka
    ? daftar.filter((p) =>
        p.nama.toLowerCase().includes(nama.trim().toLowerCase()),
      )
    : [];
  function tutup() {
    buka(false);
    sorot(-1);
  }
  function pilih(p: Customer | null) {
    tutup();
    onPilih(p);
  }

  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-[var(--navy)] focus-within:ring-2 focus-within:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus-within:ring-cyan-400">
      <PersonIcon
        size={19}
        className="shrink-0 text-blue-700 dark:text-cyan-300"
      />
      {pilihan ? (
        <>
          <div className="min-w-0 flex-1 wrap-anywhere">
            <strong>{pilihan.nama}</strong>
            {pilihan.member_status === 1 && (
              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-900 dark:text-amber-100">
                Member
              </span>
            )}
            {pilihan.telepon && (
              <div className="text-xs text-slate-600 dark:text-slate-300">
                {pilihan.telepon}
              </div>
            )}
          </div>
          <button
            type="button"
            aria-label="Hapus pilihan pelanggan"
            onClick={() => pilih(null)}
            className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <TutupIcon />
          </button>
        </>
      ) : (
        <>
          <div className="relative min-w-0 flex-1">
            <input
              type="text"
              role="combobox"
              aria-label="Pelanggan"
              aria-expanded={hasil.length > 0}
              aria-controls={id}
              aria-autocomplete="list"
              autoComplete="off"
              aria-activedescendant={hasil[aktif] ? id + aktif : undefined}
              placeholder="Pelanggan Umum"
              value={nama}
              onFocus={() => buka(true)}
              onBlur={tutup}
              onChange={(e) => {
                onCari(e.target.value);
                buka(true);
                sorot(-1);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  tutup();
                  return;
                }
                if (e.key === "Enter" && hasil[aktif]) {
                  e.preventDefault();
                  pilih(hasil[aktif]);
                  return;
                }
                if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                e.preventDefault();
                buka(true);
                const indeks =
                  e.key === "ArrowDown"
                    ? Math.min(aktif + 1, hasil.length - 1)
                    : Math.max(-1, aktif - 1);
                sorot(indeks);
                document
                  .getElementById(id + indeks)
                  ?.scrollIntoView?.({ block: "nearest" });
              }}
              className="w-full bg-transparent py-2 text-base outline-none placeholder:text-slate-600 dark:placeholder:text-slate-300"
            />
            <ul
              id={id}
              role="listbox"
              aria-label="Daftar pelanggan"
              hidden={!hasil.length}
              className="absolute -left-8 -right-12 top-full z-40 mt-2 max-h-60 overflow-y-auto rounded-xl border border-blue-100 bg-white p-1 shadow-xl dark:border-slate-600 dark:bg-slate-900"
            >
              {hasil.map((p, i) => (
                <li
                  key={p.id}
                  id={id + i}
                  role="option"
                  aria-selected={i === aktif}
                  className="cursor-pointer rounded-lg p-2 wrap-anywhere hover:bg-blue-50 aria-selected:bg-blue-100 dark:hover:bg-slate-700 dark:aria-selected:bg-blue-900"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pilih(p)}
                >
                  <strong>{p.nama}</strong>
                  {p.member_status === 1 ? " · Member" : ""}
                  {p.telepon && (
                    <span className="block text-xs">{p.telepon}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            aria-label="Pelanggan Baru"
            title="Pelanggan Baru"
            onClick={onTambah}
            className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100 dark:bg-blue-950 dark:text-cyan-300 dark:hover:bg-blue-900"
          >
            <PlusIcon size={18} />
          </button>
        </>
      )}
    </div>
  );
}
