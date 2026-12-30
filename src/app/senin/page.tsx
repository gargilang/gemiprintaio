"use client";

import Link from "next/link";
import { useState } from "react";
import { SWRConfig } from "swr";
import {
  ClipboardIcon,
  GridIcon,
  KanbanIcon,
  ListIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/icons/ContentIcons";
import { SettingsIcon } from "@/components/icons/PageIcons";
import { useCachedData } from "@/lib/use-cached-data";
import type { Aksi, Kiriman, Papan, Saluran } from "@/lib/senin";
import {
  DAFTAR_SALURAN,
  LABEL_SALURAN,
  labelSaluran,
} from "@/lib/senin-skenario";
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
  "Belum Diambil",
  "Mendesak",
  "Pin",
  "Selesai",
  "Arsip",
] as const;

type Tampilan = "papan" | "kartu" | "daftar";

/** Urutan kolom status pada mode tampilan Papan (Kanban). */
const KOLOM_STATUS: readonly {
  status: Kiriman["status"];
  titik: string;
  lencana: string;
}[] = [
  {
    status: "Belum Dimulai",
    titik: "bg-slate-400 dark:bg-slate-500",
    lencana:
      "bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  },
  {
    status: "Dikerjakan",
    titik: "bg-sky-500 dark:bg-sky-400",
    lencana: "bg-sky-100 text-sky-800 dark:bg-sky-900/70 dark:text-sky-200",
  },
  {
    status: "Menunggu",
    titik: "bg-amber-500 dark:bg-amber-400",
    lencana:
      "bg-amber-100 text-amber-900 dark:bg-amber-900/70 dark:text-amber-200",
  },
  {
    status: "Selesai",
    titik: "bg-emerald-500 dark:bg-emerald-400",
    lencana:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200",
  },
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
  const [saluran, setSaluran] = useState<Saluran>("");
  const [filter, pilih] = useState("Semua");
  const [cari, telusuri] = useState("");
  const [tampilan, setTampilan] = useState<Tampilan>("papan");
  const [tabStatus, setTabStatus] =
    useState<Kiriman["status"]>("Belum Dimulai");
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
    setGalat("");
    window.dispatchEvent(new Event("senin-berubah"));
    await refresh();
    if (aksi.aksi === "buat" || aksi.aksi === "ruang") {
      pindah(aksi.aksi === "buat" ? aksi.ruang : (hasil.id ?? ""));
      setSaluran("");
      pilih("Semua");
      telusuri("");
      if (aksi.aksi === "buat") setTabStatus("Belum Dimulai");
    }
  }
  const hanyaBaca = Boolean(papan?.hanyaBaca);
  function bukaKartu(k: Kiriman) {
    lihat(k.id);
    buka("rincian");
    setGalat("");
    if (k.baru && !hanyaBaca)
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
        (saluran && item.saluran !== saluran) ||
        item.arsip !== (filter === "Arsip")
      )
        return false;
      if (
        (filter === "Belum Dibaca" && !item.baru) ||
        (filter === "Tugas Saya" && !item.tugas.includes(papan.uid)) ||
        (filter === "Belum Diambil" &&
          (item.tugas.length > 0 || item.status === "Selesai")) ||
        (filter === "Mendesak" &&
          item.prioritas !== "mendesak" &&
          item.prioritas !== "segera") ||
        (filter === "Pin" && !item.semat) ||
        (filter === "Selesai" && item.status !== "Selesai")
      )
        return false;
      return (
        !kata ||
        [
          item.judul,
          item.isi,
          item.kontakNama ?? "",
          item.kontakInfo ?? "",
          item.saluran ? labelSaluran(item.saluran) : "",
          ...item.daftar,
          ...item.pilihan,
          nama(papan, item.pembuat),
          ...item.komentar.map((c) => c.isi),
          ...item.lampiran.map((l) => l.nama),
          ...(item.riwayatLampiran ?? []).flatMap((l) =>
            l.catatanVersi ? [l.nama, l.catatanVersi] : [l.nama],
          ),
        ]
          .join(" ")
          .toLowerCase()
          .includes(kata)
      );
    }) ?? [];
  const jumlahTugasSaya =
    papan?.kiriman.filter(
      (item) =>
        !item.arsip &&
        item.status !== "Selesai" &&
        (!ruang || item.ruang === ruang) &&
        (!saluran || item.saluran === saluran) &&
        item.tugas.includes(papan.uid),
    ).length ?? 0;
  const dialog = papan ? { papan, kirim, tutup } : null;
  const tampilPapan =
    tampilan === "papan" && filter !== "Arsip" && filter !== "Selesai";
  const adaPenyaring =
    Boolean(kata) || filter !== "Semua" || Boolean(saluran) || Boolean(ruang);

  function renderKartu(item: Kiriman) {
    if (!papan) return null;
    return (
      <Kartu
        key={item.id}
        k={item}
        papan={papan}
        buka={() => bukaKartu(item)}
        kirim={kirim}
        onGalat={setGalat}
        sematkan={() =>
          kirim({
            aksi: "atur",
            id: item.id,
            semat: !item.semat,
          }).catch(() => setGalat("Gagal mengubah pin postingan."))
        }
      />
    );
  }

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
        {papan && !hanyaBaca && (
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
              type="button"
              className="min-h-10 rounded-xl bg-white/15 px-3 text-base font-semibold hover:bg-white/25 dark:bg-white/15 dark:hover:bg-white/25"
              onClick={() => buka("ruang")}
            >
              Buat Ruang
            </button>
            <button
              type="button"
              className={tombol}
              onClick={() => buka("buat")}
            >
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
          <button type="button" className={tombol} onClick={() => refresh()}>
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
                  placeholder="Cari judul, isi, pelanggan, atau kontak…"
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
              <select
                className={kolom + " max-w-full sm:max-w-48"}
                aria-label="Saring saluran"
                value={saluran}
                onChange={(e) => setSaluran(e.target.value as Saluran)}
              >
                <option value="">Semua Saluran</option>
                {DAFTAR_SALURAN.map((s) => (
                  <option key={s} value={s}>
                    {LABEL_SALURAN[s]}
                  </option>
                ))}
              </select>
              <div
                role="group"
                aria-label="Pilih tampilan papan"
                className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800/80"
              >
                {(
                  [
                    { id: "papan", label: "Papan", Ikon: KanbanIcon },
                    { id: "kartu", label: "Kartu", Ikon: GridIcon },
                    { id: "daftar", label: "Daftar", Ikon: ListIcon },
                  ] as const
                ).map(({ id: modeId, label, Ikon }) => {
                  const aktif = tampilan === modeId;
                  return (
                    <button
                      key={modeId}
                      type="button"
                      aria-pressed={aktif}
                      onClick={() => setTampilan(modeId)}
                      className={
                        "inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-semibold transition " +
                        (aktif
                          ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300"
                          : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white")
                      }
                    >
                      <Ikon size={15} />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {pilihan.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={filter === n}
                  className={"shrink-0 " + (filter === n ? utama : tombol)}
                  onClick={() => pilih(n)}
                >
                  <span>{n}</span>
                  {n === "Tugas Saya" && jumlahTugasSaya > 0 && (
                    <span
                      aria-hidden="true"
                      className={
                        "rounded-full px-1.5 py-0.5 text-xs font-bold leading-none " +
                        (filter === n
                          ? "bg-white/25 text-white dark:bg-white/25 dark:text-white"
                          : "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/80 dark:text-indigo-200")
                      }
                    >
                      {jumlahTugasSaya}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
          {hasil.length === 0 && (
            <section className="grid justify-items-center gap-2 rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
              <ClipboardIcon size={36} />
              <h3 className="font-semibold">
                {adaPenyaring
                  ? "Tidak ada postingan yang cocok"
                  : "Belum ada postingan"}
              </h3>
              <p className={redup}>
                {adaPenyaring
                  ? "Coba kata kunci atau filter lain."
                  : "Buat postingan pertama untuk berbagi catatan, gambar, atau tugas."}
              </p>
            </section>
          )}
          {hasil.length > 0 && tampilPapan && (
            <div className="space-y-3">
              <div
                role="tablist"
                aria-label="Pilih kolom status"
                className="flex gap-2 overflow-x-auto pb-1 lg:hidden"
              >
                {KOLOM_STATUS.map(({ status: s, titik }) => {
                  const jumlah = hasil.filter(
                    (item) => item.status === s,
                  ).length;
                  const aktif = tabStatus === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      role="tab"
                      aria-selected={aktif}
                      onClick={() => setTabStatus(s)}
                      className={
                        "inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-semibold transition " +
                        (aktif
                          ? "border-indigo-500 bg-indigo-600 text-white dark:border-indigo-400 dark:bg-indigo-500 dark:text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800")
                      }
                    >
                      <span
                        aria-hidden="true"
                        className={
                          "size-2 shrink-0 rounded-full " +
                          (aktif ? "bg-white dark:bg-white" : titik)
                        }
                      />
                      <span>
                        {s} ({jumlah})
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-4">
                {KOLOM_STATUS.map(({ status: s, titik, lencana }) => {
                  const mentah = hasil.filter((item) => item.status === s);
                  const isiKolom = [
                    ...mentah.filter((item) => item.semat),
                    ...mentah.filter((item) => !item.semat),
                  ];
                  return (
                    <section
                      key={s}
                      aria-label={`Kolom ${s}`}
                      className={
                        (tabStatus === s ? "flex" : "hidden lg:flex") +
                        " flex-col rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-700/80 dark:bg-slate-900/50"
                      }
                    >
                      <div className="mb-3 flex items-center justify-between gap-2 px-1">
                        <h3 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-100">
                          <span
                            aria-hidden="true"
                            className={"size-2.5 shrink-0 rounded-full " + titik}
                          />
                          <span>{s}</span>
                        </h3>
                        <span
                          className={
                            "rounded-full px-2 py-0.5 text-xs font-semibold " +
                            lencana
                          }
                        >
                          {isiKolom.length}
                        </span>
                      </div>
                      {isiKolom.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-slate-200 px-3 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                          Belum ada tugas
                        </p>
                      ) : (
                        <div className="flex flex-col [&>article:last-child]:mb-0">
                          {isiKolom.map((item) => renderKartu(item))}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </div>
          )}
          {hasil.length > 0 &&
            !tampilPapan &&
            [true, false].map((semat) => {
              const kumpulan = hasil.filter((item) => item.semat === semat);
              return (
                kumpulan.length > 0 && (
                  <section key={String(semat)}>
                    <h3 className="mb-3 text-lg font-bold">
                      {semat ? "Pin" : "Postingan Terbaru"}{" "}
                      <span className={redup}>· {kumpulan.length}</span>
                    </h3>
                    <div
                      className={
                        tampilan === "daftar"
                          ? ""
                          : "gap-4 sm:columns-2 xl:columns-3 min-[1700px]:columns-4"
                      }
                    >
                      {kumpulan.map((item) => renderKartu(item))}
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
