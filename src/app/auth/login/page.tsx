"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { resetClientCacheForLogin } from "@/lib/client-session";
import Image from "next/image";
import { PersonIcon } from "@/components/icons/ContentIcons";
import { IkonSandi, IkonLihatSandi } from "@/components/icons/IkonSandi";

const isian =
  "h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none transition placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 disabled:opacity-70 dark:border-slate-600 dark:bg-slate-950/50 dark:text-slate-50 dark:placeholder:text-slate-400 dark:focus:border-cyan-300 dark:focus:ring-cyan-400/20";
const label = "mb-1.5 block text-base font-semibold";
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
    <div className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_24%_60%,#c9efff,transparent_60%)] bg-slate-50 px-4 py-6 text-[var(--navy)] dark:bg-[radial-gradient(ellipse_at_24%_60%,#092745,transparent_60%)] dark:bg-[#050e1b] dark:text-slate-50 sm:p-8">
      <div className="grid w-full max-w-[28rem] min-w-0 items-center gap-6 lg:max-w-[70rem] lg:grid-cols-[1.28fr_1fr] lg:gap-14 xl:gap-20">
        <div className="flex flex-col items-center gap-3 lg:gap-8">
          <div className="flex items-center justify-center gap-2.5 lg:gap-4">
            <Image
              src="/assets/images/logo-gemiprint-default.svg"
              alt=""
              width={68}
              height={68}
              priority
              className="size-11 lg:size-16"
            />
            <span
              className="font-bauhaus pr-1 text-4xl leading-tight italic lg:text-6xl"
              aria-label="gemiprint"
            >
              <span className="text-sky-600 dark:text-[var(--cyan)]">gemi</span>
              print
            </span>
          </div>
          <Image
            src="/assets/images/mesin-cetak-asli.png"
            alt="Mesin cetak large-format gemiprint"
            width={637}
            height={450}
            unoptimized
            priority
            className={`h-auto w-full max-w-[14rem] drop-shadow-[0_20px_28px_rgba(10,27,61,0.22)] dark:drop-shadow-[0_22px_34px_rgba(0,0,0,0.65)] lg:block lg:max-w-[34rem] ${daftar ? "hidden" : "max-lg:[@media(max-height:740px)]:hidden"}`}
          />
        </div>
        <section
          aria-labelledby="judul-masuk"
          className="min-w-0 rounded-3xl border border-blue-100 bg-white p-5 shadow-[0_20px_60px_-28px_#0a346555] dark:border-slate-700 dark:bg-[#0d1b2e] dark:shadow-black/30 sm:p-9 lg:p-10"
        >
          <h1
            id="judul-masuk"
            tabIndex={-1}
            ref={judul}
            className="mb-6 text-3xl font-bold tracking-tight outline-none sm:text-4xl"
          >
            {daftar ? "Daftar" : "Masuk"}
          </h1>
          {galat && (
            <p
              role="alert"
              className="mb-4 rounded-xl bg-rose-50 px-3 py-2.5 text-base text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
            >
              {galat}
            </p>
          )}
          {pesan && (
            <p
              role="status"
              className="mb-4 rounded-xl bg-emerald-50 px-3 py-2.5 text-base text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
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
                    Email{" "}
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
                className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-lg font-bold text-white transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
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
          <p className="mt-4 text-center text-base text-slate-600 dark:text-slate-300">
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
