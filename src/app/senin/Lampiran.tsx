import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ClockIcon,
  DocumentIcon,
  TutupIcon,
  UnduhIcon,
} from "@/components/icons/ContentIcons";
import type { Lampiran, RiwayatLampiran } from "@/lib/senin";
import {
  bisaPratinjauDokumen,
  deteksiKategoriPratinjau,
} from "@/lib/pratinjau-dokumen";
import {
  formatSelisihUkuran,
  formatUkuranBerkas,
  hitungSidikBerkas,
  kelompokkanVersiLampiran,
  periksaKandidatVersi,
  type HasilKandidatVersi,
  type InfoVersiLampiran,
  type KelompokVersiLampiran,
} from "@/lib/versi-lampiran";
import { minta, redup, tombol, waktu } from "./bersama";
import {
  ModalPratinjauLampiran,
  ThumbnailDokumen,
} from "./PratinjauDokumen";

async function ringkas(gambar: File): Promise<File> {
  if (
    !["image/png", "image/jpeg"].includes(gambar.type) ||
    typeof createImageBitmap !== "function"
  )
    return gambar;
  try {
    const sumber = await createImageBitmap(gambar);
    try {
      const kanvas = document.createElement("canvas");
      kanvas.width = sumber.width;
      kanvas.height = sumber.height;
      const konteks = kanvas.getContext("2d");
      if (!konteks) return gambar;
      konteks.drawImage(sumber, 0, 0);
      const versi = await new Promise<Blob | null>((selesai) =>
        kanvas.toBlob(selesai, "image/webp", 0.94),
      );
      if (versi?.type === "image/webp" && versi.size < gambar.size)
        return new File(
          [versi],
          gambar.name.replace(/\.[^.]+$/, "") + ".webp",
          { type: versi.type },
        );
    } finally {
      sumber.close();
    }
  } catch {
    /* Pertahankan berkas asli jika peramban tidak mendukung kompresi. */
  }
  return gambar;
}

export function alamatLampiran(id: string, kiriman: string) {
  return (
    "/api/senin/lampiran?id=" +
    encodeURIComponent(id) +
    "&kiriman=" +
    encodeURIComponent(kiriman)
  );
}

function adalahGambar(l: Lampiran) {
  return deteksiKategoriPratinjau(l.nama, l.jenis) === "gambar";
}

function BadgeVersi({
  versi,
  terbaru = true,
}: {
  versi: number;
  terbaru?: boolean;
}) {
  return (
    <span
      className={
        "shrink-0 rounded-full px-2 py-0.5 text-xs font-bold " +
        (terbaru
          ? "bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white"
          : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200")
      }
    >
      v{versi}
    </span>
  );
}

function KartuLampiranItem({
  lampiran,
  kiriman,
  infoVersi,
  keteranganTambahan,
  kelompok,
  namaPengguna,
  bukaPratinjau,
}: {
  lampiran: Lampiran;
  kiriman: string;
  infoVersi?: InfoVersiLampiran;
  keteranganTambahan?: string;
  kelompok?: KelompokVersiLampiran;
  namaPengguna?: (uid: string) => string;
  bukaPratinjau: (l: Lampiran, info?: InfoVersiLampiran) => void;
}) {
  const [lihatRiwayat, setLihatRiwayat] = useState(false);
  const url = alamatLampiran(lampiran.id, kiriman);
  const kategori = deteksiKategoriPratinjau(lampiran.nama, lampiran.jenis);
  const punyaDokumenPratinjau = bisaPratinjauDokumen(kategori);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900/70">
      <button
        type="button"
        onClick={() => bukaPratinjau(lampiran, infoVersi)}
        className="block w-full text-left focus:outline-2 focus:outline-indigo-500 rounded-lg"
      >
        {kategori === "gambar" && (
          <Image
            src={url}
            alt={lampiran.nama}
            width={640}
            height={420}
            unoptimized
            className="mb-2 max-h-80 w-full rounded-lg object-contain"
          />
        )}
        {punyaDokumenPratinjau && (
          <span className="mb-2 block">
            <ThumbnailDokumen
              url={url}
              kategori={kategori}
              nama={lampiran.nama}
            />
          </span>
        )}
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => bukaPratinjau(lampiran, infoVersi)}
          className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 text-left hover:underline"
        >
          <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
            {lampiran.nama}
          </span>
          {infoVersi && infoVersi.jumlahVersi > 1 && (
            <BadgeVersi versi={infoVersi.versi} terbaru={infoVersi.terbaru} />
          )}
          <span className={redup}>
            · {formatUkuranBerkas(lampiran.ukuran)}
            {keteranganTambahan ? ` · ${keteranganTambahan}` : ""}
          </span>
        </button>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {kelompok && kelompok.jumlahVersi > 1 && (
            <button
              type="button"
              onClick={() => setLihatRiwayat((v) => !v)}
              aria-expanded={lihatRiwayat}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ClockIcon size={14} />
              Riwayat ({kelompok.jumlahVersi} versi)
            </button>
          )}
          <a
            href={url}
            download={lampiran.nama}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Unduh ${lampiran.nama}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <UnduhIcon size={14} />
            Unduh
          </a>
        </div>
      </div>

      {kelompok && lihatRiwayat && (
        <ul className="mt-2.5 space-y-1.5 border-t border-slate-200 pt-2.5 text-sm dark:border-slate-700">
          {kelompok.versi.map((entri) => {
            const urlVersi = alamatLampiran(entri.lampiran.id, kiriman);
            const adalahTerbaru = entri.versi === kelompok.jumlahVersi;
            const infoEntri: InfoVersiLampiran = {
              versi: entri.versi,
              jumlahVersi: kelompok.jumlahVersi,
              terbaru: adalahTerbaru,
            };
            const selisih = formatSelisihUkuran(entri.selisihUkuran);
            return (
              <li
                key={entri.lampiran.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-2 dark:bg-slate-800/80"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <BadgeVersi versi={entri.versi} terbaru={adalahTerbaru} />
                  {adalahTerbaru && (
                    <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                      Terbaru
                    </span>
                  )}
                  <span className="text-slate-700 dark:text-slate-200">
                    {namaPengguna ? namaPengguna(entri.oleh) : "Pengguna"} ·{" "}
                    {waktu(entri.waktu)}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    · {formatUkuranBerkas(entri.lampiran.ukuran)}
                    {selisih ? ` (${selisih})` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => bukaPratinjau(entri.lampiran, infoEntri)}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Pratinjau
                  </button>
                  <a
                    href={urlVersi}
                    download={entri.lampiran.nama}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Unduh
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function Pratinjau({
  daftar,
  kiriman,
  singkat = false,
  riwayat,
  versiPerId,
  namaPengguna,
}: {
  daftar: Lampiran[];
  kiriman: string;
  singkat?: boolean;
  riwayat?: RiwayatLampiran[];
  versiPerId?: Map<string, InfoVersiLampiran>;
  namaPengguna?: (uid: string) => string;
}) {
  const [aktif, setAktif] = useState<{
    lampiran: Lampiran;
    info?: InfoVersiLampiran;
  } | null>(null);

  const hasilKelompok = useMemo(
    () => (riwayat && riwayat.length > 0 ? kelompokkanVersiLampiran(riwayat) : null),
    [riwayat],
  );

  const daftarEfektif = useMemo(() => {
    if (hasilKelompok) {
      return hasilKelompok.kelompok.map((g) => g.terbaru.lampiran);
    }
    return daftar;
  }, [hasilKelompok, daftar]);

  if (!daftarEfektif.length) return null;

  if (singkat) {
    const pertamaGambar = daftarEfektif.find(adalahGambar);
    const pertamaDokumen = !pertamaGambar
      ? daftarEfektif.find((l) =>
          bisaPratinjauDokumen(deteksiKategoriPratinjau(l.nama, l.jenis)),
        )
      : undefined;
    const adaRevisi =
      hasilKelompok?.kelompok.some((g) => g.jumlahVersi > 1) ?? false;

    return (
      <span className="block space-y-2">
        {pertamaGambar && (
          <Image
            src={alamatLampiran(pertamaGambar.id, kiriman)}
            alt={pertamaGambar.nama}
            width={480}
            height={240}
            unoptimized
            className="max-h-52 w-full rounded-xl object-cover object-top"
          />
        )}
        {pertamaDokumen && (
          <ThumbnailDokumen
            url={alamatLampiran(pertamaDokumen.id, kiriman)}
            kategori={deteksiKategoriPratinjau(
              pertamaDokumen.nama,
              pertamaDokumen.jenis,
            )}
            nama={pertamaDokumen.nama}
            ringkas
          />
        )}
        <span className={"flex flex-wrap items-center gap-1.5 " + redup}>
          <DocumentIcon />
          <span>{daftarEfektif.length} lampiran</span>
          {adaRevisi && (
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-800 dark:bg-indigo-900/70 dark:text-indigo-200">
              Ada revisi versi
            </span>
          )}
        </span>
      </span>
    );
  }

  return (
    <>
      <div className="grid gap-2.5">
        {hasilKelompok
          ? hasilKelompok.kelompok.map((g) => {
              const info: InfoVersiLampiran = {
                versi: g.terbaru.versi,
                jumlahVersi: g.jumlahVersi,
                terbaru: true,
              };
              const ket =
                g.jumlahVersi > 1 && namaPengguna
                  ? `diperbarui ${namaPengguna(g.terbaru.oleh)}`
                  : undefined;
              return (
                <KartuLampiranItem
                  key={g.kunci}
                  lampiran={g.terbaru.lampiran}
                  kiriman={kiriman}
                  infoVersi={info}
                  keteranganTambahan={ket}
                  kelompok={g}
                  namaPengguna={namaPengguna}
                  bukaPratinjau={(lampiran, infoVersi) =>
                    setAktif({ lampiran, info: infoVersi })
                  }
                />
              );
            })
          : daftar.map((l) => (
              <KartuLampiranItem
                key={l.id}
                lampiran={l}
                kiriman={kiriman}
                infoVersi={versiPerId?.get(l.id)}
                bukaPratinjau={(lampiran, infoVersi) =>
                  setAktif({ lampiran, info: infoVersi })
                }
              />
            ))}
      </div>
      {aktif && (
        <ModalPratinjauLampiran
          lampiran={aktif.lampiran}
          url={alamatLampiran(aktif.lampiran.id, kiriman)}
          infoVersi={aktif.info}
          onClose={() => setAktif(null)}
        />
      )}
    </>
  );
}

// Pertahankan ID unggahan yang berhasil jika pengiriman postingan perlu diulang.
export function useLampiran(
  awal: Lampiran[] = [],
  riwayat: RiwayatLampiran[] = [],
) {
  const [daftar, atur] = useState<(Lampiran | File)[]>(awal);
  const [galat, setGalat] = useState("");
  const [statusVersi, setStatusVersi] = useState<
    Record<number, HasilKandidatVersi>
  >({});
  const tempelan = useRef(new WeakSet<File>());
  const berhasil = useRef(new WeakMap<File, Lampiran>());

  const punyaKandidatBaru =
    riwayat.length > 0 && daftar.some((x) => !("id" in x));

  useEffect(() => {
    if (!punyaKandidatBaru) return;
    let aktif = true;
    Promise.all(
      daftar.map(async (item, i): Promise<[number, HasilKandidatVersi] | null> => {
        if ("id" in item) return null;
        const sidik = await hitungSidikBerkas(item);
        return [i, periksaKandidatVersi(item.name, item.size, sidik, riwayat)];
      }),
    ).then((hasil) => {
      if (!aktif) return;
      const peta: Record<number, HasilKandidatVersi> = {};
      for (const entri of hasil) {
        if (entri) peta[entri[0]] = entri[1];
      }
      setStatusVersi(peta);
    });
    return () => {
      aktif = false;
    };
  }, [daftar, riwayat, punyaKandidatBaru]);

  function tambah(berkas: FileList, tempel = false) {
    const baru = Array.from(berkas);
    if (daftar.length + baru.length > 10) {
      setGalat("Maksimal 10 lampiran.");
      return;
    }
    if (baru.some((f) => !f.size || f.size > 4 * 1024 * 1024)) {
      setGalat("Pilih berkas yang tidak kosong dan berukuran maksimal 4 MB.");
      return;
    }
    if (tempel) baru.forEach((item) => tempelan.current.add(item));
    setGalat("");
    atur([...daftar, ...baru]);
  }

  async function unggah() {
    const hasil: Lampiran[] = [];
    for (const item of daftar) {
      if ("id" in item) {
        hasil.push(item);
        continue;
      }
      let data = berhasil.current.get(item);
      if (!data) {
        const body = new FormData();
        body.set(
          "berkas",
          tempelan.current.has(item) ? await ringkas(item) : item,
        );
        data = await minta<Lampiran>("/api/senin/lampiran", {
          method: "POST",
          body,
        });
        berhasil.current.set(item, data);
      }
      hasil.push(data);
    }
    return hasil;
  }

  return {
    daftar,
    atur,
    tambah,
    unggah,
    galat,
    setGalat,
    statusVersi: punyaKandidatBaru ? statusVersi : {},
  };
}

export function Unggah({
  berkas,
  children,
}: {
  berkas: ReturnType<typeof useLampiran>;
  children: ReactNode;
}) {
  const { daftar, atur, tambah, galat, setGalat, statusVersi } = berkas;
  const input = useRef<HTMLInputElement>(null);
  const hitungSeret = useRef(0);
  const [seretAktif, setSeretAktif] = useState(false);

  return (
    <div
      className={
        "space-y-2 rounded-xl transition " +
        (seretAktif
          ? "bg-indigo-50/80 p-2 ring-2 ring-dashed ring-indigo-500 dark:bg-indigo-950/50 dark:ring-indigo-400"
          : "")
      }
      onPaste={(e) => {
        if (e.clipboardData.files?.length) {
          e.preventDefault();
          tambah(e.clipboardData.files, true);
        }
      }}
      onDragEnter={(e) => {
        e.preventDefault();
        hitungSeret.current += 1;
        setSeretAktif(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!seretAktif) setSeretAktif(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        hitungSeret.current = Math.max(0, hitungSeret.current - 1);
        if (hitungSeret.current === 0) setSeretAktif(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        hitungSeret.current = 0;
        setSeretAktif(false);
        if (!input.current?.matches(":disabled")) tambah(e.dataTransfer.files);
      }}
    >
      {children}
      {seretAktif && (
        <p className="rounded-lg bg-indigo-600 px-3 py-1.5 text-center text-sm font-semibold text-white dark:bg-indigo-500 dark:text-white">
          Lepaskan berkas di sini untuk melampirkan
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={input}
          aria-label="Pilih berkas"
          type="file"
          className="hidden"
          multiple
          onChange={(e) => {
            if (e.target.files) tambah(e.target.files);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          className={tombol}
          onClick={() => input.current?.click()}
        >
          <DocumentIcon />
          Lampiran
        </button>
        <span className={redup}>
          Tempel gambar atau seret berkas · Maks. 4 MB per berkas
        </span>
      </div>
      {galat && (
        <p role="alert" className="text-rose-700 dark:text-rose-300">
          {galat}
        </p>
      )}
      {daftar.map((item, i) => {
        const nama = "nama" in item ? item.nama : item.name;
        const info = statusVersi[i];
        return (
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800/60"
            key={i}
          >
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="truncate font-medium">{nama}</span>
              {info?.status === "versi_baru" && (
                <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white dark:bg-indigo-500 dark:text-white">
                  Versi baru → v{info.versiBerikutnya}
                </span>
              )}
              {info?.status === "identik" && (
                <span className="rounded-full bg-amber-600 px-2 py-0.5 text-xs font-bold text-white dark:bg-amber-500 dark:text-white">
                  Sama persis dengan v{info.versiSebelumnya}
                </span>
              )}
            </div>
            <button
              type="button"
              className="p-1.5"
              aria-label={"Hapus " + nama}
              onClick={() => {
                atur(daftar.filter((_, j) => j !== i));
                setGalat("");
              }}
            >
              <TutupIcon />
            </button>
          </div>
        );
      })}
    </div>
  );
}
