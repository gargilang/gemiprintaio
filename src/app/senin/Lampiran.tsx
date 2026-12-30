import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ClockIcon,
  DocumentIcon,
  PlusIcon,
  TutupIcon,
  UnduhIcon,
} from "@/components/icons/ContentIcons";
import type { Lampiran, RiwayatLampiran } from "@/lib/senin";
import {
  BATAS_PRATINJAU_DOKUMEN,
  BATAS_UNGGAH_LANGSUNG,
  bisaPratinjauDokumen,
  deteksiKategoriPratinjau,
  labelKategori,
  MAKS_UKURAN_LAMPIRAN,
  UKURAN_POTONGAN_RESUMABLE,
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
import { kolom, minta, redup, tombol, utama, waktu } from "./bersama";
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
  jumlahVersi = 1,
}: {
  versi: number;
  terbaru?: boolean;
  jumlahVersi?: number;
}) {
  return (
    <span
      className={
        "shrink-0 rounded-full px-2 py-0.5 text-xs font-bold " +
        (terbaru && jumlahVersi > 1
          ? "bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white"
          : terbaru
            ? "border border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-200"
            : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200")
      }
    >
      v{versi}
    </span>
  );
}

/** Mengunggah satu berkas lewat jalur langsung (<= 3,5 MB) atau resumable Drive (> 3,5 MB). */
async function unggahSatuBerkas(
  item: File,
  onProgres: (persen: number) => void,
  dariTempelan = false,
): Promise<Lampiran> {
  const siap = dariTempelan ? await ringkas(item) : item;
  if (siap.size > BATAS_UNGGAH_LANGSUNG) {
    return unggahBertahapDrive(siap, onProgres);
  }
  onProgres(20);
  const body = new FormData();
  body.set("berkas", siap);
  const data = await minta<Lampiran>("/api/senin/lampiran", {
    method: "POST",
    body,
  });
  onProgres(100);
  return data;
}

function KartuLampiranItem({
  lampiran,
  kiriman,
  infoVersi,
  keteranganTambahan,
  kelompok,
  riwayat,
  namaPengguna,
  onUnggahVersi,
  bukaPratinjau,
}: {
  lampiran: Lampiran;
  kiriman: string;
  infoVersi?: InfoVersiLampiran;
  keteranganTambahan?: string;
  kelompok?: KelompokVersiLampiran;
  riwayat?: RiwayatLampiran[];
  namaPengguna?: (uid: string) => string;
  onUnggahVersi?: (
    grupVersi: string,
    lampiran: Lampiran,
    catatan?: string,
  ) => Promise<void>;
  bukaPratinjau: (l: Lampiran, info?: InfoVersiLampiran) => void;
}) {
  const [lihatRiwayat, setLihatRiwayat] = useState(false);
  const [bukaVersiBaru, setBukaVersiBaru] = useState(false);
  const [berkasRevisi, setBerkasRevisi] = useState<File | null>(null);
  const [catatanRevisi, setCatatanRevisi] = useState("");
  const [statusRevisi, setStatusRevisi] = useState<HasilKandidatVersi | null>(
    null,
  );
  const [sibukRevisi, setSibukRevisi] = useState(false);
  const [progresRevisi, setProgresRevisi] = useState<number | null>(null);
  const [galatRevisi, setGalatRevisi] = useState("");
  const inputVersiRef = useRef<HTMLInputElement>(null);
  const url = alamatLampiran(lampiran.id, kiriman);
  const kategori = deteksiKategoriPratinjau(lampiran.nama, lampiran.jenis);
  const bolehPratinjau = lampiran.ukuran <= BATAS_PRATINJAU_DOKUMEN;
  const punyaDokumenPratinjau =
    bolehPratinjau && bisaPratinjauDokumen(kategori);

  useEffect(() => {
    if (!berkasRevisi || !kelompok) {
      setStatusRevisi(null);
      return;
    }
    let aktif = true;
    const cek = async () => {
      const sidik =
        berkasRevisi.size <= 25 * 1024 * 1024
          ? await hitungSidikBerkas(berkasRevisi)
          : undefined;
      if (!aktif) return;
      setStatusRevisi(
        periksaKandidatVersi(
          berkasRevisi.name,
          berkasRevisi.size,
          sidik,
          riwayat ?? [],
          kelompok.kunci,
        ),
      );
    };
    void cek();
    return () => {
      aktif = false;
    };
  }, [berkasRevisi, kelompok, riwayat]);

  function pilihBerkasRevisi(daftar: FileList | null) {
    const dipilih = daftar?.[0];
    if (!dipilih) return;
    if (!dipilih.size || dipilih.size > MAKS_UKURAN_LAMPIRAN) {
      setGalatRevisi(
        "Pilih berkas yang tidak kosong dan berukuran maksimal 100 MB.",
      );
      return;
    }
    setGalatRevisi("");
    setBerkasRevisi(dipilih);
  }

  function tutupPanelRevisi() {
    setBukaVersiBaru(false);
    setBerkasRevisi(null);
    setCatatanRevisi("");
    setStatusRevisi(null);
    setGalatRevisi("");
    setProgresRevisi(null);
  }

  async function simpanVersiBaru() {
    if (!berkasRevisi || !kelompok || !onUnggahVersi || sibukRevisi) return;
    setSibukRevisi(true);
    setGalatRevisi("");
    setProgresRevisi(5);
    try {
      const terunggah = await unggahSatuBerkas(berkasRevisi, setProgresRevisi);
      await onUnggahVersi(
        kelompok.kunci,
        terunggah,
        catatanRevisi.trim() || undefined,
      );
      tutupPanelRevisi();
      setLihatRiwayat(true);
    } catch (e) {
      setGalatRevisi(
        e instanceof Error ? e.message : "Gagal mengunggah versi baru.",
      );
    } finally {
      setSibukRevisi(false);
      setProgresRevisi(null);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900/70">
      <button
        type="button"
        onClick={() => bukaPratinjau(lampiran, infoVersi)}
        className="block w-full text-left focus:outline-2 focus:outline-indigo-500 rounded-lg"
      >
        {bolehPratinjau && kategori === "gambar" && (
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
        {!bolehPratinjau && (
          <span className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
            <span className="inline-flex items-center gap-2">
              <DocumentIcon size={16} />
              <span>
                {labelKategori(kategori)} besar (
                {formatUkuranBerkas(lampiran.ukuran)})
              </span>
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Tanpa pratinjau otomatis
            </span>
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
          {infoVersi && (
            <BadgeVersi
              versi={infoVersi.versi}
              terbaru={infoVersi.terbaru}
              jumlahVersi={infoVersi.jumlahVersi}
            />
          )}
          <span className={redup}>
            · {formatUkuranBerkas(lampiran.ukuran)}
            {keteranganTambahan ? ` · ${keteranganTambahan}` : ""}
          </span>
        </button>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {kelompok && onUnggahVersi && (
            <button
              type="button"
              onClick={() => setBukaVersiBaru((v) => !v)}
              aria-expanded={bukaVersiBaru}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-sm font-semibold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-200 dark:hover:bg-indigo-900/70"
            >
              <PlusIcon size={14} />
              Versi Baru
            </button>
          )}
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

      {kelompok && onUnggahVersi && bukaVersiBaru && (
        <div className="mt-2.5 space-y-2 rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-3 text-sm dark:border-indigo-800/80 dark:bg-indigo-950/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              Unggah versi v{kelompok.jumlahVersi + 1} untuk {lampiran.nama}
            </p>
            <input
              ref={inputVersiRef}
              type="file"
              aria-label={`Pilih berkas versi baru untuk ${lampiran.nama}`}
              className="hidden"
              disabled={sibukRevisi}
              onChange={(e) => {
                pilihBerkasRevisi(e.target.files);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={sibukRevisi}
              onClick={() => inputVersiRef.current?.click()}
              className={tombol + " min-h-8 px-2.5 py-1 text-sm"}
            >
              <DocumentIcon size={14} />
              {berkasRevisi ? "Ganti Berkas" : "Pilih Berkas"}
            </button>
          </div>
          {berkasRevisi && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900">
              <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                {berkasRevisi.name}
              </span>
              <span className={redup}>
                · {formatUkuranBerkas(berkasRevisi.size)}
              </span>
              {statusRevisi?.status === "identik" ? (
                <span className="rounded-full bg-amber-600 px-2 py-0.5 text-xs font-bold text-white dark:bg-amber-500 dark:text-white">
                  Sama persis dengan v{statusRevisi.versiSebelumnya}
                </span>
              ) : (
                <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white dark:bg-indigo-500 dark:text-white">
                  Akan menjadi v{kelompok.jumlahVersi + 1}
                </span>
              )}
            </div>
          )}
          <input
            type="text"
            aria-label={`Catatan versi untuk ${lampiran.nama}`}
            placeholder="Catatan perubahan (opsional, mis. revisi warna atau ukuran)"
            maxLength={200}
            disabled={sibukRevisi}
            value={catatanRevisi}
            onChange={(e) => setCatatanRevisi(e.target.value)}
            className={kolom + " py-1.5 text-sm"}
          />
          {typeof progresRevisi === "number" && (
            <div
              role="progressbar"
              aria-label={`Progres unggah versi baru ${lampiran.nama}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progresRevisi}
              className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
            >
              <div
                className="h-full rounded-full bg-indigo-600 transition-[width] duration-200 dark:bg-indigo-400"
                style={{ width: `${progresRevisi}%` }}
              />
            </div>
          )}
          {galatRevisi && (
            <p role="alert" className="text-rose-700 dark:text-rose-300">
              {galatRevisi}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              disabled={sibukRevisi}
              onClick={tutupPanelRevisi}
              className={tombol + " min-h-8 px-2.5 py-1 text-sm"}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={sibukRevisi || !berkasRevisi}
              onClick={() => void simpanVersiBaru()}
              className={utama + " min-h-8 px-3 py-1 text-sm"}
            >
              {sibukRevisi
                ? "Mengunggah…"
                : `Simpan v${kelompok.jumlahVersi + 1}`}
            </button>
          </div>
        </div>
      )}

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
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <BadgeVersi
                      versi={entri.versi}
                      terbaru={adalahTerbaru}
                      jumlahVersi={kelompok.jumlahVersi}
                    />
                    {adalahTerbaru && (
                      <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                        Terbaru
                      </span>
                    )}
                    <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                      {entri.lampiran.nama}
                    </span>
                    <span className="text-slate-700 dark:text-slate-200">
                      · {namaPengguna ? namaPengguna(entri.oleh) : "Pengguna"} ·{" "}
                      {waktu(entri.waktu)}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      · {formatUkuranBerkas(entri.lampiran.ukuran)}
                      {selisih ? ` (${selisih})` : ""}
                    </span>
                  </div>
                  {entri.catatanVersi && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Catatan: {entri.catatanVersi}
                    </p>
                  )}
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
  onUnggahVersi,
}: {
  daftar: Lampiran[];
  kiriman: string;
  singkat?: boolean;
  riwayat?: RiwayatLampiran[];
  versiPerId?: Map<string, InfoVersiLampiran>;
  namaPengguna?: (uid: string) => string;
  onUnggahVersi?: (
    grupVersi: string,
    lampiran: Lampiran,
    catatan?: string,
  ) => Promise<void>;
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
    const pertamaGambar = daftarEfektif.find(
      (l) => adalahGambar(l) && l.ukuran <= BATAS_PRATINJAU_DOKUMEN,
    );
    const pertamaDokumen = !pertamaGambar
      ? daftarEfektif.find(
          (l) =>
            l.ukuran <= BATAS_PRATINJAU_DOKUMEN &&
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
                  riwayat={riwayat}
                  namaPengguna={namaPengguna}
                  onUnggahVersi={onUnggahVersi}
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

/** Mengunggah berkas besar (> 3,5 MB hingga 100 MB) bertahap langsung ke Google Drive. */
async function unggahBertahapDrive(
  berkas: File,
  onProgres: (persen: number) => void,
): Promise<Lampiran> {
  const jenis = berkas.type || "application/octet-stream";
  onProgres(2);
  const { urlUnggah } = await minta<{ urlUnggah: string }>(
    "/api/senin/lampiran/sesi",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: berkas.name.trim(),
        jenis,
        ukuran: berkas.size,
      }),
    },
  );

  const total = berkas.size;
  let offset = 0;
  let idDrive = "";

  while (offset < total) {
    const akhir = Math.min(offset + UKURAN_POTONGAN_RESUMABLE, total) - 1;
    const potongan = berkas.slice(offset, akhir + 1);
    const rentang = `bytes ${offset}-${akhir}/${total}`;

    let selesaiPotongan = false;
    for (let coba = 1; coba <= 3; coba++) {
      try {
        const res = await fetch(urlUnggah, {
          method: "PUT",
          headers: {
            "Content-Type": jenis,
            "Content-Range": rentang,
          },
          body: potongan,
        });
        if (res.status === 308) {
          selesaiPotongan = true;
          break;
        }
        if (res.ok) {
          const data = (await res.json().catch(() => null)) as {
            id?: string;
          } | null;
          if (!data?.id) {
            throw new Error("Respons unggahan Google Drive tidak lengkap.");
          }
          idDrive = data.id;
          selesaiPotongan = true;
          break;
        }
        if (res.status < 500 && res.status !== 429) {
          throw new Error("Unggahan ke Google Drive ditolak.");
        }
      } catch (e) {
        if (coba === 3) {
          throw e instanceof Error
            ? e
            : new Error("Koneksi terputus saat mengunggah ke Google Drive.");
        }
      }
      await new Promise((r) => setTimeout(r, coba * 800));
    }
    if (!selesaiPotongan) {
      throw new Error("Gagal menyelesaikan unggahan ke Google Drive.");
    }
    offset = akhir + 1;
    onProgres(Math.min(95, Math.round((offset / total) * 95)));
  }

  if (!idDrive) {
    throw new Error("ID berkas Google Drive tidak diterima.");
  }

  const tersimpan = await minta<Lampiran>("/api/senin/lampiran/sesi", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id_drive: idDrive,
      nama: berkas.name.trim(),
      jenis,
    }),
  });
  onProgres(100);
  return tersimpan;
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
  const [progres, setProgres] = useState<Record<number, number>>({});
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
        // Untuk berkas > 25 MB, hindari hashing penuh di peramban agar UI tetap responsif.
        const sidik =
          item.size <= 25 * 1024 * 1024
            ? await hitungSidikBerkas(item)
            : undefined;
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
    if (baru.some((f) => !f.size || f.size > MAKS_UKURAN_LAMPIRAN)) {
      setGalat("Pilih berkas yang tidak kosong dan berukuran maksimal 100 MB.");
      return;
    }
    if (tempel) baru.forEach((item) => tempelan.current.add(item));
    setGalat("");
    atur([...daftar, ...baru]);
  }

  async function unggah() {
    const hasil: Lampiran[] = [];
    setProgres({});
    try {
      for (let i = 0; i < daftar.length; i++) {
        const item = daftar[i];
        if ("id" in item) {
          hasil.push(item);
          continue;
        }
        let data = berhasil.current.get(item);
        if (!data) {
          const catat = (persen: number) =>
            setProgres((prev) => ({ ...prev, [i]: persen }));
          data = await unggahSatuBerkas(
            item,
            catat,
            tempelan.current.has(item),
          );
          berhasil.current.set(item, data);
        } else {
          setProgres((prev) => ({ ...prev, [i]: 100 }));
        }
        hasil.push(data);
      }
      return hasil;
    } finally {
      setProgres({});
    }
  }

  return {
    daftar,
    atur,
    tambah,
    unggah,
    galat,
    setGalat,
    progres,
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
  const { daftar, atur, tambah, galat, setGalat, statusVersi, progres } =
    berkas;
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
          Tempel gambar atau seret berkas · Maks. 100 MB per berkas
        </span>
      </div>
      {galat && (
        <p role="alert" className="text-rose-700 dark:text-rose-300">
          {galat}
        </p>
      )}
      {daftar.map((item, i) => {
        const nama = "nama" in item ? item.nama : item.name;
        const ukuran = "ukuran" in item ? item.ukuran : item.size;
        const info = statusVersi[i];
        const persen = progres[i];
        return (
          <div
            className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800/60"
            key={i}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="truncate font-medium">{nama}</span>
                <span className={redup}>· {formatUkuranBerkas(ukuran)}</span>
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
              <div className="flex items-center gap-2">
                {typeof persen === "number" && (
                  <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                    {persen}%
                  </span>
                )}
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
            </div>
            {typeof persen === "number" && (
              <div
                role="progressbar"
                aria-label={`Progres unggah ${nama}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={persen}
                className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
              >
                <div
                  className="h-full rounded-full bg-indigo-600 transition-[width] duration-200 dark:bg-indigo-400"
                  style={{ width: `${persen}%` }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
