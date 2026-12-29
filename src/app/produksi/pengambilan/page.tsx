"use client";

import { useEffect, useMemo, useState } from "react";
import { PackageIcon } from "@/components/icons/PageIcons";
import { SearchIcon, TutupIcon } from "@/components/icons/ContentIcons";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import ModalBayarPiutang from "@/components/ModalBayarPiutang";
import { useCachedData, useInvalidate } from "@/lib/use-cached-data";
import { fetchSessionUser, getCachedSessionUser } from "@/lib/client-session";
import type { PengambilanRow } from "@/lib/services/pengambilan-service";
import {
  listPengambilanBelumAction,
  listPengambilanSudahAction,
  markSudahDiambilAction,
  payReceivablePengambilanAction,
  getReceivableForOrderAction,
} from "./actions";

const rupiah = (value: number) =>
  "Rp " + new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(value || 0));

const badgeBayar = (status: PengambilanRow["status_bayar"]) => {
  switch (status) {
    case "LUNAS":
      return "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-100";
    case "SEBAGIAN":
      return "bg-amber-100 text-amber-900 dark:bg-amber-900/70 dark:text-amber-100";
    default:
      return "bg-rose-100 text-rose-900 dark:bg-rose-900/70 dark:text-rose-100";
  }
};

export default function PengambilanPage() {
  const [tab, setTab] = useState<"belum" | "sudah">("belum");
  const [cari, setCari] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    tipe: "sukses" | "galat" | "info";
    pesan: string;
  } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: "warning" | "danger" | "info";
    onConfirm: () => void;
  }>({ show: false, title: "", message: "", type: "info", onConfirm: () => {} });
  const closeConfirm = () => setConfirmState((s) => ({ ...s, show: false }));
  const [piutangRow, setPiutangRow] = useState<PengambilanRow | null>(null);
  const invalidate = useInvalidate();

  const {
    data: belumData,
    isLoading: belumLoading,
    error: belumError,
    mutate: mutateBelum,
  } = useCachedData<PengambilanRow[]>(
    "pengambilan-belum",
    listPengambilanBelumAction
  );
  const {
    data: sudahData,
    isLoading: sudahLoading,
    error: sudahError,
    mutate: mutateSudah,
  } = useCachedData<PengambilanRow[]>(
    "pengambilan-sudah",
    listPengambilanSudahAction
  );

  const belum = useMemo(() => belumData ?? [], [belumData]);
  const sudah = useMemo(() => sudahData ?? [], [sudahData]);

  const kata = cari.trim().toLowerCase();
  const saring = (list: PengambilanRow[]) => {
    if (!kata) return list;
    return list.filter((r) =>
      [r.nomor_spk, r.nomor_faktur, r.pelanggan_nama, r.item_ringkas].some((v) =>
        String(v || "").toLowerCase().includes(kata)
      )
    );
  };

  const belumTersaring = useMemo(() => saring(belum), [belum, kata]); // eslint-disable-line react-hooks/exhaustive-deps
  const sudahTersaring = useMemo(() => saring(sudah), [sudah, kata]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = tab === "belum" ? belumTersaring : sudahTersaring;
  const loading =
    tab === "belum" ? belumLoading && !belumData : sudahLoading && !sudahData;
  const galat = tab === "belum" ? belumError : sudahError;
  const saving = savingId !== null;

  useEffect(() => {
    const cached = getCachedSessionUser();
    if (cached?.id) setCurrentUserId(cached.id);
    fetchSessionUser().then((u) => {
      if (u?.id) setCurrentUserId(u.id);
    });
  }, []);

  const reload = async () => {
    await Promise.all([mutateBelum(), mutateSudah()]);
    invalidate("production-orders");
    invalidate("pos-init");
  };

  const handleSudahDiambil = (row: PengambilanRow) => {
    if (saving) return;
    setConfirmState({
      show: true,
      title: "Tandai Sudah Diambil",
      message: `Tandai SPK ${row.nomor_spk} sudah diambil pelanggan?`,
      type: "info",
      onConfirm: async () => {
        if (savingId) return;
        setSavingId(row.order_id);
        setNotice(null);
        try {
          const hasil = await markSudahDiambilAction(row.order_id);
          if (hasil.terhalang.length > 0) {
            const nama = hasil.terhalang.map((t: any) => t.nama).join(", ");
            setNotice({
              tipe: "info",
              pesan: `Beberapa item belum bisa diselesaikan: ${nama}. Konfirmasi roll dulu jika perlu.`,
            });
          } else {
            setNotice({
              tipe: "sukses",
              pesan: `SPK ${row.nomor_spk} ditandai sudah diambil.`,
            });
          }
          await reload();
        } catch (error) {
          setNotice({
            tipe: "galat",
            pesan: error instanceof Error ? error.message : "Gagal menandai diambil",
          });
        } finally {
          setSavingId(null);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <PackageIcon size={32} className="text-[var(--cyan)]" />
            Pengambilan
          </h1>
          <p className="mt-1 text-sm text-blue-50">
            SPK siap diambil, status pembayaran faktur, dan konfirmasi penyerahan ke pelanggan
          </p>
        </div>
        <button
          type="button"
          onClick={() => void reload()}
          className="rounded-lg bg-[var(--cyan)] px-4 py-2 text-sm font-semibold text-[var(--navy)] shadow-sm transition-colors hover:bg-cyan-200"
        >
          Muat Ulang
        </button>
      </div>

      {notice && (
        <div
          role={notice.tipe === "galat" ? "alert" : "status"}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            notice.tipe === "galat"
              ? "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
              : notice.tipe === "info"
                ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
                : "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
          }`}
        >
          <span>{notice.pesan}</span>
          <button
            type="button"
            aria-label="Tutup pemberitahuan"
            onClick={() => setNotice(null)}
            className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <TutupIcon size={16} />
          </button>
        </div>
      )}

      {galat && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
        >
          Gagal memuat data pengambilan.{" "}
          <button type="button" onClick={() => void reload()} className="font-semibold underline">
            Coba Lagi
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white p-4 text-sm text-[var(--navy)] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div role="group" aria-label="Status pengambilan" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={tab === "belum"}
            onClick={() => setTab("belum")}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === "belum"
                ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            Belum Diambil <span className="font-semibold tabular-nums">{belumTersaring.length}</span>
          </button>
          <button
            type="button"
            aria-pressed={tab === "sudah"}
            onClick={() => setTab("sudah")}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === "sudah"
                ? "border-[var(--blue)] bg-[var(--blue)] text-white dark:border-[var(--cyan)] dark:bg-[var(--cyan)] dark:text-[var(--navy)]"
                : "border-blue-200 bg-white text-[var(--navy)] hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            Sudah Diambil <span className="font-semibold tabular-nums">{sudahTersaring.length}</span>
          </button>
        </div>

        <label className="relative w-full sm:w-72">
          <SearchIcon
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
          />
          <input
            type="search"
            aria-label="Cari SPK, faktur, pelanggan, atau pesanan"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari SPK, faktur, pelanggan..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]"
          />
        </label>
      </div>

      <div className="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <table
          aria-label="Daftar Pengambilan"
          className="w-full table-fixed text-left text-sm max-lg:block"
        >
          <thead className="sticky top-0 z-10 bg-[var(--navy)] text-white max-lg:block">
            <tr className="max-lg:flex max-lg:justify-between max-lg:px-3 max-lg:[&>th]:w-auto">
              <th scope="col" className="w-[18%] px-4 py-3">
                No. SPK / Faktur
              </th>
              <th scope="col" className="w-[18%] px-2 py-3 max-lg:sr-only">
                Pelanggan
              </th>
              <th scope="col" className="px-2 py-3 max-lg:sr-only">
                Pesanan
              </th>
              <th scope="col" className="w-[12%] px-2 py-3 text-center max-lg:sr-only">
                Pembayaran
              </th>
              <th scope="col" className="w-[14%] px-2 py-3 text-right">
                Sisa Tagihan
              </th>
              <th scope="col" className="w-[22%] px-4 py-3 text-right max-lg:sr-only">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="max-lg:block">
            {loading || rows.length === 0 ? (
              <tr className="max-lg:block">
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-slate-600 dark:text-slate-300 max-lg:block"
                >
                  {loading
                    ? "Memuat daftar pengambilan..."
                    : cari.trim()
                      ? "Tidak ada SPK yang sesuai pencarian."
                      : tab === "belum"
                        ? "Tidak ada SPK siap diambil."
                        : "Belum ada riwayat pengambilan."}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.order_id}
                  className="border-b border-slate-200 wrap-anywhere text-[var(--navy)] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-blue-950/60 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:gap-x-3 max-lg:gap-y-2 max-lg:p-4 max-lg:[&>td]:p-0"
                >
                  <td className="px-4 py-4">
                    <div className="font-bold text-blue-700 dark:text-cyan-300">
                      {row.nomor_spk}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {row.nomor_faktur}
                    </div>
                  </td>
                  <td className="px-2 py-4 font-medium max-lg:col-span-2">
                    {row.pelanggan_nama}
                  </td>
                  <td className="px-2 py-4 max-lg:col-span-2">
                    <div className="font-semibold">{row.jumlah_item} item</div>
                    {row.item_ringkas && (
                      <div className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                        {row.item_ringkas}
                      </div>
                    )}
                  </td>
                  <td className="px-2 py-4 lg:text-center max-lg:col-span-1">
                    <span
                      className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${badgeBayar(
                        row.status_bayar
                      )}`}
                    >
                      {row.status_bayar}
                    </span>
                  </td>
                  <td className="px-2 py-4 font-bold tabular-nums lg:text-right max-lg:col-start-2 max-lg:row-start-1 max-lg:text-right">
                    {rupiah(row.sisa_piutang)}
                  </td>
                  <td className="px-4 py-4 max-lg:col-span-2">
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      {row.sisa_piutang > 0 && row.piutang_id && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => setPiutangRow(row)}
                          className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-[var(--navy)] transition-colors hover:bg-blue-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-cyan-200 dark:hover:bg-slate-700"
                        >
                          Terima Piutang
                        </button>
                      )}
                      {tab === "belum" && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleSudahDiambil(row)}
                          className="rounded-lg bg-[var(--blue)] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
                        >
                          {savingId === row.order_id ? "Memproses..." : "Sudah Diambil"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ModalBayarPiutang
        isOpen={!!piutangRow}
        onClose={() => setPiutangRow(null)}
        onSuccess={async () => {
          setPiutangRow(null);
          setNotice({ tipe: "sukses", pesan: "Pembayaran piutang tersimpan." });
          await reload();
        }}
        currentUserId={currentUserId}
        onGetReceivables={() =>
          piutangRow
            ? getReceivableForOrderAction(piutangRow.penjualan_id)
            : Promise.resolve([])
        }
        onPayReceivable={payReceivablePengambilanAction}
      />

      <DialogKonfirmasi
        show={confirmState.show}
        title={confirmState.title}
        message={confirmState.message}
        confirmText="Ya, Lanjutkan"
        cancelText="Batal"
        onConfirm={() => {
          confirmState.onConfirm();
          closeConfirm();
        }}
        onCancel={closeConfirm}
        type={confirmState.type}
      />
    </div>
  );
}
