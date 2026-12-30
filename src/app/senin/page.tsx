"use client";

import Link from "next/link";
import { useState } from "react";
import { SWRConfig } from "swr";
import {
  ClipboardIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/icons/ContentIcons";
import { SettingsIcon } from "@/components/icons/PageIcons";
import { useCachedData } from "@/lib/use-cached-data";
import type { Aksi, Kiriman, Papan } from "@/lib/senin";
import {
  judulRuang,
  kolom,
  minta,
  nama,
  redup,
  tombol,
  utama,
} from "./bersama";
import { BuatRuang, Formulir } from "./Formulir";
import { Kartu, Rincian } from "./Postingan";

// Isi ruang privat hanya disimpan dalam memori selama halaman terbuka.
export default function Halaman() {
  return (
    <SWRConfig value={{ provider: () => new Map() }}>
      <PapanKerja />
    </SWRConfig>
  );
}
const pilihan = [
  "Semua",
  "Belum Dibaca",
  "Tugas Saya",
  "Disematkan",
  "Selesai",
  "Arsip",
];
function PapanKerja() {
  const {
    data: papan,
    error,
    refresh,
  } = useCachedData("senin", () => minta<Papan>("/api/senin"), {
    refreshInterval: 20000,
  });
  const [ruang, pindah] = useState("");
  const [filter, pilih] = useState("Semua");
  const [cari, telusuri] = useState("");
  const [daftar, setDaftar] = useState(false);
  const [mode, buka] = useState<
    "buat" | "ruang" | "rincian" | "sunting" | null
  >(null);
  const [id, lihat] = useState("");
  const [galat, setGalat] = useState("");
  if (error?.status === 401 || error?.status === 403)
    return (
      <div role="alert" className="space-y-6 text-base">
        {error.message}
      </div>
    );
  function tutup() {
    buka(null);
  }
  async function kirim(aksi: Aksi) {
    const hasil = await minta<{ ok: true; id?: string }>("/api/senin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(aksi),
    });
    window.dispatchEvent(new Event("senin-berubah"));
    await refresh();
    if (aksi.aksi === "buat" || aksi.aksi === "ruang") {
      pindah(aksi.aksi === "buat" ? aksi.ruang : (hasil.id ?? ""));
      pilih("Semua");
      telusuri("");
    }
  }
  function bukaKartu(k: Kiriman) {
    lihat(k.id);
    buka("rincian");
    setGalat("");
    if (k.baru)
      void kirim({ aksi: "baca", id: k.id }).catch(() =>
        setGalat("Gagal menandai postingan sebagai dibaca."),
      );
  }
  const k = papan?.kiriman.find((item) => item.id === id);
  const kata = cari.toLowerCase().trim();
  const hasil =
    papan?.kiriman.filter((item) => {
      if (
        (ruang && item.ruang !== ruang) ||
        item.arsip !== (filter === "Arsip")
      )
        return false;
      if (
        (filter === "Belum Dibaca" && !item.baru) ||
        (filter === "Tugas Saya" && !item.tugas.includes(papan.uid)) ||
        (filter === "Disematkan" && !item.semat) ||
        (filter === "Selesai" && item.status !== "Selesai")
      )
        return false;
      return (
        !kata ||
        [
          item.judul,
          item.isi,
          ...item.daftar,
          ...item.pilihan,
          nama(papan, item.pembuat),
          ...item.komentar.map((c) => c.isi),
          ...item.lampiran.map((l) => l.nama),
          ...(item.riwayatLampiran ?? []).map((l) => l.nama),
        ]
          .join(" ")
          .toLowerCase()
          .includes(kata)
      );
    }) ?? [];
  const dialog = papan ? { papan, kirim, tutup } : null;
  return (
    <div className="space-y-5 text-base">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
        <div className="flex items-center gap-3">
          <ClipboardIcon
            size={28}
            className="shrink-0 text-[var(--cyan)] dark:text-[var(--cyan)]"
          />
          <div>
            <h2 className="text-2xl font-bold tracking-tight">SENIN.COM</h2>
            <p className="text-base text-blue-100 dark:text-blue-100">
              Papan kerja bersama gemiprint
            </p>
          </div>
        </div>
        {papan && (
          <nav className="flex flex-wrap gap-2">
            {papan.admin && (
              <Link
                className="inline-flex items-center gap-1 p-2 text-base"
                href="/senin/penyimpanan"
                aria-label="Pengaturan penyimpanan"
              >
                <SettingsIcon size={20} />
              </Link>
            )}
            <button
              className="min-h-10 rounded-xl bg-white/15 px-3 text-base font-semibold hover:bg-white/25 dark:bg-white/15 dark:hover:bg-white/25"
              onClick={() => buka("ruang")}
            >
              Buat Ruang
            </button>
            <button className={tombol} onClick={() => buka("buat")}>
              <PlusIcon />
              Buat Postingan
            </button>
          </nav>
        )}
      </header>
      {galat && <p role="alert">{galat}</p>}
      {error && (
        <div role="alert" className="space-x-3">
          <span>Gagal memuat papan.</span>
          <button className={tombol} onClick={() => refresh()}>
            Coba Lagi
          </button>
        </div>
      )}
      {!papan && !error && <p role="status">Memuat papan…</p>}
      {papan && (
        <div
          className="space-y-5"
          aria-hidden={mode !== null ? true : undefined}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <label className="relative min-w-40 flex-1">
                <SearchIcon className="absolute left-3 top-3.5" />
                <input
                  className={kolom + " pl-10"}
                  type="search"
                  placeholder="Cari postingan…"
                  aria-label="Cari postingan"
                  value={cari}
                  onChange={(e) => telusuri(e.target.value)}
                />
              </label>
              <select
                className={kolom + " max-w-full sm:max-w-52"}
                aria-label="Saring ruang"
                value={ruang}
                onChange={(e) => pindah(e.target.value)}
              >
                <option value="">Semua Ruang</option>
                {papan.ruang.map((r) => (
                  <option key={r.id} value={r.id}>
                    {judulRuang(r)}
                  </option>
                ))}
              </select>
              <button className={tombol} onClick={() => setDaftar(!daftar)}>
                {daftar ? "Tampilan Kartu" : "Tampilan Daftar"}
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {pilihan.map((n) => (
                <button
                  key={n}
                  aria-pressed={filter === n}
                  className={"shrink-0 " + (filter === n ? utama : tombol)}
                  onClick={() => pilih(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          {hasil.length === 0 && (
            <section className="grid justify-items-center gap-2 rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
              <ClipboardIcon size={36} />
              <h3 className="font-semibold">
                {kata || filter !== "Semua"
                  ? "Tidak ada postingan yang cocok"
                  : "Belum ada postingan"}
              </h3>
              <p className={redup}>
                {kata || filter !== "Semua"
                  ? "Coba kata kunci atau filter lain."
                  : "Buat postingan pertama untuk berbagi catatan, gambar, atau tugas."}
              </p>
            </section>
          )}
          {[true, false].map((semat) => {
            const kumpulan = hasil.filter((item) => item.semat === semat);
            return (
              kumpulan.length > 0 && (
                <section key={String(semat)}>
                  <h3 className="mb-3 text-lg font-bold">
                    {semat ? "Disematkan" : "Postingan Terbaru"}{" "}
                    <span className={redup}>· {kumpulan.length}</span>
                  </h3>
                  <div
                    className={
                      daftar
                        ? ""
                        : "gap-4 sm:columns-2 xl:columns-3 min-[1700px]:columns-4"
                    }
                  >
                    {kumpulan.map((item) => (
                      <Kartu
                        key={item.id}
                        k={item}
                        papan={papan}
                        buka={() => bukaKartu(item)}
                        kirim={kirim}
                        onGalat={setGalat}
                        sematkan={() =>
                          void kirim({
                            aksi: "atur",
                            id: item.id,
                            semat: !item.semat,
                          }).catch(() =>
                            setGalat("Gagal mengubah sematan postingan."),
                          )
                        }
                      />
                    ))}
                  </div>
                </section>
              )
            );
          })}
        </div>
      )}
      {dialog && mode === "ruang" && <BuatRuang {...dialog} />}
      {dialog && mode === "rincian" && k && (
        <Rincian {...dialog} k={k} sunting={() => buka("sunting")} />
      )}
      {dialog && (mode === "buat" || (mode === "sunting" && k)) && (
        <Formulir
          {...dialog}
          ruangAwal={ruang}
          lama={mode === "sunting" ? k : undefined}
        />
      )}
    </div>
  );
}
