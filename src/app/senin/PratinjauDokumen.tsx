"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  DocumentIcon,
  TutupIcon,
  UnduhIcon,
} from "@/components/icons/ContentIcons";
import ModalFormShell from "@/components/ModalFormShell";
import type { Lampiran } from "@/lib/senin";
import {
  ambilBufferLampiran,
  ambilThumbnailDokumen,
  BATAS_PRATINJAU_DOKUMEN,
  deteksiKategoriPratinjau,
  labelKategori,
  renderHalamanPdfKeDataUrl,
  uraiDocx,
  uraiPptx,
  uraiTeks,
  uraiXlsx,
  type HasilDocx,
  type HasilPdfHalaman,
  type HasilPptx,
  type HasilTeks,
  type HasilXlsx,
  type KategoriPratinjau,
  type RingkasanThumbnail,
} from "@/lib/pratinjau-dokumen";
import { formatUkuranBerkas, type InfoVersiLampiran } from "@/lib/versi-lampiran";
import { redup, tombol } from "./bersama";

const warnaBadge: Record<KategoriPratinjau, string> = {
  gambar: "bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white",
  pdf: "bg-rose-600 text-white dark:bg-rose-500 dark:text-white",
  docx: "bg-sky-600 text-white dark:bg-sky-500 dark:text-white",
  xlsx: "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-white",
  pptx: "bg-amber-600 text-white dark:bg-amber-500 dark:text-white",
  teks: "bg-slate-600 text-white dark:bg-slate-500 dark:text-white",
  lainnya: "bg-slate-600 text-white dark:bg-slate-500 dark:text-white",
};

/** Thumbnail pratinjau ringan untuk dokumen PDF, Word, Excel, PowerPoint, dan teks. */
export function ThumbnailDokumen({
  url,
  kategori,
  nama,
  ringkas = false,
}: {
  url: string;
  kategori: KategoriPratinjau;
  nama: string;
  ringkas?: boolean;
}) {
  const wadahRef = useRef<HTMLSpanElement>(null);
  const [terlihat, setTerlihat] = useState(
    () => typeof IntersectionObserver === "undefined",
  );
  const kunciAktif = `${kategori}:${url}`;
  const [keadaan, setKeadaan] = useState<{
    kunci: string;
    hasil: RingkasanThumbnail | null;
    gagal: boolean;
  }>({ kunci: "", hasil: null, gagal: false });

  useEffect(() => {
    if (terlihat) return;
    const elemen = wadahRef.current;
    if (!elemen || typeof IntersectionObserver === "undefined") return;
    const pengamat = new IntersectionObserver(
      (entri) => {
        if (entri.some((e) => e.isIntersecting)) {
          setTerlihat(true);
          pengamat.disconnect();
        }
      },
      { rootMargin: "120px" },
    );
    pengamat.observe(elemen);
    return () => pengamat.disconnect();
  }, [terlihat]);

  useEffect(() => {
    if (!terlihat) return;
    let aktif = true;
    ambilThumbnailDokumen(url, kategori)
      .then((data) => {
        if (aktif) setKeadaan({ kunci: kunciAktif, hasil: data, gagal: false });
      })
      .catch(() => {
        if (aktif) setKeadaan({ kunci: kunciAktif, hasil: null, gagal: true });
      });
    return () => {
      aktif = false;
    };
  }, [terlihat, url, kategori, kunciAktif]);

  const hasil = keadaan.kunci === kunciAktif ? keadaan.hasil : null;
  const gagal = keadaan.kunci === kunciAktif ? keadaan.gagal : false;

  const tinggi = ringkas ? "max-h-36" : "max-h-44";

  return (
    <span
      ref={wadahRef}
      className="block overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80"
    >
      <span className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white/80 px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900/70">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <span
            className={
              "shrink-0 rounded px-1.5 py-0.5 text-xs font-bold uppercase " +
              warnaBadge[kategori]
            }
          >
            {labelKategori(kategori)}
          </span>
          <span className="truncate font-medium text-slate-700 dark:text-slate-200">
            {nama}
          </span>
        </span>
        {hasil && "keterangan" in hasil && hasil.keterangan && (
          <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
            {hasil.keterangan}
          </span>
        )}
      </span>

      <span className={"block overflow-hidden p-2.5 " + tinggi}>
        {!hasil && !gagal && (
          <span className="flex items-center gap-2 py-3 text-sm text-slate-500 dark:text-slate-400">
            <DocumentIcon size={16} />
            Memuat pratinjau…
          </span>
        )}
        {gagal && (
          <span className="flex items-center gap-2 py-3 text-sm text-slate-500 dark:text-slate-400">
            <DocumentIcon size={16} />
            Klik untuk membuka atau mengunduh berkas.
          </span>
        )}
        {hasil?.tipe === "gambar" && (
          <Image
            src={hasil.dataUrl}
            alt={`Pratinjau ${nama}`}
            width={480}
            height={270}
            unoptimized
            className="mx-auto max-h-32 w-full rounded object-contain bg-white dark:bg-slate-900"
          />
        )}
        {hasil?.tipe === "teks" && (
          <span className="block space-y-1 text-left text-xs leading-snug text-slate-700 dark:text-slate-200">
            {hasil.baris.map((b, i) => (
              <span
                key={i}
                className={
                  "block truncate " + (i === 0 ? "font-semibold" : "opacity-85")
                }
              >
                {b}
              </span>
            ))}
          </span>
        )}
        {hasil?.tipe === "tabel" && (
          <span className="block overflow-hidden rounded border border-slate-200 bg-white text-xs dark:border-slate-700 dark:bg-slate-900">
            {hasil.baris.map((baris, r) => (
              <span
                key={r}
                className={
                  "grid grid-cols-4 border-b border-slate-100 last:border-b-0 dark:border-slate-800 " +
                  (r === 0
                    ? "bg-slate-100 font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                    : "text-slate-700 dark:text-slate-200")
                }
              >
                {[0, 1, 2, 3].map((c) => (
                  <span
                    key={c}
                    className="truncate border-r border-slate-100 px-1.5 py-1 last:border-r-0 dark:border-slate-800"
                  >
                    {baris[c] ?? ""}
                  </span>
                ))}
              </span>
            ))}
          </span>
        )}
        {hasil?.tipe === "kosong" && (
          <span className="flex items-center gap-2 py-3 text-sm text-slate-500 dark:text-slate-400">
            <DocumentIcon size={16} />
            Berkas siap dibuka atau diunduh.
          </span>
        )}
      </span>
    </span>
  );
}

type MuatanPratinjau =
  | { tipe: "gambar" }
  | { tipe: "pdf"; buffer: ArrayBuffer; halaman: HasilPdfHalaman; nomor: number }
  | { tipe: "docx"; data: HasilDocx }
  | { tipe: "xlsx"; data: HasilXlsx }
  | { tipe: "pptx"; data: HasilPptx }
  | { tipe: "teks"; data: HasilTeks }
  | { tipe: "terlalu_besar" }
  | { tipe: "lainnya" };

/** Jendela pratinjau penuh untuk gambar, PDF, Word, Excel/CSV, PowerPoint, dan teks. */
export function ModalPratinjauLampiran({
  lampiran,
  url,
  infoVersi,
  onClose,
}: {
  lampiran: Lampiran;
  url: string;
  infoVersi?: InfoVersiLampiran;
  onClose: () => void;
}) {
  const kategori = deteksiKategoriPratinjau(lampiran.nama, lampiran.jenis);
  const terlaluBesar = lampiran.ukuran > BATAS_PRATINJAU_DOKUMEN;
  const [muatan, setMuatan] = useState<MuatanPratinjau | null>(() =>
    terlaluBesar
      ? { tipe: "terlalu_besar" }
      : kategori === "gambar"
        ? { tipe: "gambar" }
        : kategori === "lainnya"
          ? { tipe: "lainnya" }
          : null,
  );
  const [memuat, setMemuat] = useState(
    !terlaluBesar && kategori !== "gambar" && kategori !== "lainnya",
  );
  const [galat, setGalat] = useState("");
  const [lembarAktif, setLembarAktif] = useState(0);
  const [pindahHalaman, setPindahHalaman] = useState(false);

  useEffect(() => {
    if (terlaluBesar || kategori === "gambar" || kategori === "lainnya") return;
    let aktif = true;
    setMemuat(true);
    setGalat("");
    (async () => {
      const buffer = await ambilBufferLampiran(url);
      if (!aktif) return;
      if (kategori === "pdf") {
        const halaman = await renderHalamanPdfKeDataUrl(buffer, 1, 1.35);
        if (aktif) setMuatan({ tipe: "pdf", buffer, halaman, nomor: 1 });
      } else if (kategori === "docx") {
        const data = await uraiDocx(buffer);
        if (aktif) setMuatan({ tipe: "docx", data });
      } else if (kategori === "xlsx") {
        const data = await uraiXlsx(buffer);
        if (aktif) setMuatan({ tipe: "xlsx", data });
      } else if (kategori === "pptx") {
        const data = await uraiPptx(buffer);
        if (aktif) setMuatan({ tipe: "pptx", data });
      } else if (kategori === "teks") {
        const data = uraiTeks(buffer);
        if (aktif) setMuatan({ tipe: "teks", data });
      }
    })()
      .catch(() => {
        if (aktif)
          setGalat(
            "Pratinjau tidak dapat ditampilkan untuk berkas ini. Gunakan tombol Unduh untuk membukanya.",
          );
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [url, kategori, terlaluBesar]);

  async function bukaHalamanPdf(nomorBaru: number) {
    if (muatan?.tipe !== "pdf" || pindahHalaman) return;
    setPindahHalaman(true);
    try {
      const halaman = await renderHalamanPdfKeDataUrl(
        muatan.buffer,
        nomorBaru,
        1.35,
      );
      setMuatan({ ...muatan, halaman, nomor: nomorBaru });
    } catch {
      setGalat("Gagal memuat halaman PDF.");
    } finally {
      setPindahHalaman(false);
    }
  }

  return (
    <ModalFormShell
      open
      maxWidthClass="max-w-4xl"
      onClose={onClose}
      header={
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6 dark:border-slate-700">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={
                "shrink-0 rounded-md px-2 py-0.5 text-xs font-bold uppercase " +
                warnaBadge[kategori]
              }
            >
              {labelKategori(kategori)}
            </span>
            <h2 className="truncate text-lg font-bold text-slate-900 dark:text-slate-100">
              {lampiran.nama}
            </h2>
            {infoVersi && infoVersi.jumlahVersi > 1 && (
              <span className="shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white dark:bg-indigo-500 dark:text-white">
                v{infoVersi.versi}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Tutup pratinjau"
          >
            <TutupIcon size={20} />
          </button>
        </header>
      }
      footer={
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:px-6 dark:border-slate-700">
          <span className={redup}>
            {formatUkuranBerkas(lampiran.ukuran)}
            {infoVersi && infoVersi.jumlahVersi > 1
              ? ` · Versi ${infoVersi.versi} dari ${infoVersi.jumlahVersi}`
              : ""}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={url}
              download={lampiran.nama}
              target="_blank"
              rel="noopener noreferrer"
              className={tombol}
            >
              <UnduhIcon size={18} />
              Unduh
            </a>
            <button type="button" className={tombol} onClick={onClose}>
              Tutup
            </button>
          </div>
        </footer>
      }
    >
      <div className="space-y-4 p-4 sm:p-6 text-slate-800 dark:text-slate-100">
        {memuat && (
          <p
            role="status"
            className="py-10 text-center text-base text-slate-600 dark:text-slate-300"
          >
            Memuat pratinjau berkas…
          </p>
        )}
        {galat && (
          <p
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-base text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
          >
            {galat}
          </p>
        )}

        {muatan?.tipe === "gambar" && (
          <div className="flex justify-center rounded-xl bg-slate-100 p-2 dark:bg-slate-950">
            <Image
              src={url}
              alt={lampiran.nama}
              width={1200}
              height={900}
              unoptimized
              className="max-h-[70vh] w-auto rounded-lg object-contain"
            />
          </div>
        )}

        {muatan?.tipe === "pdf" && (
          <div className="space-y-3">
            {muatan.halaman.jumlahHalaman > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={pindahHalaman || muatan.nomor <= 1}
                  className={tombol}
                  onClick={() => bukaHalamanPdf(muatan.nomor - 1)}
                >
                  Sebelumnya
                </button>
                <span className="text-base font-semibold">
                  Halaman {muatan.nomor} dari {muatan.halaman.jumlahHalaman}
                </span>
                <button
                  type="button"
                  disabled={
                    pindahHalaman ||
                    muatan.nomor >= muatan.halaman.jumlahHalaman
                  }
                  className={tombol}
                  onClick={() => bukaHalamanPdf(muatan.nomor + 1)}
                >
                  Berikutnya
                </button>
              </div>
            )}
            <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-700 dark:bg-slate-950">
              <Image
                src={muatan.halaman.dataUrl}
                alt={`${lampiran.nama} halaman ${muatan.nomor}`}
                width={muatan.halaman.lebar}
                height={muatan.halaman.tinggi}
                unoptimized
                className="max-h-[68vh] w-auto rounded bg-white shadow"
              />
            </div>
          </div>
        )}

        {muatan?.tipe === "docx" && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
            {muatan.data.blok.length === 0 ? (
              <p className={redup}>
                Dokumen tidak memiliki teks yang dapat dipratinjau.
              </p>
            ) : (
              muatan.data.blok.map((b, i) => {
                if (b.tipe === "judul") {
                  const kelas =
                    b.tingkat === 1
                      ? "text-2xl font-bold"
                      : b.tingkat === 2
                        ? "text-xl font-bold"
                        : "text-lg font-semibold";
                  return (
                    <p key={i} className={kelas}>
                      {b.teks}
                    </p>
                  );
                }
                if (b.tipe === "paragraf") {
                  return (
                    <p key={i} className="text-base leading-relaxed">
                      {b.teks}
                    </p>
                  );
                }
                if (b.tipe === "gambar") {
                  return (
                    <Image
                      key={i}
                      src={b.dataUrl}
                      alt={`Gambar dokumen ${i + 1}`}
                      width={720}
                      height={480}
                      unoptimized
                      className="max-h-96 w-auto rounded-lg object-contain"
                    />
                  );
                }
                return (
                  <div key={i} className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <tbody>
                        {b.baris.map((baris, r) => (
                          <tr
                            key={r}
                            className="border-b border-slate-200 dark:border-slate-700"
                          >
                            {baris.map((sel, c) => (
                              <td
                                key={c}
                                className="border border-slate-200 px-2.5 py-1.5 dark:border-slate-700"
                              >
                                {sel}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })
            )}
          </div>
        )}

        {muatan?.tipe === "xlsx" && (
          <div className="space-y-3">
            {muatan.data.lembar.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {muatan.data.lembar.map((l, idx) => (
                  <button
                    key={l.nama}
                    type="button"
                    onClick={() => setLembarAktif(idx)}
                    className={
                      "rounded-lg px-3 py-1.5 text-sm font-semibold " +
                      (idx === lembarAktif
                        ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-white"
                        : "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200")
                    }
                  >
                    {l.nama}
                  </button>
                ))}
              </div>
            )}
            {(() => {
              const aktif = muatan.data.lembar[lembarAktif];
              if (!aktif || aktif.baris.length === 0) {
                return <p className={redup}>Lembar kerja kosong.</p>;
              }
              return (
                <>
                  <div className="max-h-[60vh] overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full border-collapse text-left text-sm">
                      <tbody>
                        {aktif.baris.map((baris, r) => (
                          <tr
                            key={r}
                            className={
                              r === 0
                                ? "bg-slate-100 font-semibold dark:bg-slate-800"
                                : "odd:bg-white even:bg-slate-50/70 dark:odd:bg-slate-900 dark:even:bg-slate-800/40"
                            }
                          >
                            {baris.map((sel, c) => (
                              <td
                                key={c}
                                className="whitespace-nowrap border border-slate-200 px-2.5 py-1.5 dark:border-slate-700"
                              >
                                {sel}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {aktif.terpotong && (
                    <p className={redup}>
                      Menampilkan 200 baris pertama. Unduh berkas untuk melihat
                      seluruh data.
                    </p>
                  )}
                </>
              );
            })()}
          </div>
        )}

        {muatan?.tipe === "pptx" && (
          <div className="space-y-4">
            <p className={redup}>
              Pratinjau cepat isi slide ({muatan.data.slide.length} slide).
              Unduh berkas untuk tata letak PowerPoint lengkap.
            </p>
            {muatan.data.slide.map((s) => (
              <section
                key={s.nomor}
                className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold">{s.judul}</h3>
                  <span className="shrink-0 rounded-full bg-amber-600 px-2.5 py-0.5 text-xs font-bold text-white dark:bg-amber-500 dark:text-white">
                    Slide {s.nomor}
                  </span>
                </div>
                {s.butir.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 text-base">
                    {s.butir.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
                {s.gambar.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    {s.gambar.map((src, i) => (
                      <Image
                        key={i}
                        src={src}
                        alt={`Gambar slide ${s.nomor}`}
                        width={480}
                        height={320}
                        unoptimized
                        className="max-h-56 w-auto rounded-lg object-contain"
                      />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}

        {muatan?.tipe === "teks" && (
          <div className="space-y-2">
            <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
              {muatan.data.teks}
            </pre>
            {muatan.data.terpotong && (
              <p className={redup}>
                Isi berkas dipotong sebagian. Unduh berkas untuk melihat
                seluruhnya.
              </p>
            )}
          </div>
        )}

        {muatan?.tipe === "terlalu_besar" && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-800/70">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Berkas berukuran {formatUkuranBerkas(lampiran.ukuran)} (&gt; 15 MB)
            </p>
            <p className={redup}>
              Pratinjau otomatis dibatasi hingga 15 MB agar papan tetap cepat.
              Klik tombol <strong>Unduh</strong> di bawah untuk membuka berkas
              ini.
            </p>
          </div>
        )}

        {muatan?.tipe === "lainnya" && (
          <p className="py-6 text-center text-base text-slate-600 dark:text-slate-300">
            Jenis berkas ini belum memiliki pratinjau langsung. Gunakan tombol
            Unduh di bawah untuk membukanya.
          </p>
        )}
      </div>
    </ModalFormShell>
  );
}
