import { useMemo, useState } from "react";
import { PlusIcon } from "@/components/icons/ContentIcons";
import {
  LABEL_PRIORITAS,
  SKENARIO_SENIN,
  type SkenarioSenin,
} from "@/lib/senin-skenario";
import { susunRiwayatLampiranDariKiriman } from "@/lib/versi-lampiran";
import {
  adalahHexWarna,
  gayaPrioritas,
  gayaSaluran,
  gayaWarnaKartu,
  IkonSaluran,
  Jendela,
  PilihAnggota,
  type Dialog,
  judulRuang,
  kolom,
  nilaiHexWarna,
  redup,
  tombol,
  utama,
  useSimpan,
  warna,
} from "./bersama";
import { Unggah, useLampiran } from "./Lampiran";
import { KotakTeksSebutan } from "./Sebutan";
import type { Kiriman, Prioritas, Saluran } from "@/lib/senin";

const DAFTAR_PRIORITAS: readonly Prioritas[] = [
  "normal",
  "segera",
  "mendesak",
];

export function BuatRuang({ papan, kirim, tutup }: Dialog) {
  const [nama, beriNama] = useState("");
  const [privat, setPrivat] = useState(false);
  const [anggota, atur] = useState<string[]>([]);
  const { simpan, sibuk, galat } = useSimpan(kirim);
  return (
    <Jendela
      judul="Buat Ruang"
      tutup={tutup}
      sibuk={sibuk}
      galat={galat}
      aksi={
        <>
          <button className={tombol} disabled={sibuk} onClick={tutup}>
            Batal
          </button>
          <button
            disabled={sibuk || !nama.trim()}
            className={utama}
            onClick={() =>
              simpan(
                {
                  aksi: "ruang",
                  nama: nama.trim(),
                  privat,
                  anggota: privat ? anggota : [],
                },
                tutup,
              )
            }
          >
            {sibuk ? "Menyimpan…" : "Buat Ruang"}
          </button>
        </>
      }
    >
      <input
        className={kolom}
        aria-label="Nama ruang"
        placeholder="Nama ruang"
        maxLength={80}
        value={nama}
        onChange={(e) => beriNama(e.target.value)}
      />
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={privat}
          onChange={(e) => setPrivat(e.target.checked)}
        />
        Ruang privat
      </label>
      {privat ? (
        <>
          <p>
            Hanya kamu dan anggota yang dipilih dapat melihat isi ruang ini.
          </p>
          <PilihAnggota
            pilihan={anggota}
            ubah={atur}
            daftar={papan.pengguna.filter((u) => u.id !== papan.uid)}
            semuaAnggota={papan.pengguna}
          />
        </>
      ) : (
        <p>Semua pengguna dapat melihat dan berpartisipasi di ruang ini.</p>
      )}
    </Jendela>
  );
}
function baris(teks: string) {
  return teks
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}
function Butir({
  label,
  teks,
  ubah,
}: {
  label: string;
  teks: string;
  ubah: (s: string) => void;
}) {
  const [aktif, buka] = useState(!!teks);
  const terbuka = aktif || !!teks;
  return terbuka ? (
    <label className="block">
      {label}
      <textarea
        value={teks}
        onChange={(e) => {
          buka(true);
          ubah(e.target.value);
        }}
        rows={3}
        placeholder="Satu butir per baris"
        className={kolom}
      />
    </label>
  ) : (
    <button type="button" className={tombol} onClick={() => buka(true)}>
      <PlusIcon />
      {label}
    </button>
  );
}
export function Formulir({
  papan,
  tutup,
  kirim,
  lama,
  ruangAwal,
}: Dialog & { lama?: Kiriman; ruangAwal: string }) {
  const [judul, beriJudul] = useState(lama?.judul ?? "");
  const [isi, tulis] = useState(lama?.isi ?? "");
  const [daftar, setDaftar] = useState(lama?.daftar.join("\n") ?? "");
  const [pilihan, setPilihan] = useState(lama?.pilihan.join("\n") ?? "");
  const [bersama, setBersama] = useState(false);
  const [ruang, pindah] = useState(lama?.ruang ?? (ruangAwal || "umum"));
  const [corak, pilih] = useState(lama?.warna ?? "putih");
  const [saluran, setSaluran] = useState<Saluran>(lama?.saluran ?? "");
  const [prioritas, setPrioritas] = useState<Prioritas>(
    lama?.prioritas ?? "normal",
  );
  const [kontakNama, setKontakNama] = useState(lama?.kontakNama ?? "");
  const [kontakInfo, setKontakInfo] = useState(lama?.kontakInfo ?? "");
  const [warnaManual, setWarnaManual] = useState(!!lama);
  const [daftarBawaanTerakhir, setDaftarBawaanTerakhir] = useState("");
  const [bukaKontak, setBukaKontak] = useState(false);
  const [tugas, tugaskan] = useState(lama?.tugas ?? []);
  const [tenggat, jadwalkan] = useState(lama?.tenggat ?? "");
  const { simpan, sibuk, galat } = useSimpan(kirim);
  const riwayatLama = useMemo(
    () => (lama ? susunRiwayatLampiranDariKiriman(lama) : []),
    [lama],
  );
  const berkas = useLampiran(lama?.lampiran, riwayatLama);
  const lokasi = papan.ruang.find((r) => r.id === ruang);
  const anggotaRuang = useMemo(
    () =>
      papan.pengguna.filter(
        (u) => !lokasi?.privat || lokasi.anggota.includes(u.id),
      ),
    [papan.pengguna, lokasi],
  );
  const skenarioAktif = useMemo(
    () => SKENARIO_SENIN.find((s) => s.saluran === saluran),
    [saluran],
  );
  const tampilKontak = Boolean(
    skenarioAktif?.butuhKontak || kontakNama || kontakInfo || bukaKontak,
  );

  /** Memilih atau membatalkan skenario saluran masuk tanpa menimpa teks/butir buatan pengguna. */
  function pilihSkenario(skenario: SkenarioSenin) {
    if (saluran === skenario.saluran) {
      setSaluran("");
      if (!lama) {
        if (!warnaManual) pilih("putih");
        if (daftarBawaanTerakhir && daftar === daftarBawaanTerakhir) {
          setDaftar("");
        }
      }
      setDaftarBawaanTerakhir("");
      return;
    }
    setSaluran(skenario.saluran);
    if (!lama) {
      if (!warnaManual) pilih(skenario.warna);
      if (daftar.trim() === "" || daftar === daftarBawaanTerakhir) {
        const bawaan = skenario.daftar.join("\n");
        setDaftar(bawaan);
        setDaftarBawaanTerakhir(bawaan);
      }
    }
  }

  const butir = baris(daftar),
    opsi = baris(pilihan);
  const kosong =
    !judul.trim() &&
    !isi.trim() &&
    !butir.length &&
    !opsi.length &&
    !berkas.daftar.length;
  const masalah =
    opsi.length === 1
      ? "Tambahkan setidaknya dua pilihan."
      : butir.length > 100 ||
          opsi.length > 100 ||
          [...butir, ...opsi].some((s) => s.length > 300)
        ? "Maksimal 100 butir per daftar, masing-masing hingga 300 karakter."
        : "";
  function terbitkan() {
    void simpan(async () => {
      const nilai = {
        judul: judul.trim(),
        isi: isi.trim(),
        daftar: butir,
        pilihan: opsi,
        tugas: tugas.filter(
          (id) =>
            papan.pengguna.some((u) => u.id === id) &&
            (!lokasi?.privat || lokasi.anggota.includes(id)),
        ),
        tenggat,
        warna: corak,
        saluran,
        prioritas,
        kontakNama: kontakNama.trim(),
        kontakInfo: kontakInfo.trim(),
        lampiran: await berkas.unggah(),
      };
      return lama
        ? { aksi: "ubah", id: lama.id, ...nilai }
        : { aksi: "buat", bersama, ruang, ...nilai };
    }, tutup);
  }
  return (
    <Jendela
      judul={lama ? "Sunting Postingan" : "Buat Postingan"}
      tutup={tutup}
      galat={masalah || galat}
      sibuk={sibuk}
      aksi={
        <>
          <button className={tombol} disabled={sibuk} onClick={tutup}>
            Batal
          </button>
          <button
            disabled={sibuk || kosong || !!masalah || !lokasi}
            className={utama}
            onClick={terbitkan}
          >
            {sibuk ? "Menyimpan…" : lama ? "Simpan" : "Terbitkan"}
          </button>
        </>
      }
    >
      <label className="flex items-center gap-3">
        <span className="shrink-0">Ruang</span>
        <select
          className={kolom}
          disabled={!!lama}
          value={ruang}
          onChange={(e) => {
            const ruangBaru = e.target.value;
            pindah(ruangBaru);
            const lokasiBaru = papan.ruang.find((r) => r.id === ruangBaru);
            tugaskan((sebelumnya) =>
              sebelumnya.filter(
                (id) => !lokasiBaru?.privat || lokasiBaru.anggota.includes(id),
              ),
            );
          }}
        >
          {papan.ruang.map((r) => (
            <option key={r.id} value={r.id}>
              {judulRuang(r)}
            </option>
          ))}
        </select>
      </label>
      <p className={redup}>
        {lokasi?.privat
          ? "Hanya anggota ruang ini yang dapat melihat postingan di gemiprint. Pemilik Google Drive juga dapat mengakses lampiran."
          : "Semua pengguna gemiprint dapat melihat postingan ini."}
      </p>
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Skenario / Saluran Masuk
          </span>
          {skenarioAktif && (
            <span className="text-xs text-slate-600 dark:text-slate-300">
              {skenarioAktif.deskripsi}
            </span>
          )}
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Pilih skenario atau saluran masuk"
        >
          {SKENARIO_SENIN.map((s) => {
            const aktif = saluran === s.saluran;
            return (
              <button
                key={s.saluran}
                type="button"
                aria-pressed={aktif}
                onClick={() => pilihSkenario(s)}
                className={
                  "inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-semibold transition " +
                  (aktif
                    ? gayaSaluran(s.saluran) +
                      " ring-2 ring-indigo-500/60 dark:ring-indigo-400/60"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800")
                }
              >
                <IkonSaluran saluran={s.saluran} size={15} />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
        {tampilKontak ? (
          <div className="space-y-1.5 pt-1">
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Info pelanggan / kontak (opsional)
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                className={kolom}
                aria-label="Nama pelanggan atau pengirim"
                placeholder="Nama pelanggan / pengirim (opsional)"
                maxLength={120}
                value={kontakNama}
                onChange={(e) => setKontakNama(e.target.value)}
              />
              <input
                className={kolom}
                aria-label="Info kontak"
                placeholder={
                  skenarioAktif?.placeholderKontak ||
                  "Nomor WA / email / kontak (opsional)"
                }
                maxLength={120}
                value={kontakInfo}
                onChange={(e) => setKontakInfo(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => setBukaKontak(true)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/60"
            >
              <PlusIcon size={14} />
              Tambah info pelanggan
            </button>
          </div>
        )}
      </div>
      <Unggah berkas={berkas}>
        {(() => {
          const gaya = gayaWarnaKartu(corak);
          return (
            <div
              className={"space-y-1 rounded-xl border p-3 " + gaya.className}
              style={gaya.style}
            >
              <input
                aria-label="Judul"
                placeholder="Judul (opsional)"
                maxLength={200}
                value={judul}
                onChange={(e) => beriJudul(e.target.value)}
                className="w-full bg-transparent p-1 text-xl font-bold dark:bg-transparent"
              />
              <KotakTeksSebutan
                maxLength={12000}
                rows={4}
                value={isi}
                onChange={tulis}
                ariaLabel="Isi postingan"
                placeholder="Tulis sesuatu…"
                anggota={anggotaRuang}
                semuaAnggota={papan.pengguna}
                className="w-full bg-transparent p-1 text-base dark:bg-transparent"
              />
            </div>
          );
        })()}
      </Unggah>
      <div className="flex flex-wrap gap-2 [&_label]:w-full">
        <Butir label="Daftar Centang" teks={daftar} ubah={setDaftar} />
        <Butir label="Pilihan Tunggal" teks={pilihan} ubah={setPilihan} />
      </div>
      {lama &&
        Object.keys(lama.dipilih).length > 0 &&
        JSON.stringify(opsi) !== JSON.stringify(lama.pilihan) && (
          <p className="font-semibold text-amber-800 dark:text-amber-300">
            Mengubah pilihan akan menghapus suara yang sudah masuk.
          </p>
        )}
      <section
        aria-label="Ditujukan untuk"
        className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/50"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Ditujukan untuk
              {tugas.length > 0 ? ` (${tugas.length})` : ""}
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Opsional — akun yang dipilih langsung melihat postingan ini di
              filter &ldquo;Tugas Saya&rdquo; tanpa harus ambil kerjaan.
            </p>
          </div>
          {tugas.length > 0 && (
            <button
              type="button"
              onClick={() => tugaskan([])}
              className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
            >
              Kosongkan
            </button>
          )}
        </div>
        <PilihAnggota
          daftar={anggotaRuang}
          pilihan={tugas}
          ubah={tugaskan}
          semuaAnggota={papan.pengguna}
        />
        <label className="mt-2 flex flex-wrap items-center gap-2 pt-1 sm:flex-nowrap">
          <span className="shrink-0 text-sm font-medium text-slate-700 dark:text-slate-200">
            Tenggat (opsional)
          </span>
          <input
            type="date"
            aria-label="Tenggat"
            className={kolom + " min-w-[10rem] flex-1 sm:max-w-56"}
            value={tenggat}
            onChange={(e) => jadwalkan(e.target.value)}
          />
        </label>
      </section>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">Prioritas</span>
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Pilih tingkat prioritas"
        >
          {DAFTAR_PRIORITAS.map((p) => {
            const aktif = prioritas === p;
            return (
              <button
                key={p}
                type="button"
                aria-pressed={aktif}
                onClick={() => setPrioritas(p)}
                className={
                  "inline-flex min-h-9 items-center rounded-xl border px-3 py-1 text-sm font-semibold transition " +
                  (aktif
                    ? gayaPrioritas(p) +
                      " ring-2 ring-indigo-500/60 dark:ring-indigo-400/60"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800")
                }
              >
                {LABEL_PRIORITAS[p]}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">Warna kartu</span>
        {Object.keys(warna).map((w) => (
          <button
            key={w}
            type="button"
            aria-pressed={corak === w}
            aria-label={"Warna " + w}
            onClick={() => {
              setWarnaManual(true);
              pilih(w);
            }}
            className={
              "size-7 rounded-full border " +
              warna[w] +
              (corak === w
                ? " ring-2 ring-indigo-500 dark:ring-indigo-400"
                : "")
            }
          />
        ))}
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
          <input
            type="color"
            aria-label="Pilih warna kustom"
            value={nilaiHexWarna(corak)}
            onChange={(e) => {
              setWarnaManual(true);
              pilih(e.target.value.toLowerCase());
            }}
            className="size-5 cursor-pointer rounded border-0 bg-transparent p-0"
          />
          <span>{adalahHexWarna(corak) ? corak.toUpperCase() : "Lainnya"}</span>
        </label>
      </div>
      {!lama && (
        <label className="flex items-start gap-2">
          <input
            className="mt-1"
            type="checkbox"
            checked={bersama}
            onChange={(e) => setBersama(e.target.checked)}
          />
          <span>
            Izinkan penyuntingan bersama
            <br />
            <span className={redup}>
              Semua anggota ruang dapat mengubah isi postingan.
            </span>
          </span>
        </label>
      )}
    </Jendela>
  );
}
