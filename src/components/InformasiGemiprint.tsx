import Image from "next/image";
import Link from "next/link";
import { ClipboardIcon } from "@/components/icons/ContentIcons";

export default function InformasiGemiprint({
  judul,
  ringkasan,
  children,
}: {
  judul: string;
  ringkasan: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/tentang"
            className="rounded-xl bg-white p-3 dark:bg-slate-100"
          >
            <Image
              src="/assets/images/logo-gemiprint-default.svg"
              alt="gemiprint"
              width={142}
              height={36}
            />
          </Link>
          <Link
            href="/auth/login"
            className="text-lg font-bold text-blue-700 hover:underline dark:text-blue-300"
          >
            Masuk
          </Link>
        </header>
        <div className="rounded-2xl bg-gradient-to-br from-blue-950 to-blue-700 p-6 text-white shadow-lg dark:from-slate-900 dark:to-blue-800 dark:text-white">
          <h1 className="flex items-center gap-3 text-3xl font-bold uppercase">
            <ClipboardIcon size={32} className="shrink-0" />
            {judul}
          </h1>
          <p className="mt-3 text-xl">{ringkasan}</p>
        </div>
        <article className="space-y-5 rounded-2xl bg-white p-6 text-xl leading-relaxed shadow-sm dark:bg-slate-900 [&_h2]:text-2xl [&_h2]:font-bold [&_a]:text-blue-700 [&_a]:underline dark:[&_a]:text-blue-300">
          {children}
        </article>
        <footer className="flex flex-wrap justify-between gap-3 text-lg text-blue-800 dark:text-blue-200">
          <Link className="underline" href="/tentang">
            Tentang gemiprint AIO
          </Link>
          <Link className="underline" href="/kebijakan-privasi">
            Kebijakan Privasi
          </Link>
        </footer>
      </div>
    </div>
  );
}
