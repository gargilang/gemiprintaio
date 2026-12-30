"use client";

import { useEffect } from "react";
import { useCachedData } from "@/lib/use-cached-data";

async function jumlahBaru() {
  const hasil = await fetch("/api/senin?jumlah=1", { cache: "no-store" });
  if (!hasil.ok) return 0;
  return Number((await hasil.json()).jumlah);
}

export default function PenandaSenin({ uid }: { uid: string }) {
  const { data, mutate } = useCachedData("senin:baru:" + uid, jumlahBaru, {
    refreshInterval: 60000,
  });
  useEffect(() => {
    const perbarui = () => void mutate();
    window.addEventListener("senin-berubah", perbarui);
    return () => window.removeEventListener("senin-berubah", perbarui);
  }, [mutate]);
  if (!data) return null;
  return (
    <span className="ml-auto rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white dark:bg-indigo-500 dark:text-white">
      {data > 99 ? "99+" : data}
      <span className="sr-only"> kiriman belum dibaca</span>
    </span>
  );
}
