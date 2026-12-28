import type { ComponentType } from "react";
import { PlusIcon } from "@/components/icons/ContentIcons";

interface Props {
  ikon: ComponentType<{ size?: number; className?: string }>;
  judul: string;
  keterangan: string;
  aksi: string;
  onClick: () => void;
}

export default function JudulDaftar({ ikon: Ikon, judul, keterangan, aksi, onClick }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
      <div>
        <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
          <Ikon size={32} className="text-[var(--cyan)] dark:text-[var(--cyan)]" />
          {judul}
        </h1>
        <div className="mt-1 text-sm text-blue-50 dark:text-blue-50">
          {keterangan}
        </div>
      </div>
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-2 rounded-lg bg-[var(--cyan)] px-4 py-2.5 font-semibold text-[var(--navy)] shadow-sm hover:bg-cyan-200 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
      >
        <PlusIcon size={20} />
        {aksi}
      </button>
    </div>
  );
}
