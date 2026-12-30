import { useMemo, useState } from "react";
import type { Kiriman, Papan } from "@/lib/senin";
import {
  kelompokkanVersiLampiran,
  susunRiwayatLampiranDariKiriman,
} from "@/lib/versi-lampiran";
import { menyebutPengguna } from "@/lib/sebutan-senin";
import {
  CalendarIcon,
  PencilIcon,
  PersonIcon,
  PinIcon,
  TrashIcon,
} from "@/components/icons/ContentIcons";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import { KotakTeksSebutan, TeksSebutan } from "./Sebutan";
import {
  type Dialog,
  gayaWarnaKartu,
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
  return (
    <span className="flex items-center gap-2">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-base font-semibold text-indigo-800 dark:bg-indigo-900 dark:text-indigo-100">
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
      {!!k.tugas.length && (
        <span className={"flex items-center gap-1.5 " + redup}>
          <PersonIcon size={14} className="shrink-0" />
          <span>
            Penanggung jawab:{" "}
            {k.tugas.map((id) => nama(papan, id)).join(", ")}
          </span>
        </span>
      )}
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
  sematkan,
}: Konten & { buka: () => void; sematkan?: () => void }) {
  const riwayat = useMemo(() => susunRiwayatLampiranDariKiriman(k), [k]);
  const disebut = useMemo(
    () =>
      menyebutPengguna(k.isi, papan.uid, papan.pengguna) ||
      k.komentar.some((c) => menyebutPengguna(c.isi, papan.uid, papan.pengguna)),
    [k.isi, k.komentar, papan.uid, papan.pengguna],
  );
  const pengelola = papan.admin || papan.uid === k.pembuat;
  const gaya = gayaWarnaKartu(k.warna);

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
          onClick={sematkan}
          aria-pressed={k.semat}
          aria-label={k.semat ? "Lepas sematan" : "Sematkan postingan"}
          title={k.semat ? "Lepas sematan" : "Sematkan postingan"}
          className={
            "absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-lg border transition " +
            (k.semat
              ? "border-indigo-500 bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 dark:border-indigo-400 dark:bg-indigo-500 dark:text-white dark:hover:bg-indigo-600"
              : "border-slate-200/80 bg-white/80 text-slate-500 hover:bg-slate-100 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-300")
          }
        >
          <PinIcon size={15} terisi={k.semat} />
        </button>
      )}
      <button
        type="button"
        onClick={buka}
        className="block w-full space-y-2.5 p-4 text-left"
      >
        <span className={pengelola && !k.arsip && sematkan ? "block pr-10" : "block"}>
          <Identitas papan={papan} k={k} />
        </span>
        {disebut && (
          <span className="inline-block rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white dark:bg-indigo-500 dark:text-white">
            @ Kamu disebut
          </span>
        )}
        {k.judul && (
          <span className="block line-clamp-3 text-xl font-bold">{k.judul}</span>
        )}
        {k.isi && (
          <span className="block line-clamp-6 whitespace-pre-wrap text-base">
            <TeksSebutan
              teks={k.isi}
              anggota={papan.pengguna}
              uidAktif={papan.uid}
            />
          </span>
        )}
        <Pratinjau kiriman={k.id} daftar={k.lampiran} riwayat={riwayat} singkat />
        {!!k.daftar.length && (
          <span className="block space-y-1 text-sm">
            {k.daftar.slice(0, 4).map((b, i) => (
              <span key={i} className="flex items-center gap-2">
                <span
                  className={
                    "size-3.5 shrink-0 rounded border " +
                    (k.centang[i]
                      ? "border-emerald-600 bg-emerald-600 dark:border-emerald-400 dark:bg-emerald-400"
                      : "border-slate-400 dark:border-slate-500")
                  }
                />
                <span
                  className={
                    "truncate " + (k.centang[i] ? "line-through opacity-65" : "")
                  }
                >
                  {b}
                </span>
              </span>
            ))}
          </span>
        )}
        {!!k.pilihan.length && (
          <span className={"block " + redup}>
            {k.pilihan.length} pilihan · {Object.keys(k.dipilih).length} suara
          </span>
        )}
        <Ringkasan papan={papan} k={k} />
        <span className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2.5 dark:border-white/15">
          <span className={redup}>{k.komentar.length} komentar</span>
          {k.tugas.length ||
          k.daftar.length ||
          k.tenggat ||
          k.status !== "Belum Dimulai" ? (
            <span
              className={
                "rounded-lg px-2 py-0.5 text-sm font-semibold " +
                status[k.status]
              }
            >
              {k.status}
            </span>
          ) : null}
        </span>
      </button>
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
  const pengelola = papan.admin || papan.uid === k.pembuat;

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
            {!k.arsip && (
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
        <Pratinjau
          kiriman={k.id}
          daftar={k.lampiran}
          riwayat={riwayat}
          namaPengguna={(uid) => nama(papan, uid)}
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
                    disabled={k.arsip}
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
                  disabled={k.arsip}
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
          {!k.arsip && (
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
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
          {!k.arsip && (pengelola || k.bersama) && (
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
        {!k.arsip && (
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
