"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { resetClientCacheForLogin } from "@/lib/client-session";
import Image from "next/image";
import { PersonIcon } from "@/components/icons/ContentIcons";
import { IkonSandi, IkonLihatSandi } from "@/components/icons/IkonSandi";

const isian =
  "h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none transition placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 disabled:opacity-70 dark:border-slate-600 dark:bg-slate-950/60 dark:text-slate-50 dark:placeholder:text-slate-400 dark:focus:border-cyan-300 dark:focus:ring-cyan-400/20";
const label = "mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200";
const ikon =
  "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-300";

export default function Masuk() {
  const router = useRouter();
  const [daftar, setDaftar] = useState(false);
  const [terlihat, setTerlihat] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const mengirim = useRef(false);
  const [galat, setGalat] = useState("");
  const [pesan, setPesan] = useState("");
  const [nama, setNama] = useState("");
  const [sandi, setSandi] = useState("");
  const judul = useRef<HTMLHeadingElement>(null);

  function gantiMode(baru: boolean) {
    setDaftar(baru);
    setTerlihat(false);
    setGalat("");
    setPesan("");
    setSandi("");
    judul.current?.focus();
  }

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (mengirim.current) return;
    mengirim.current = true;
    setSibuk(true);
    setGalat("");
    setPesan("");
    const formulir = new FormData(e.currentTarget);
    const isi = daftar
      ? {
          nama_pengguna: nama,
          nama_lengkap: formulir.get("nama_lengkap"),
          email: String(formulir.get("email") ?? "").trim() || undefined,
          password: sandi,
        }
      : { username: nama, password: sandi };
    let pindah = false;
    try {
      const res = await fetch(
        daftar ? "/api/auth/register" : "/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(isi),
        },
      );
      if (res.status === 429) {
        setGalat("Terlalu banyak percobaan. Coba lagi nanti.");
        return;
      }
      if (!daftar && res.status === 401) {
        setGalat("Nama pengguna atau kata sandi salah.");
        return;
      }
      if (!daftar && res.status === 403) {
        setGalat("Akun belum aktif. Hubungi administrator.");
        return;
      }
      const hasil = await res.json();
      if (!res.ok || !hasil.success || (!daftar && !hasil.user)) {
        setGalat(
          daftar &&
            [400, 409].includes(res.status) &&
            typeof hasil.error === "string"
            ? hasil.error
            : "Permintaan belum berhasil. Silakan coba lagi.",
        );
        return;
      }
      if (daftar) {
        gantiMode(false);
        setPesan(
          "Pendaftaran diterima. Tunggu persetujuan administrator sebelum masuk.",
        );
        return;
      }
      await resetClientCacheForLogin(hasil.user);
      router.push("/beranda");
      pindah = true;
    } catch {
      setGalat("Tidak dapat terhubung. Periksa koneksi dan coba lagi.");
    } finally {
      if (!pindah) {
        mengirim.current = false;
        setSibuk(false);
      }
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_20%_20%,#dbeeff,transparent_55%),radial-gradient(ellipse_at_80%_85%,#c9efff,transparent_50%)] bg-slate-100 px-4 py-6 text-[var(--navy)] dark:bg-[radial-gradient(ellipse_at_20%_20%,#0b2848,transparent_55%),radial-gradient(ellipse_at_85%_85%,#071b33,transparent_55%)] dark:bg-[#050e1b] dark:text-slate-50 sm:p-6 lg:p-10">
      <div className="grid w-full max-w-[28rem] min-w-0 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_24px_70px_-28px_rgba(10,27,61,0.38)] dark:border-slate-800 dark:bg-[#0d1b2e] dark:shadow-black/60 lg:max-w-[66rem] lg:grid-cols-[1.15fr_1fr]">
        {/* Panel Visual Editorial Studio — gemiprint */}
        <div
          className={`relative min-h-[12.5rem] overflow-hidden bg-[#071324] sm:min-h-[14.5rem] lg:min-h-[38rem] ${
            daftar ? "hidden lg:block" : "block"
          }`}
        >
          <Image
            src="/assets/images/login-hero-gemiprint.jpg"
            alt="Mesin cetak large-format di studio produksi gemiprint"
            fill
            sizes="(min-width: 1024px) 55vw, 100vw"
            unoptimized
            priority
            className="object-cover object-center"
          />
          {/* Vignette gelap lembut atas & bawah agar logo dan teks selalu terbaca tajam */}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-[#061121]/85 via-[#061121]/20 to-[#061121]/90"
          />

          <div className="relative z-10 flex h-full flex-col justify-between p-5 text-white sm:p-6 lg:p-9">
            {/* Identitas Merek */}
            <div className="flex items-center gap-2.5 lg:gap-3.5">
              <Image
                src="/assets/images/logo-gemiprint-default.svg"
                alt=""
                width={52}
                height={52}
                priority
                className="size-9 drop-shadow-md lg:size-12"
              />
              <span
                className="font-bauhaus pr-1 text-3xl leading-none italic tracking-tight text-white drop-shadow lg:text-4xl"
                aria-label="gemiprint"
              >
                <span className="text-[var(--cyan)]">gemi</span>print
              </span>
            </div>

            {/* Keterangan Studio & Aksen CMYK */}
            <div className="mt-auto pt-12 lg:pt-0">
              <div
                aria-hidden
                className="mb-3 flex items-center gap-1.5"
              >
                <span className="h-1.5 w-7 rounded-full bg-[#00afef]" />
                <span className="h-1.5 w-4 rounded-full bg-[#ff2f91]" />
                <span className="h-1.5 w-4 rounded-full bg-[#facc15]" />
                <span className="h-1.5 w-2.5 rounded-full bg-white/80" />
              </div>
              <p className="text-base font-bold tracking-tight text-white sm:text-lg lg:text-2xl">
                Digital Printing &amp; Advertising
              </p>
              <p className="mt-1 hidden max-w-md text-sm leading-relaxed text-slate-200/90 lg:block">
                Sistem operasional terpadu untuk kasir, antrean produksi SPK,
                stok bahan rol, hingga laporan keuangan.
              </p>
            </div>
          </div>
        </div>

        {/* Panel Formulir Masuk / Daftar */}
        <section
          aria-labelledby="judul-masuk"
          className="flex min-w-0 flex-col justify-center p-6 sm:p-8 lg:p-11"
        >
          {/* Header merek ringkas pada ponsel saat mode Daftar (panel foto disembunyikan) */}
          {daftar && (
            <div className="mb-5 flex items-center gap-2 lg:hidden">
              <Image
                src="/assets/images/logo-gemiprint-default.svg"
                alt=""
                width={36}
                height={36}
                className="size-8"
              />
              <span
                className="font-bauhaus text-2xl italic"
                aria-label="gemiprint"
              >
                <span className="text-sky-600 dark:text-[var(--cyan)]">
                  gemi
                </span>
                print
              </span>
            </div>
          )}

          <div className="mb-6">
            <h1
              id="judul-masuk"
              tabIndex={-1}
              ref={judul}
              className="text-2xl font-bold tracking-tight outline-none sm:text-3xl"
            >
              {daftar ? "Buat Akun Baru" : "Selamat Datang"}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {daftar
                ? "Daftarkan akun untuk menunggu aktivasi administrator."
                : "Masuk dengan akun Anda untuk mulai bekerja di gemiprint."}
            </p>
          </div>

          {galat && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
            >
              {galat}
            </p>
          )}
          {pesan && (
            <p
              role="status"
              className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              {pesan}
            </p>
          )}

          <form onSubmit={kirim} aria-busy={sibuk}>
            <fieldset disabled={sibuk} className="min-w-0 space-y-4">
              {daftar && (
                <div>
                  <label className={label} htmlFor="nama-lengkap">
                    Nama Lengkap
                  </label>
                  <input
                    className={isian}
                    id="nama-lengkap"
                    name="nama_lengkap"
                    required
                    autoComplete="name"
                    placeholder="Nama lengkap Anda"
                  />
                </div>
              )}
              <div>
                <label className={label} htmlFor="pengguna">
                  Nama Pengguna
                </label>
                <div className="relative">
                  <PersonIcon className={ikon} size={20} />
                  <input
                    className={isian + " pl-11"}
                    id="pengguna"
                    name="username"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder={
                      daftar ? "Pilih nama pengguna" : "Masukkan nama pengguna"
                    }
                  />
                </div>
              </div>
              {daftar && (
                <div>
                  <label className={label} htmlFor="surel">
                    Surel{" "}
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      (opsional)
                    </span>
                  </label>
                  <input
                    className={isian}
                    id="surel"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="nama@contoh.com"
                  />
                </div>
              )}
              <div>
                <label className={label} htmlFor="sandi">
                  Kata Sandi
                </label>
                <div className="relative">
                  <IkonSandi className={ikon} />
                  <input
                    className={isian + " pl-11 pr-12"}
                    id="sandi"
                    name="password"
                    required
                    minLength={daftar ? 4 : undefined}
                    autoComplete={daftar ? "new-password" : "current-password"}
                    type={terlihat ? "text" : "password"}
                    value={sandi}
                    onChange={(e) => setSandi(e.target.value)}
                    placeholder={
                      daftar ? "Minimal 4 karakter" : "Masukkan kata sandi"
                    }
                  />
                  <button
                    type="button"
                    aria-label={
                      terlihat
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    onClick={() => setTerlihat((v) => !v)}
                    className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-slate-600 hover:text-blue-700 dark:text-slate-300 dark:hover:text-cyan-300"
                  >
                    <IkonLihatSandi terlihat={terlihat} />
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--blue)] px-4 py-2.5 text-base font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
              >
                {sibuk ? (
                  <>
                    <span
                      aria-hidden
                      className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent"
                    />
                    {daftar ? "Mendaftarkan…" : "Memeriksa…"}
                  </>
                ) : daftar ? (
                  "Daftar"
                ) : (
                  "Masuk"
                )}
              </button>
            </fieldset>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
            {daftar ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <button
              type="button"
              disabled={sibuk}
              className="min-h-10 px-1 font-bold text-blue-700 hover:underline disabled:opacity-60 dark:text-cyan-300"
              onClick={() => gantiMode(!daftar)}
            >
              {daftar ? "Masuk" : "Daftar"}
            </button>
          </p>
        </section>
      </div>
    </div>
  );
}
