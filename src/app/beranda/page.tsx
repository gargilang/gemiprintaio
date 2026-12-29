"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import {
  fetchSessionUser,
  getCachedSessionUser,
  type SessionUser,
} from "@/lib/client-session";
import { useCachedData } from "@/lib/use-cached-data";
import { canAccessPath } from "@/components/menuConfig";
import {
  HomeIcon,
  CartIcon,
  PurchaseOrderIcon,
  UsersIcon,
  MoneyIcon,
  PrinterIcon,
} from "@/components/icons/PageIcons";
import { SaranStok, ProdukTerlaris } from "./RincianBeranda";
import {
  Ringkasan,
  TrenPenjualan,
  Produksi,
  PenjualanHariIni,
} from "./AktivitasBeranda";
import {
  getDashboardStatsAction,
  getReorderSuggestionsAction,
  getTopSellingProductsAction,
  type PeriodeTerlaku,
} from "./actions";

const pintasan = [
  { nama: "Pelanggan", href: "/pelanggan", Ikon: UsersIcon },
  { nama: "Pembelian", href: "/pembelian", Ikon: PurchaseOrderIcon },
  { nama: "Keuangan", href: "/keuangan", Ikon: MoneyIcon },
];

function Judul({ user, tanggal }: { user: SessionUser; tanggal?: string }) {
  const operator = user.role === "operator";
  const Ikon = operator ? PrinterIcon : CartIcon;
  const tujuan = operator ? "/produksi/spk" : "/pos";
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] px-4 py-4 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <HomeIcon
          size={28}
          className="shrink-0 text-[var(--cyan)] dark:text-[var(--cyan)]"
        />
        <div className="min-w-0">
          <h2 className="break-words text-xl font-bold leading-tight tracking-tight @3xl:text-2xl">
            Selamat datang, {user.nama_lengkap || user.nama_pengguna}
          </h2>
          <p className="truncate text-base text-blue-100 dark:text-blue-100">
            {tanggal || "Ringkasan hari ini"}
          </p>
        </div>
      </div>
      <nav
        aria-label="Pintasan"
        className="flex flex-wrap items-center gap-1.5 @max-4xl:w-full @max-md:grid @max-md:grid-cols-2"
      >
        {pintasan
          .filter((p) => canAccessPath(user.role, p.href))
          .map(({ nama, href, Ikon }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-10 grow items-center justify-center gap-1.5 rounded-xl bg-white/10 px-2 text-sm font-semibold hover:bg-white/20 dark:bg-white/10 dark:hover:bg-white/20 @2xl:px-3 @2xl:text-base"
            >
              <Ikon size={16} className="@max-sm:hidden" />
              {nama}
            </Link>
          ))}
        {canAccessPath(user.role, tujuan) && (
          <Link
            href={tujuan}
            className="flex min-h-10 grow items-center justify-center gap-2 rounded-xl bg-[var(--cyan)] px-4 text-base font-bold text-[var(--navy)] hover:bg-cyan-200 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 @max-md:w-full @max-sm:px-1 @max-sm:text-sm"
          >
            <Ikon size={19} className="@max-sm:hidden" />
            {operator ? "Buka SPK" : "Buka Kasir"}
          </Link>
        )}
      </nav>
    </header>
  );
}

function Gagal({ bagian, ulangi }: { bagian: string; ulangi: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-5 text-slate-700 dark:bg-slate-900 dark:text-slate-200"
    >
      {bagian} gagal dimuat.
      <button
        className="font-bold text-blue-700 dark:text-cyan-300"
        onClick={ulangi}
      >
        Coba Lagi
      </button>
    </div>
  );
}

export default function Beranda() {
  const [user, setUser] = useState<SessionUser | null>(getCachedSessionUser);
  const [periodeTerlaku, setPeriodeTerlaku] = useState<PeriodeTerlaku>("90");
  useEffect(() => {
    let aktif = true;
    void fetchSessionUser().then((u) => {
      if (aktif && u) setUser(u);
    });
    return () => {
      aktif = false;
    };
  }, []);
  const operasional = canAccessPath(user?.role, "/pos");
  const analitik = operasional && user?.role !== "operator";
  const stok = canAccessPath(user?.role, "/pesanan-pembelian");
  const ringkasan = useCachedData(
    operasional ? "dashboard-stats-v3" : null,
    getDashboardStatsAction,
  );
  const saran = useCachedData(
    stok ? "dashboard-reorder-v1" : null,
    getReorderSuggestionsAction,
  );
  const ambilProduk = useCallback(
    () => getTopSellingProductsAction(periodeTerlaku),
    [periodeTerlaku],
  );
  const produk = useCachedData(
    analitik ? `top-selling-${periodeTerlaku}` : null,
    ambilProduk,
  );
  const { mutate: muatStok } = saran;
  // Muat ulang saat kembali dari pembuatan draf agar barang yang sudah dipesan hilang dari saran.
  useEffect(() => {
    if (stok) void muatStok();
  }, [stok, muatStok]);
  const data = ringkasan.data;
  if (!user) return <p role="status">Memuat Beranda…</p>;
  return (
    <div className="@container space-y-4 text-slate-900 dark:text-slate-100">
      <Judul user={user} tanggal={data?.tanggal} />
      {!operasional ? (
        <p className="rounded-2xl bg-white p-5 dark:bg-slate-900">
          Hubungi administrator untuk mendapatkan akses ke menu kerja.
        </p>
      ) : !data ? (
        ringkasan.error ? (
          <Gagal bagian="Ringkasan" ulangi={() => void ringkasan.mutate()} />
        ) : (
          <div
            role="status"
            className="animate-pulse rounded-2xl bg-white p-8 dark:bg-slate-900"
          >
            Memuat ringkasan…
          </div>
        )
      ) : (
        <>
          {analitik && <Ringkasan data={data} role={user.role} />}
          <div
            className={
              analitik
                ? "grid gap-4 @4xl:grid-cols-[minmax(0,1.6fr)_minmax(315px,1fr)]"
                : "grid gap-4 @4xl:grid-cols-2"
            }
          >
            {analitik && <TrenPenjualan tren={data.dailySalesTrend} />}
            <Produksi data={data} />
            {!analitik && <PenjualanHariIni data={data} />}
          </div>
          {analitik && <PenjualanHariIni data={data} />}
        </>
      )}
      {stok &&
        (saran.error && !saran.data ? (
          <Gagal bagian="Saran stok" ulangi={() => void muatStok()} />
        ) : (
          <SaranStok
            reorderData={saran.data ?? null}
            onChanged={() => void muatStok()}
            bolehBuatDraf={user.role === "admin" || user.role === "manager"}
          />
        ))}
      {analitik &&
        (produk.error && !produk.data ? (
          <Gagal bagian="Produk terlaris" ulangi={() => void produk.mutate()} />
        ) : (
          <ProdukTerlaris
            periodeTerlaku={periodeTerlaku}
            setPeriodeTerlaku={setPeriodeTerlaku}
            topSelling={produk.data}
            topSellingLoading={produk.isLoading}
          />
        ))}
    </div>
  );
}
