import { useEffect, useMemo, useRef, useState } from "react";
import type { Aksi, Kiriman, Papan, Prioritas, Saluran } from "@/lib/senin";
import {
  LABEL_PRIORITAS,
  labelPrioritas,
  labelSaluran,
} from "@/lib/senin-skenario";
import {
  kelompokkanVersiLampiran,
  susunRiwayatLampiranDariKiriman,
} from "@/lib/versi-lampiran";
import { menyebutPengguna, warnaAkun } from "@/lib/sebutan-senin";
import {
  CalendarIcon,
  CheckIcon,
  CopyIcon,
  PencilIcon,
  PersonIcon,
  PinIcon,
  TrashIcon,
} from "@/components/icons/ContentIcons";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import { KotakTeksSebutan, TeksSebutan } from "./Sebutan";
import {
  type Dialog,
  type Kirim,
  gayaPrioritas,
  gayaSaluran,
  gayaWarnaKartu,
  IkonSaluran,
  Jendela,
  judulRuang,
  kolom,
  nama,
  redup,
  tombol,
  utama,
  useSimpan,
  waktu,
} from "./bersama";
import { Pratinjau, Unggah, useLampiran } from "./Lampiran";

const DAFTAR_PRIORITAS: readonly Prioritas[] = [
  "normal",
  "segera",
  "mendesak",
];

const status = {
  "Belum Dimulai":
    "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-100",
  Dikerjakan: "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-100",
  Menunggu:
    "bg-orange-100 text-orange-900 dark:bg-orange-900 dark:text-orange-100",
  Selesai:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
};
type Konten = { papan: Papan; k: Kiriman };

function Identitas({ papan, k }: Konten) {
  const ruang = papan.ruang.find((r) => r.id === k.ruang);
  const orang = nama(papan, k.pembuat);
  const tema = warnaAkun(k.pembuat, papan.pengguna);
  return (
    <span className="flex items-center gap-2">
      <span
        className={
          "grid size-9 shrink-0 place-items-center rounded-full text-base font-semibold " +
          tema.avatar
        }
      >
        {orang[0].toUpperCase()}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-base font-semibold">{orang}</span>
        <span className={"block truncate " + redup}>
          {waktu(k.waktu)} · {ruang && judulRuang(ruang)}
        </span>
      </span>
      {k.baru && (
        <span className="ml-auto rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white dark:bg-indigo-500 dark:text-white">
          Baru
        </span>
      )}
    </span>
  );
}

/** Merender deret lencana penerima tugas dengan warna unik per akun. */
function DaftarPenerimaTugas({
  papan,
  ids,
}: {
  papan: Papan;
  ids: string[];
}) {
  return (
    <span className={"flex flex-wrap items-center gap-1.5 " + redup}>
      <PersonIcon size={14} className="shrink-0" />
      <span>Untuk:</span>
      {ids.map((uid) => {
        const tema = warnaAkun(uid, papan.pengguna);
        const saya = uid === papan.uid;
        return (
          <span
            key={uid}
            data-penerima-akun={tema.kunci}
            className={
              "inline-flex items-center rounded-full px-2 py-0.5 text-xs " +
              (saya ? "font-extrabold " + tema.sebutanSaya : "font-semibold " + tema.sebutanLain)
            }
          >
            {nama(papan, uid)}
          </span>
        );
      })}
    </span>
  );
}

/** Menampilkan deret lencana sebutan, saluran masuk, dan prioritas postingan. */
function LencanaKiriman({
  saluran,
  prioritas,
  disebut = false,
  gayaSebutanSaya,
}: {
  saluran?: Saluran;
  prioritas?: Prioritas;
  disebut?: boolean;
  gayaSebutanSaya?: string;
}) {
  const tingkat = prioritas ?? "normal";
  const tampilPrioritas = tingkat !== "normal";
  if (!disebut && !saluran && !tampilPrioritas) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {disebut && (
        <span
          className={
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-extrabold " +
            (gayaSebutanSaya ??
              "bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white")
          }
        >
          @ Kamu disebut
        </span>
      )}
      {saluran && (
        <span
          className={
            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold " +
            gayaSaluran(saluran)
          }
        >
          <IkonSaluran saluran={saluran} size={13} />
          <span>{labelSaluran(saluran)}</span>
        </span>
      )}
      {tampilPrioritas && (
        <span
          className={
            "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold " +
            gayaPrioritas(tingkat)
          }
        >
          {labelPrioritas(tingkat)}
        </span>
      )}
    </div>
  );
}

/** Menampilkan info pelanggan/kontak dengan tombol salin satu klik. */
function InfoKontak({
  kontakNama,
  kontakInfo,
}: {
  kontakNama?: string;
  kontakInfo?: string;
}) {
  const [tersalin, setTersalin] = useState(false);
  const mountedRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!kontakNama && !kontakInfo) return null;

  async function salin() {
    const teks = kontakInfo || kontakNama || "";
    if (!teks) return;
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(teks);
      if (!mountedRef.current) return;
      setTersalin(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (mountedRef.current) setTersalin(false);
      }, 2000);
    } catch {
      // Abaikan bila peramban menolak akses papan klip.
    }
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white/75 px-3 py-2 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100">
      <div className="min-w-0 select-text">
        {kontakNama && (
          <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
            {kontakNama}
          </p>
        )}
        {kontakInfo && (
          <p className="truncate text-slate-600 dark:text-slate-300">
            {kontakInfo}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => void salin()}
        aria-label="Salin info kontak"
        title="Salin info kontak"
        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
      >
        {tersalin ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
        <span>{tersalin ? "Tersalin" : "Salin"}</span>
      </button>
    </div>
  );
}

function Ringkasan({ papan, k }: Konten) {
  const jumlah = k.daftar.filter((_, i) => k.centang[i]).length;
  return (
    <span className="block space-y-1.5">
      {!!k.daftar.length && (
        <span className="flex items-center gap-2">
          <span className="h-1.5 flex-1 overflow-hidden rounded bg-black/10 dark:bg-white/20">
            <span
              className="block h-full bg-emerald-600 dark:bg-emerald-400"
              style={{ width: (100 * jumlah) / k.daftar.length + "%" }}
            />
          </span>
          <span className={redup}>
            {jumlah}/{k.daftar.length} selesai
          </span>
        </span>
      )}
      {!!k.tugas.length && <DaftarPenerimaTugas papan={papan} ids={k.tugas} />}
      {k.tenggat && (
        <span className={"flex items-center gap-1.5 " + redup}>
          <CalendarIcon size={14} className="shrink-0" />
          {new Date(k.tenggat + "T00:00:00").toLocaleDateString("id-ID", {
            dateStyle: "long",
          })}
        </span>
      )}
    </span>
  );
}

export function Kartu({
  papan,
  k,
  buka,
  kirim,
  sematkan,
  onGalat,
}: Konten & {
  buka: () => void;
  kirim: Kirim;
  sematkan?: () => void | Promise<void>;
  onGalat?: (pesan: string) => void;
}) {
  const [sibuk, setSibuk] = useState(false);
  const [bukaOper, setBukaOper] = useState(false);
  const riwayat = useMemo(() => susunRiwayatLampiranDariKiriman(k), [k]);
  const disebut = useMemo(
    () =>
      menyebutPengguna(k.isi, papan.uid, papan.pengguna) ||
      k.komentar.some((c) => menyebutPengguna(c.isi, papan.uid, papan.pengguna)),
    [k.isi, k.komentar, papan.uid, papan.pengguna],
  );
  const anggotaRuang = useMemo(() => {
    const lokasi = papan.ruang.find((r) => r.id === k.ruang);
    return papan.pengguna.filter(
      (u) => !lokasi?.privat || lokasi.anggota.includes(u.id),
    );
  }, [papan.pengguna, papan.ruang, k.ruang]);
  const tugasAktif = useMemo(
    () => k.tugas.filter((uid) => anggotaRuang.some((a) => a.id === uid)),
    [k.tugas, anggotaRuang],
  );
  const hanyaBaca = Boolean(papan.hanyaBaca);
  const terkunci = k.arsip || hanyaBaca;
  const pengelola = !hanyaBaca && (papan.admin || papan.uid === k.pembuat);
  const gaya = gayaWarnaKartu(k.warna);
  const jumlahSelesai = k.daftar.filter((_, i) => k.centang[i]).length;

  async function jalankan(aksi: Aksi) {
    if (sibuk) return;
    setSibuk(true);
    try {
      await kirim(aksi);
    } catch (e) {
      onGalat?.(
        e instanceof Error ? e.message : "Gagal menyimpan perubahan.",
      );
    } finally {
      setSibuk(false);
    }
  }

  async function ubahSemat() {
    if (sibuk || !sematkan) return;
    setSibuk(true);
    try {
      await sematkan();
    } finally {
      setSibuk(false);
    }
  }

  return (
    <article
      style={gaya.style}
      className={
        "relative mb-4 break-inside-avoid rounded-2xl border text-base shadow-sm transition hover:-translate-y-0.5 hover:shadow-md [overflow-wrap:anywhere] " +
        gaya.className
      }
    >
      {pengelola && !k.arsip && sematkan && (
        <button
          type="button"
          disabled={sibuk}
          onClick={() => void ubahSemat()}
          aria-pressed={k.semat}
          aria-label={k.semat ? "Lepas pin" : "Pin postingan"}
          title={k.semat ? "Lepas pin" : "Pin postingan"}
          className={
            "absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-lg border transition disabled:opacity-50 " +
            (k.semat
              ? "border-indigo-500 bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 dark:border-indigo-400 dark:bg-indigo-500 dark:text-white dark:hover:bg-indigo-600"
              : "border-slate-200/80 bg-white/80 text-slate-500 hover:bg-slate-100 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-300")
          }
        >
          <PinIcon size={15} terisi={k.semat} />
        </button>
      )}
      <div className="space-y-2.5 p-4 text-left">
        {k.judul ? (
          <div className={pengelola && !k.arsip && sematkan ? "pr-10" : ""}>
            <Identitas papan={papan} k={k} />
          </div>
        ) : (
          <button
            type="button"
            onClick={buka}
            className={
              "block w-full text-left transition hover:opacity-85 " +
              (pengelola && !k.arsip && sematkan ? "pr-10" : "")
            }
          >
            <Identitas papan={papan} k={k} />
          </button>
        )}

        <LencanaKiriman
          saluran={k.saluran}
          prioritas={k.prioritas ?? "normal"}
          disebut={disebut}
          gayaSebutanSaya={warnaAkun(papan.uid, papan.pengguna).sebutanSaya}
        />

        {k.judul && (
          <button
            type="button"
            onClick={buka}
            className="block w-full text-left text-xl font-bold leading-snug text-slate-900 hover:underline dark:text-slate-100"
          >
            <span className="line-clamp-3">{k.judul}</span>
          </button>
        )}

        {k.isi && (
          <p className="line-clamp-6 whitespace-pre-wrap text-base text-slate-800 dark:text-slate-100">
            <TeksSebutan
              teks={k.isi}
              anggota={papan.pengguna}
              uidAktif={papan.uid}
            />
          </p>
        )}

        <InfoKontak kontakNama={k.kontakNama} kontakInfo={k.kontakInfo} />

        <Pratinjau kiriman={k.id} daftar={k.lampiran} riwayat={riwayat} singkat />

        {!!k.daftar.length && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded bg-black/10 dark:bg-white/20">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-400"
                  style={{ width: (100 * jumlahSelesai) / k.daftar.length + "%" }}
                />
              </div>
              <span className={redup}>
                {jumlahSelesai}/{k.daftar.length} selesai
              </span>
            </div>
            <div className="space-y-1">
              {k.daftar.slice(0, 5).map((b, i) => {
                const tanda = k.centang[i];
                return (
                  <label
                    key={i}
                    className="flex cursor-pointer items-start gap-2 rounded-lg py-0.5 text-sm text-slate-800 dark:text-slate-100"
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 shrink-0 accent-emerald-600 dark:accent-emerald-400"
                      disabled={terkunci || sibuk}
                      checked={!!tanda}
                      onChange={(e) =>
                        void jalankan({
                          aksi: "centang",
                          id: k.id,
                          indeks: i,
                          nilai: e.target.checked,
                        })
                      }
                    />
                    <span
                      className={
                        "min-w-0 flex-1 " +
                        (tanda ? "line-through opacity-65" : "")
                      }
                    >
                      {b}
                    </span>
                    {tanda && (
                      <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                        {nama(papan, tanda.uid)}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
            {k.daftar.length > 5 && (
              <button
                type="button"
                onClick={buka}
                className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
              >
                +{k.daftar.length - 5} butir lainnya
              </button>
            )}
          </div>
        )}

        {!!k.pilihan.length && (
          <div
            className="space-y-1.5"
            role="group"
            aria-label="Pilihan pemungutan suara"
          >
            {k.pilihan.map((opsi, i) => {
              const dipilihSaya = k.dipilih[papan.uid] === i;
              const jumlahSuara = Object.values(k.dipilih).filter(
                (n) => n === i,
              ).length;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={terkunci || sibuk}
                  aria-pressed={dipilihSaya}
                  onClick={() =>
                    void jalankan({ aksi: "pilih", id: k.id, indeks: i })
                  }
                  className={
                    "flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-sm font-medium transition disabled:opacity-60 " +
                    (dipilihSaya
                      ? "border-indigo-500 bg-indigo-50 text-indigo-900 dark:border-indigo-400 dark:bg-indigo-950/70 dark:text-indigo-100"
                      : "border-slate-200/90 bg-white/80 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:bg-slate-800")
                  }
                >
                  <span className="min-w-0 truncate">{opsi}</span>
                  <span className="shrink-0 text-xs text-slate-600 dark:text-slate-300">
                    {jumlahSuara} suara
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-1.5">
          {k.tugas.length > 0 ? (
            <DaftarPenerimaTugas papan={papan} ids={k.tugas} />
          ) : (
            k.status !== "Selesai" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 bg-slate-100/80 px-2 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
                <PersonIcon size={12} className="shrink-0" />
                Belum diambil
              </span>
            )
          )}
          {k.tenggat && (
            <div className={"flex items-center gap-1.5 " + redup}>
              <CalendarIcon size={14} className="shrink-0" />
              <span>
                {new Date(k.tenggat + "T00:00:00").toLocaleDateString("id-ID", {
                  dateStyle: "long",
                })}
              </span>
            </div>
          )}
        </div>

        {!terkunci && (
          <div className="space-y-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {!k.tugas.includes(papan.uid) && k.status !== "Selesai" && (
                <button
                  type="button"
                  disabled={sibuk}
                  onClick={() =>
                    void jalankan({
                      aksi: "atur",
                      id: k.id,
                      tugas: Array.from(new Set([...tugasAktif, papan.uid])),
                      ...(k.status === "Belum Dimulai"
                        ? { status: "Dikerjakan" }
                        : {}),
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:text-white dark:hover:bg-indigo-600"
                >
                  Ambil &amp; Kerjakan
                </button>
              )}
              {k.tugas.includes(papan.uid) && k.status === "Belum Dimulai" && (
                <button
                  type="button"
                  disabled={sibuk}
                  onClick={() =>
                    void jalankan({
                      aksi: "atur",
                      id: k.id,
                      status: "Dikerjakan",
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-50 dark:bg-sky-500 dark:text-white dark:hover:bg-sky-600"
                >
                  Mulai Kerjakan
                </button>
              )}
              <button
                type="button"
                disabled={sibuk}
                aria-expanded={bukaOper}
                onClick={() => setBukaOper((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                + Oper
              </button>
              <select
                aria-label={`Ubah status ${k.judul || "postingan"}`}
                disabled={sibuk}
                value={k.status}
                onChange={(e) =>
                  void jalankan({
                    aksi: "atur",
                    id: k.id,
                    status: e.target.value as Kiriman["status"],
                  })
                }
                className={
                  "ml-auto max-w-full cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold focus:outline-2 focus:outline-indigo-500 disabled:opacity-60 dark:focus:outline-indigo-400 " +
                  status[k.status]
                }
              >
                {Object.keys(status).map((s) => (
                  <option
                    key={s}
                    value={s}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {s}
                  </option>
                ))}
              </select>
            </div>
            {bukaOper && (
              <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white/90 p-2.5 text-xs dark:border-slate-700 dark:bg-slate-900/80">
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  Pilih penanggung jawab
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {anggotaRuang.map((u) => {
                    const dipilih = k.tugas.includes(u.id);
                    const tema = warnaAkun(u.id, papan.pengguna);
                    return (
                      <label
                        key={u.id}
                        className={
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 font-medium transition " +
                          (dipilih
                            ? tema.chipAktif
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700")
                        }
                      >
                        <input
                          type="checkbox"
                          className="size-3.5 shrink-0"
                          disabled={sibuk}
                          checked={dipilih}
                          onChange={(e) => {
                            const tugasBaru = e.target.checked
                              ? Array.from(new Set([...tugasAktif, u.id]))
                              : tugasAktif.filter((uid) => uid !== u.id);
                            void jalankan({
                              aksi: "atur",
                              id: k.id,
                              tugas: tugasBaru,
                            });
                          }}
                        />
                        <span
                          aria-hidden="true"
                          className={"size-2 shrink-0 rounded-full " + tema.titik}
                        />
                        <span>{u.nama}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2.5 dark:border-white/15">
          <button
            type="button"
            onClick={buka}
            className="text-sm font-medium text-slate-600 hover:text-indigo-700 hover:underline dark:text-slate-300 dark:hover:text-indigo-300"
          >
            {k.komentar.length} komentar · Rincian
          </button>
          {terkunci && (
            <span
              className={
                "rounded-lg px-2 py-0.5 text-xs font-semibold " +
                status[k.status]
              }
            >
              {k.status}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function Rincian({
  k,
  papan,
  tutup,
  kirim,
  sunting,
}: Konten & Dialog & { sunting: () => void }) {
  const { simpan, sibuk, galat } = useSimpan(kirim);
  const [isi, tulis] = useState("");
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
  const [bukaOperPj, setBukaOperPj] = useState(false);
  const riwayat = useMemo(() => susunRiwayatLampiranDariKiriman(k), [k]);
  const { versiPerId } = useMemo(
    () => kelompokkanVersiLampiran(riwayat),
    [riwayat],
  );
  const anggotaRuang = useMemo(() => {
    const lokasi = papan.ruang.find((r) => r.id === k.ruang);
    return papan.pengguna.filter(
      (u) => !lokasi?.privat || lokasi.anggota.includes(u.id),
    );
  }, [papan.pengguna, papan.ruang, k.ruang]);
  const berkas = useLampiran([], riwayat);
  const id = k.id;
  const hanyaBaca = Boolean(papan.hanyaBaca);
  const terkunci = k.arsip || hanyaBaca;
  const pengelola = !hanyaBaca && (papan.admin || papan.uid === k.pembuat);
  const prioritasAktif = k.prioritas ?? "normal";

  function komentar() {
    void simpan(
      async () => ({
        aksi: "komentar",
        isi: isi.trim(),
        id,
        lampiran: await berkas.unggah(),
      }),
      () => {
        tulis("");
        berkas.atur([]);
        berkas.setGalat("");
      },
    );
  }

  return (
    <>
      <Jendela
        judul="Detail Postingan"
        tutup={tutup}
        galat={galat}
        sibuk={sibuk}
        aksi={
          <>
            <button disabled={sibuk} className={tombol} onClick={tutup}>
              Tutup
            </button>
            {!terkunci && (
              <button
                className={utama}
                disabled={sibuk || (!isi.trim() && !berkas.daftar.length)}
                onClick={komentar}
              >
                {sibuk ? "Menyimpan…" : "Kirim Komentar"}
              </button>
            )}
          </>
        }
      >
        <Identitas papan={papan} k={k} />
        <LencanaKiriman saluran={k.saluran} prioritas={prioritasAktif} />
        {k.judul && <h3 className="text-xl font-bold">{k.judul}</h3>}
        {k.isi && (
          <p className="whitespace-pre-wrap">
            <TeksSebutan
              teks={k.isi}
              anggota={papan.pengguna}
              uidAktif={papan.uid}
            />
          </p>
        )}
        <InfoKontak kontakNama={k.kontakNama} kontakInfo={k.kontakInfo} />
        <Pratinjau
          kiriman={k.id}
          daftar={k.lampiran}
          riwayat={riwayat}
          namaPengguna={(uid) => nama(papan, uid)}
          onUnggahVersi={
            terkunci
              ? undefined
              : async (grupVersi, lampiran, catatan) => {
                  await kirim({
                    aksi: "versi_lampiran",
                    id,
                    grupVersi,
                    lampiran,
                    ...(catatan ? { catatan } : {}),
                  });
                }
          }
        />
        {!!k.daftar.length && (
          <div>
            {k.daftar.map((b, indeks) => {
              const tanda = k.centang[indeks];
              return (
                <label key={indeks} className="flex items-center gap-3 py-1.5">
                  <input
                    className="size-4 shrink-0"
                    type="checkbox"
                    disabled={terkunci}
                    checked={!!tanda}
                    onChange={(e) =>
                      simpan({
                        aksi: "centang",
                        id,
                        indeks,
                        nilai: e.target.checked,
                      })
                    }
                  />
                  <span className={tanda ? "line-through" : ""}>{b}</span>
                  {tanda && (
                    <span className={"ml-auto text-right " + redup}>
                      {nama(papan, tanda.uid)} · {waktu(tanda.waktu)}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        )}
        {!!k.pilihan.length && (
          <fieldset>
            <legend className="font-semibold">Pilih satu</legend>
            {k.pilihan.map((b, indeks) => (
              <label key={indeks} className="flex items-center gap-3 py-1.5">
                <input
                  type="radio"
                  name="pilihan"
                  disabled={terkunci}
                  checked={k.dipilih[papan.uid] === indeks}
                  onChange={() => simpan({ aksi: "pilih", id, indeks })}
                />
                {b}
                <span className={"ml-auto shrink-0 " + redup}>
                  {Object.values(k.dipilih).filter((n) => n === indeks).length}{" "}
                  suara
                </span>
              </label>
            ))}
          </fieldset>
        )}
        <Ringkasan papan={papan} k={k} />
        <div className="flex flex-wrap items-center gap-2">
          {hanyaBaca && (
            <span
              className={
                "rounded-xl px-3 py-1.5 text-sm font-semibold " +
                status[k.status]
              }
            >
              Status: {k.status}
            </span>
          )}
          {!terkunci && (
            <>
              <select
                aria-label="Status tugas"
                className={
                  "max-w-full rounded-xl px-3 py-2 text-base font-semibold " +
                  status[k.status]
                }
                value={k.status}
                onChange={(e) =>
                  simpan({
                    aksi: "atur",
                    id,
                    status: e.target.value as Kiriman["status"],
                  })
                }
              >
                {Object.keys(status).map((s) => (
                  <option
                    key={s}
                    value={s}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {s}
                  </option>
                ))}
              </select>
              <select
                aria-label="Prioritas tugas"
                className={
                  "max-w-full rounded-xl border px-3 py-2 text-base font-semibold " +
                  gayaPrioritas(prioritasAktif)
                }
                value={prioritasAktif}
                onChange={(e) =>
                  simpan({
                    aksi: "atur",
                    id,
                    prioritas: e.target.value as Prioritas,
                  })
                }
              >
                {DAFTAR_PRIORITAS.map((p) => (
                  <option
                    key={p}
                    value={p}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {LABEL_PRIORITAS[p]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className={tombol}
                aria-expanded={bukaOperPj}
                onClick={() => setBukaOperPj((v) => !v)}
              >
                Oper Penanggung Jawab
              </button>
            </>
          )}
          {!terkunci && (pengelola || k.bersama) && (
            <button type="button" className={tombol} onClick={sunting}>
              <PencilIcon />
              Sunting
            </button>
          )}
          {pengelola && (
            <>
              <button
                type="button"
                className={tombol}
                onClick={() =>
                  simpan({ aksi: "atur", id, arsip: !k.arsip }, tutup)
                }
              >
                {k.arsip ? "Pulihkan" : "Arsipkan"}
              </button>
              <button
                type="button"
                onClick={() => setKonfirmasiHapus(true)}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-base font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
              >
                <TrashIcon size={16} />
                Hapus
              </button>
              {!k.arsip && (
                <label className="flex w-full items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    checked={k.bersama}
                    onChange={() =>
                      simpan({ aksi: "atur", id, bersama: !k.bersama })
                    }
                  />
                  Izinkan penyuntingan bersama
                </label>
              )}
            </>
          )}
        </div>
        {!terkunci && bukaOperPj && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/70">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Oper penanggung jawab
            </p>
            <div className="flex flex-wrap gap-2">
              {anggotaRuang.map((u) => {
                const dipilih = k.tugas.includes(u.id);
                const tema = warnaAkun(u.id, papan.pengguna);
                return (
                  <label
                    key={u.id}
                    className={
                      "inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-semibold transition " +
                      (dipilih
                        ? tema.chipAktif
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800")
                    }
                  >
                    <input
                      type="checkbox"
                      checked={dipilih}
                      onChange={(e) => {
                        const aktifIds = k.tugas.filter((uid) =>
                          anggotaRuang.some((a) => a.id === uid),
                        );
                        const tugasBaru = e.target.checked
                          ? Array.from(new Set([...aktifIds, u.id]))
                          : aktifIds.filter((uid) => uid !== u.id);
                        void simpan({ aksi: "atur", id, tugas: tugasBaru });
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className={"size-2.5 shrink-0 rounded-full " + tema.titik}
                    />
                    <span>{u.nama}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
        <h3 className="border-t border-slate-200 pt-4 text-lg font-bold dark:border-slate-700">
          Komentar ({k.komentar.length})
        </h3>
        {k.komentar.map((c) => (
          <div
            key={c.id}
            className="space-y-1.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-800"
          >
            <strong>{nama(papan, c.uid)}</strong>{" "}
            <span className={redup}>{waktu(c.waktu)}</span>
            {c.isi && (
              <p className="whitespace-pre-wrap">
                <TeksSebutan
                  teks={c.isi}
                  anggota={papan.pengguna}
                  uidAktif={papan.uid}
                />
              </p>
            )}
            <Pratinjau
              kiriman={k.id}
              daftar={c.lampiran}
              versiPerId={versiPerId}
            />
          </div>
        ))}
        {!terkunci && (
          <Unggah berkas={berkas}>
            <KotakTeksSebutan
              ariaLabel="Isi komentar"
              placeholder="Tulis komentar… (ketik @ untuk menyebut)"
              className={kolom}
              rows={2}
              maxLength={12000}
              value={isi}
              onChange={tulis}
              anggota={anggotaRuang}
              semuaAnggota={papan.pengguna}
            />
          </Unggah>
        )}
      </Jendela>

      <DialogKonfirmasi
        show={konfirmasiHapus}
        type="danger"
        title="Hapus Postingan?"
        message="Postingan ini beserta komentar dan daftar lampirannya akan dihapus dari papan dan tidak dapat dipulihkan."
        confirmText="Ya, Hapus"
        cancelText="Batal"
        onCancel={() => setKonfirmasiHapus(false)}
        onConfirm={() => {
          setKonfirmasiHapus(false);
          void simpan({ aksi: "hapus", id }, tutup);
        }}
      />
    </>
  );
}
