import { useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  ChartIcon,
  CartIcon,
  MoneyIcon,
  DebtIcon,
  PrinterIcon,
} from "@/components/icons/PageIcons";
import { canAccessPath } from "@/components/menuConfig";
import type { DashboardStats, DailySalesTrend } from "./actions";

const kartu =
  "min-w-0 rounded-2xl border border-blue-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900";
const kecil = "text-sm text-slate-600 dark:text-slate-300";
const tautan =
  "text-base font-semibold text-blue-700 hover:underline dark:text-cyan-300";
const formatAngka = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});
const rupiah = (n: number) => "Rp " + formatAngka.format(n);
const singkat = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});
function perubahan(hariIni: number, kemarin?: number) {
  if (!kemarin || kemarin < 0) return "Belum ada pembanding";
  const selisih = hariIni / kemarin - 1;
  return (
    <>
      <span
        className={
          selisih < 0
            ? "font-semibold text-rose-700 dark:text-rose-300"
            : "font-semibold text-emerald-700 dark:text-emerald-300"
        }
      >
        {selisih.toLocaleString("id-ID", {
          style: "percent",
          signDisplay: "exceptZero",
          maximumFractionDigits: 1,
        })}
      </span>{" "}
      dari kemarin
    </>
  );
}
export function Ringkasan({
  data,
  role,
}: {
  data: DashboardStats;
  role: string;
}) {
  const kemarin = data.dailySalesTrend.at(-2);
  const saldo = role !== "kasir";
  const daftar = [
    {
      judul: "Omzet Hari Ini",
      isi: rupiah(data.todayRevenue),
      info: kemarin?.terpotong
        ? "Data kemarin terbatas"
        : perubahan(data.todayRevenue, kemarin?.omzet),
      Ikon: ChartIcon,
    },
    {
      judul: "Transaksi Hari Ini",
      isi: formatAngka.format(data.todaySalesCount),
      info: kemarin?.terpotong
        ? "Data kemarin terbatas"
        : perubahan(data.todaySalesCount, kemarin?.transaksi),
      Ikon: CartIcon,
    },
    ...(saldo
      ? [
          {
            judul: "Saldo Kas",
            isi: rupiah(data.saldo),
            info: "Saldo terakhir",
            Ikon: MoneyIcon,
            href: canAccessPath(role, "/keuangan") ? "/keuangan" : undefined,
          },
        ]
      : []),
    {
      judul: "Piutang Aktif",
      isi: rupiah(data.totalPiutang),
      info: `${data.activePiutang} transaksi`,
      Ikon: DebtIcon,
      href: "/piutang",
    },
  ];
  return (
    <section aria-label="Ringkasan hari ini">
      <div
        className={
          "grid gap-2.5 @2xl:gap-4 " +
          (saldo
            ? "grid-cols-2 @4xl:grid-cols-4"
            : "grid-cols-2 @2xl:grid-cols-3")
        }
      >
        {daftar.map(({ judul, isi, Ikon, info, href }) => {
          const kelas =
            kartu +
            " flex flex-col gap-1 p-3 @max-[20rem]:px-2 @2xl:p-4 " +
            (!saldo && judul === "Piutang Aktif"
              ? "col-span-2 @2xl:col-span-1"
              : "");
          const konten = (
            <>
              <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 @xl:text-base">
                <span className="rounded-lg bg-blue-50 p-1.5 text-blue-700 dark:bg-cyan-400/10 dark:text-cyan-300 @max-sm:hidden">
                  <Ikon size={18} />
                </span>
                {judul}
              </div>
              <p className="break-words text-[clamp(1.125rem,2.65cqw,1.875rem)] @max-[20rem]:text-base font-bold leading-tight tracking-tight tabular-nums">
                {isi}
              </p>
              <div className={kecil + " mt-auto"}>{info}</div>
            </>
          );
          return href ? (
            <Link
              key={judul}
              href={href}
              className={
                kelas + " hover:border-blue-400 dark:hover:border-cyan-400"
              }
            >
              {konten}
            </Link>
          ) : (
            <div key={judul} className={kelas}>
              {konten}
            </div>
          );
        })}
      </div>
      {data.penjualanTerbatas && (
        <p className="mt-2 px-1 text-sm font-medium text-slate-800 dark:text-slate-300">
          Ringkasan memakai 100 penjualan terbaru. Grafik hanya mencakup tanggal
          yang tersedia secara utuh.
        </p>
      )}
    </section>
  );
}

export function TrenPenjualan({ tren }: { tren: DailySalesTrend[] }) {
  const [hari, pilih] = useState<7 | 14 | 30>(7);
  const rentang = tren.slice(-hari);
  const periode = rentang.filter((t) => !t.terpotong);
  const terbatas = periode.length < rentang.length;
  const total = periode.reduce((sum, t) => sum + t.omzet, 0);
  const jumlah = periode.reduce((sum, t) => sum + t.transaksi, 0);
  return (
    <section className={kartu + " flex flex-col p-4 @2xl:p-5"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Tren Penjualan</h2>
        <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {([7, 14, 30] as const).map((d) => (
            <button
              key={d}
              onClick={() => pilih(d)}
              aria-pressed={hari === d}
              className={
                "rounded-lg px-3 py-2 text-sm font-bold " +
                (hari === d
                  ? "bg-blue-600 text-white shadow-sm dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                  : "text-slate-600 hover:bg-blue-100 dark:text-slate-300 dark:hover:bg-slate-700")
              }
            >
              {d} hari
            </button>
          ))}
        </div>
      </div>
      <div
        aria-live="polite"
        className="mt-2 mb-4 flex flex-wrap items-baseline gap-x-2"
      >
        {periode.length > 0 && (
          <>
            <strong className="text-2xl @xl:text-3xl tracking-tight">{rupiah(total)}</strong>
            <span className={kecil}>
              {jumlah} transaksi{terbatas && " · sejak " + periode[0].date}
            </span>
          </>
        )}
      </div>
      <div className="relative [--label-grafik:#52627a] dark:[--label-grafik:#abbad0] min-h-48 grow text-blue-600 dark:text-cyan-300">
        {jumlah === 0 ? (
          <p
            className={
              kecil + " absolute inset-0 grid place-items-center text-center"
            }
          >
            {periode.length === 0
              ? "Data penjualan belum mencakup satu hari penuh."
              : `Belum ada penjualan dalam ${periode.length} hari terakhir.`}
          </p>
        ) : (
          <div className="absolute inset-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={periode}
                margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
              >
                <defs>
                  <linearGradient id="warnaOmzet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00afef" stopOpacity={0.42} />
                    <stop
                      offset="100%"
                      stopColor="#00afef"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="#94a3b8"
                  strokeOpacity={0.28}
                  strokeDasharray="4 4"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 13, fill: "var(--label-grafik)" }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                  minTickGap={14}
                  tickMargin={9}
                />
                <YAxis
                  width={53}
                  tickFormatter={(n) => singkat.format(n)}
                  tick={{ fontSize: 13, fill: "var(--label-grafik)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    const titik: DailySalesTrend | undefined =
                      payload?.[0]?.payload;
                    return active && titik ? (
                      <div
                        className={
                          kartu + " p-3 text-base text-slate-900 dark:text-white"
                        }
                      >
                        <div className={kecil}>
                          {titik.date} · {titik.transaksi} transaksi
                        </div>
                        <b>{rupiah(titik.omzet)}</b>
                      </div>
                    ) : null;
                  }}
                />
                <Area
                  dataKey="omzet"
                  name="Omzet"
                  type="monotone"
                  fill="url(#warnaOmzet)"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  isAnimationActive={false}
                  dot={
                    periode.length <= 7
                      ? {
                          r: 3.5,
                          fill: "currentColor",
                          stroke: "white",
                          strokeWidth: 1.5,
                        }
                      : false
                  }
                  activeDot={{ r: 5, fill: "currentColor" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}

const gayaStatus: Record<string, string> = {
  LUNAS:
    "bg-emerald-50 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
  PROSES: "bg-blue-50 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
  KILAT: "bg-rose-50 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300",
};
const labelStatus: Record<string, string> = {
  PROSES: "Diproses",
  MENUNGGU: "Menunggu",
  LUNAS: "Lunas",
  AKTIF: "Belum lunas",
  SEBAGIAN: "Sebagian",
  KILAT: "Kilat",
};
function Status({ kode }: { kode: string }) {
  return (
    <span
      className={
        "inline-block rounded-full px-2.5 py-1 text-sm font-semibold " +
        (gayaStatus[kode] ??
          "bg-amber-50 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300")
      }
    >
      {labelStatus[kode] ?? kode}
    </span>
  );
}

export function Produksi({ data }: { data: DashboardStats }) {
  const [lengkap, perluas] = useState(false);
  const { activeOrders: aktif, diproses, kilat, recentOrders: daftar } = data;
  return (
    <section className={kartu + " p-4 @2xl:p-5"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Produksi Aktif</h2>
        <Link href="/produksi/spk" className={tautan}>
          Lihat SPK
        </Link>
      </div>
      {aktif === 0 ? (
        <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-base text-slate-600 dark:text-slate-300">
          <PrinterIcon size={32} />
          Tidak ada SPK aktif.
        </div>
      ) : (
        <>
          <div className="my-3 flex items-center justify-between gap-2">
            <b className="text-2xl @xl:text-3xl">{aktif} SPK</b>
            {kilat > 0 && (
              <span className="rounded-full bg-rose-50 px-2.5 py-1 text-sm font-bold text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">
                {kilat} kilat
              </span>
            )}
          </div>
          <div className="flex h-2 overflow-hidden rounded-full bg-amber-400 dark:bg-amber-400">
            <div
              className="bg-blue-600 dark:bg-cyan-400"
              style={{ width: (100 * diproses) / aktif + "%" }}
            />
          </div>
          <div className="my-3 flex flex-wrap justify-between gap-2 text-sm font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-blue-600 dark:bg-cyan-400" />
              Diproses {diproses}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-amber-400 dark:bg-amber-400" />
              Menunggu {aktif - diproses}
            </span>
          </div>
          <ul>
            {daftar.slice(0, lengkap ? 5 : 3).map((o) => (
              <li
                key={o.id}
                className="flex items-center justify-between gap-2 border-t border-slate-100 py-2 dark:border-slate-800"
              >
                <div className="min-w-0">
                  <div className="truncate text-base font-semibold">
                    {o.nomorSpk}
                  </div>
                  <p className={kecil + " truncate"} title={o.pelangganNama}>
                    {o.pelangganNama}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap justify-end gap-1 max-w-[51%]">
                  {o.prioritas === "KILAT" && <Status kode="KILAT" />}
                  <Status kode={o.status} />
                </div>
              </li>
            ))}
          </ul>
          {daftar.length > 3 && (
            <button
              aria-expanded={lengkap}
              className={tautan + " mt-1"}
              onClick={() => perluas(!lengkap)}
            >
              {lengkap ? "Ringkas" : `Tampilkan ${daftar.length - 3} lainnya`}
            </button>
          )}
        </>
      )}
    </section>
  );
}

export function PenjualanHariIni({ data }: { data: DashboardStats }) {
  return (
    <section className={kartu + " @container"}>
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 @2xl:px-5">
        <h2 className="text-xl font-bold">Penjualan Hari Ini</h2>
        <Link href="/pos?invoice" className={tautan}>
          Riwayat Penjualan
        </Link>
      </div>
      {!data.recentSales.length ? (
        <p className={kecil + " py-10 text-center"}>
          Belum ada penjualan hari ini.
        </p>
      ) : (
        <>
          <div
            aria-hidden
            className="hidden grid-cols-[1.3fr_1fr_0.5fr_1fr_1fr] gap-4 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300 @2xl:grid"
          >
            <span>Nomor faktur</span>
            <span>Pelanggan</span>
            <span>Waktu</span>
            <span className="text-right">Total</span>
            <span className="text-right">Pembayaran</span>
          </div>
          <ul>
            {data.recentSales.map((s) => (
              <li
                key={s.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-t border-slate-100 px-4 py-3 text-base dark:border-slate-800 @2xl:grid-cols-[1.3fr_1fr_0.5fr_1fr_1fr] @2xl:gap-4 @2xl:px-5"
              >
                <span className="break-words font-semibold @max-2xl:text-sm">
                  {s.nomorFaktur}
                </span>
                <span className="break-words @max-2xl:col-start-1">
                  {s.pelangganNama}
                </span>
                <time
                  dateTime={s.dibuatPada}
                  className={kecil + " @max-2xl:col-start-1"}
                >
                  {s.dibuatPada
                    ? new Date(s.dibuatPada).toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"}
                </time>
                <strong className="text-right tabular-nums @max-2xl:col-start-2 @max-2xl:row-start-1">
                  {rupiah(s.totalJumlah)}
                </strong>
                <div className="text-right @max-2xl:col-start-2 @max-2xl:row-start-2">
                  <Status kode={s.statusPembayaran} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
