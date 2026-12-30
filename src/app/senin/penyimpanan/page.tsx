import Link from "next/link";
import { redirect } from "next/navigation";
import { SettingsIcon } from "@/components/icons/PageIcons";
import { requireSession } from "@/lib/auth-guard-server";
import { adminAktif, periksaDrive, siapDrive } from "@/lib/drive-senin";

function kapasitas(jumlah: number) {
  return (
    (jumlah / 1024 ** 3).toLocaleString("id-ID", { maximumFractionDigits: 2 }) +
    " GB"
  );
}

export default async function PenyimpananSenin({
  searchParams,
}: {
  searchParams: Promise<{ hasil?: string }>;
}) {
  const pengguna = await requireSession();
  if (!(await adminAktif(pengguna))) redirect("/senin");
  const { hasil } = await searchParams;
  const siap = siapDrive() && !!process.env.PASSWORD_ENC_SECRET;
  const akun = siap ? await periksaDrive().catch(() => undefined) : null;
  const peringatan =
    hasil === "gagal"
      ? "Koneksi baru gagal disimpan. Periksa pengaturan Google dan coba lagi."
      : hasil === "batal"
        ? "Pemberian izin dibatalkan."
        : akun === undefined
          ? "Koneksi belum dapat diverifikasi. Coba muat ulang atau hubungkan kembali akun semula."
          : null;
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-indigo-600 to-violet-700 dark:from-indigo-700 dark:to-violet-900 rounded-2xl shadow-lg p-6 text-white dark:text-white flex items-center gap-4">
        <SettingsIcon size={32} />
        <div>
          <h1 className="text-xl font-bold">PENYIMPANAN SENIN.COM</h1>
          <p className="text-base">
            Satu akun Google Drive untuk lampiran seluruh ruang.
          </p>
        </div>
      </div>
      <section className="max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4 text-base text-slate-800 dark:text-slate-100 shadow-sm">
        <h2 className="text-xl font-bold">Google Drive</h2>
        {peringatan && (
          <p
            role="alert"
            className="text-base text-amber-800 dark:text-amber-300"
          >
            {peringatan}
          </p>
        )}
        {!siap ? (
          <p className="text-base">
            Konfigurasi server belum lengkap. Siapkan kredensial OAuth Google
            Drive dan kunci enkripsi sebelum menghubungkan akun.
          </p>
        ) : akun ? (
          <div className="space-y-1">
            <p className="font-semibold break-all text-emerald-700 dark:text-emerald-400">
              Terhubung dengan {akun.akun}
            </p>
            <p className="text-base">
              Pemakaian seluruh akun Google mencapai {kapasitas(akun.terpakai)}
              {akun.batas > 0 && " dari " + kapasitas(akun.batas)}.
            </p>
          </div>
        ) : (
          akun === null && (
            <p>Belum terhubung. Gunakan akun pemilik penyimpanan perusahaan.</p>
          )
        )}
        <p className="text-base text-slate-600 dark:text-slate-300">
          Lampiran disimpan dalam folder{" "}
          <strong>Gemiprint AIO - Senin.com</strong> sejak unggahan pertama.
          Jaga folder dan berkas tetap privat. Pemilik akun Google dapat membuka
          semua lampiran, termasuk milik ruang privat.
        </p>
        {akun !== null && (
          <p className="text-base text-slate-600 dark:text-slate-300">
            Gunakan akun yang sama saat menghubungkan ulang agar lampiran lama
            tetap dapat dibuka.
          </p>
        )}
        <form
          action="/api/senin/drive"
          method="post"
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <Link
            href="/senin"
            className="text-base font-semibold text-indigo-700 dark:text-indigo-300 hover:underline"
          >
            Kembali ke papan
          </Link>
          <button
            type="submit"
            disabled={!siap}
            className="rounded-xl bg-indigo-600 dark:bg-indigo-600 px-4 py-2 text-base font-semibold text-white dark:text-white hover:bg-indigo-700 dark:hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {akun === null ? "Hubungkan Google Drive" : "Hubungkan Ulang"}
          </button>
        </form>
      </section>
    </div>
  );
}
