"use client";

import { useId, useMemo, useRef, useState } from "react";
import {
  cariKueriSebutan,
  daftarIdDisebut,
  saringAnggotaSebutan,
  sebutanAnggota,
  sisipkanSebutan,
  uraiTeksSebutan,
  warnaAkun,
  type AnggotaSebutan,
} from "@/lib/sebutan-senin";

/** Merender teks dengan sorotan warna unik per akun dan penekanan ekstra tebal untuk akun aktif. */
export function TeksSebutan({
  teks,
  anggota,
  uidAktif,
}: {
  teks: string;
  anggota: AnggotaSebutan[];
  uidAktif?: string;
}) {
  const bagian = useMemo(
    () => uraiTeksSebutan(teks, anggota),
    [teks, anggota],
  );
  return (
    <>
      {bagian.map((item, i) => {
        if (item.tipe === "teks") return <span key={i}>{item.teks}</span>;
        const saya = Boolean(uidAktif && item.uid === uidAktif);
        const tema = warnaAkun(item.uid, anggota);
        return (
          <span
            key={i}
            data-sebutan-akun={tema.kunci}
            data-sebutan-saya={saya ? "true" : undefined}
            className={
              "inline-flex items-center rounded-md align-baseline " +
              (saya
                ? "px-2 py-0.5 font-extrabold tracking-tight " +
                  tema.sebutanSaya
                : "px-1.5 py-0.5 font-semibold " + tema.sebutanLain)
            }
          >
            {item.teks}
          </span>
        );
      })}
    </>
  );
}

/**
 * Kolom textarea dengan saran sebutan `@Nama` (memakai nama lengkap anggota ruang).
 * Mendukung navigasi papan ketik (Panah Atas/Bawah, Enter/Tab, Escape) dan klik.
 */
export function KotakTeksSebutan({
  value,
  onChange,
  anggota,
  semuaAnggota,
  ariaLabel,
  placeholder,
  rows = 2,
  maxLength = 12000,
  className = "",
}: {
  value: string;
  onChange: (nilai: string) => void;
  anggota: AnggotaSebutan[];
  semuaAnggota?: AnggotaSebutan[];
  ariaLabel: string;
  placeholder: string;
  rows?: number;
  maxLength?: number;
  className?: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const idDaftar = useId();
  const [kursor, setKursor] = useState<number | null>(null);
  const [indeksAktif, setIndeksAktif] = useState(0);
  const [ditutupPada, setDitutupPada] = useState<number | null>(null);

  const kueri = useMemo(
    () => (kursor === null ? null : cariKueriSebutan(value, kursor, anggota)),
    [value, kursor, anggota],
  );
  // Kecualikan anggota yang sudah disebut di bagian teks selain kueri aktif saat ini.
  const sudahDisebut = useMemo(() => {
    if (!kueri) return new Set<string>();
    const teksLain = value.slice(0, kueri.mulai) + value.slice(kueri.akhir);
    return daftarIdDisebut(teksLain, anggota);
  }, [value, kueri, anggota]);
  const saran = useMemo(
    () =>
      kueri ? saringAnggotaSebutan(anggota, kueri.kata, sudahDisebut) : [],
    [kueri, anggota, sudahDisebut],
  );

  const terbuka = Boolean(
    kueri && saran.length > 0 && ditutupPada !== kueri.mulai,
  );
  const indeksAman = terbuka ? Math.min(indeksAktif, saran.length - 1) : 0;

  function pilihAnggota(u: AnggotaSebutan) {
    if (!kueri) return;
    const hasil = sisipkanSebutan(value, kueri, sebutanAnggota(u));
    onChange(hasil.teks);
    setKursor(hasil.kursor);
    // Kunci posisi @ yang baru diselesaikan agar daftar saran langsung tertutup dan tidak muncul lagi.
    setDitutupPada(kueri.mulai);
    setIndeksAktif(0);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(hasil.kursor, hasil.kursor);
    });
  }

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        aria-label={ariaLabel}
        placeholder={placeholder}
        className={className}
        rows={rows}
        maxLength={maxLength}
        value={value}
        role="combobox"
        aria-expanded={terbuka}
        aria-controls={terbuka ? idDaftar : undefined}
        aria-activedescendant={
          terbuka && saran[indeksAman]
            ? `${idDaftar}-${saran[indeksAman].id}`
            : undefined
        }
        aria-autocomplete="list"
        onChange={(e) => {
          const nilaiBaru = e.target.value;
          const posisiBaru = e.target.selectionStart ?? nilaiBaru.length;
          onChange(nilaiBaru);
          setKursor(posisiBaru);
          const kueriBaru = cariKueriSebutan(nilaiBaru, posisiBaru, anggota);
          if (!kueriBaru || kueriBaru.mulai !== ditutupPada) {
            setDitutupPada(null);
          }
          setIndeksAktif(0);
        }}
        onClick={(e) => {
          setKursor(e.currentTarget.selectionStart ?? value.length);
        }}
        onKeyUp={(e) => {
          if (
            ["ArrowDown", "ArrowUp", "Enter", "Tab", "Escape"].includes(e.key)
          ) {
            return;
          }
          setKursor(e.currentTarget.selectionStart ?? value.length);
        }}
        onKeyDown={(e) => {
          if (!terbuka) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setIndeksAktif((i) => (i + 1) % saran.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setIndeksAktif((i) => (i - 1 + saran.length) % saran.length);
          } else if (e.key === "Enter" || e.key === "Tab") {
            const terpilih = saran[indeksAman];
            if (terpilih) {
              e.preventDefault();
              pilihAnggota(terpilih);
            }
          } else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            if (kueri) setDitutupPada(kueri.mulai);
          }
        }}
      />

      {terbuka && (
        <ul
          id={idDaftar}
          role="listbox"
          aria-label="Pilih anggota untuk disebut"
          className="absolute left-0 right-0 z-30 mt-1 max-h-52 overflow-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          {saran.map((u, i) => {
            const aktif = i === indeksAman;
            const tema = warnaAkun(u.id, semuaAnggota ?? anggota);
            const handle = sebutanAnggota(u);
            const bedaNama =
              handle.toLowerCase() !== u.nama.trim().toLowerCase();
            return (
              <li
                key={u.id}
                id={`${idDaftar}-${u.id}`}
                role="option"
                aria-selected={aktif}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pilihAnggota(u);
                }}
                onMouseEnter={() => setIndeksAktif(i)}
                className={
                  "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm font-medium transition " +
                  (aktif
                    ? "bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white"
                    : "text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800")
                }
              >
                <span
                  className={
                    "grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold " +
                    (aktif ? "bg-white/20 text-white" : tema.avatar)
                  }
                >
                  {u.nama[0]?.toUpperCase() ?? "?"}
                </span>
                <span className="min-w-0 flex-1 truncate font-semibold">
                  @{handle}
                </span>
                {bedaNama && (
                  <span
                    className={
                      "truncate text-xs " +
                      (aktif
                        ? "text-indigo-100"
                        : "text-slate-500 dark:text-slate-400")
                    }
                  >
                    {u.nama}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
