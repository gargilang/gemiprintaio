"use client";

import { useState, useCallback, useMemo } from "react";
import ToastNotifikasi, {
  type NotificationToastProps,
} from "@/components/ToastNotifikasi";
import BarisKaryawan from "./BarisKaryawan";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import { useCachedData, useInvalidate } from "@/lib/use-cached-data";
import { UsersIcon } from "@/components/icons/PageIcons";
import {
  PlusIcon,
  SearchIcon,
  TrashIcon,
  CashIcon,
  CoinIcon,
  BriefcaseIcon,
} from "@/components/icons/ContentIcons";
import { formatRupiah } from "@/lib/format-id";
import {
  listRingkasanKaryawanAction,
  getMetrikKasAction,
  nonaktifkanKaryawanAction,
  aktifkanKaryawanAction,
  hapusKaryawanAction,
  urutkanKaryawanAction,
  type RingkasanKaryawan,
} from "./actions";
import ModalKomponenKompensasi from "./ModalKomponenKompensasi";
import ModalPinjamanKaryawan from "./ModalPinjamanKaryawan";
import ModalBagiHasil from "./ModalBagiHasil";
import ModalProsesGaji from "./ModalProsesGaji";
import ModalTambahKaryawan from "./ModalTambahKaryawan";

export default function PenggajianPage() {
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);
  const [komponenTarget, setKomponenTarget] = useState<{
    id: string;
    nama: string;
  } | null>(null);
  const [kasbonTarget, setKasbonTarget] = useState<{
    id: string;
    nama: string;
  } | null>(null);
  const [bagiHasilTarget, setBagiHasilTarget] = useState<{
    id: string;
    nama: string;
  } | null>(null);
  const [showProsesGaji, setShowProsesGaji] = useState(false);
  const [showTambah, setShowTambah] = useState(false);
  const [showInactive, setShowInactive] = useState(false);
  const [cari, setCari] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [urutan, setUrutan] = useState<"none" | "ascending" | "descending">(
    "none",
  );
  const [hapusTarget, setHapusTarget] = useState<RingkasanKaryawan | null>(
    null,
  );
  const [urutBusy, setUrutBusy] = useState(false);
  const invalidate = useInvalidate();

  const showMsg = useCallback((type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 3000);
  }, []);

  const { data, isLoading, refresh, error } = useCachedData<
    RingkasanKaryawan[]
  >(`penggajian-ringkasan:${showInactive ? "all" : "active"}`, () =>
    listRingkasanKaryawanAction(showInactive),
  );
  const { data: metrik, refresh: refreshMetrik } = useCachedData(
    "penggajian-metrik-kas",
    () => getMetrikKasAction(),
  );
  const karyawan = useMemo(
    () => (data ?? []).filter((k) => k.role_group !== "owner"),
    [data],
  );

  const pilihanJabatan = useMemo(
    () =>
      Array.from(new Set(karyawan.map((k) => k.role_label))).sort((a, b) =>
        a.localeCompare(b, "id"),
      ),
    [karyawan],
  );
  const kata = cari.trim().toLowerCase();
  const daftar = useMemo(() => {
    const hasil = karyawan.filter(
      (k) =>
        (!jabatan || k.role_label === jabatan) &&
        k.nama.toLowerCase().includes(kata),
    );
    if (urutan === "none") return hasil;
    return hasil.sort(
      (a, b) =>
        a.nama.localeCompare(b.nama, "id") * (urutan === "ascending" ? 1 : -1),
    );
  }, [karyawan, jabatan, kata, urutan]);

  // Pertukaran urutan harus memakai indeks asli dari daftar lengkap.
  const bisaPindah = !kata && !jabatan && urutan === "none";

  const totalKaryawan = karyawan.length;
  const kas = metrik?.kas ?? 0;
  const modalKas = metrik?.modal_kas ?? 0;
  const saldoKasbon = metrik?.saldo_kasbon ?? 0;

  const reload = useCallback(() => {
    invalidate("penggajian-ringkasan:active");
    invalidate("penggajian-ringkasan:all");
    invalidate("penggajian-metrik-kas");
    void refresh();
    void refreshMetrik();
  }, [invalidate, refresh, refreshMetrik]);

  const handleNonaktif = useCallback(
    async (k: RingkasanKaryawan) => {
      try {
        await nonaktifkanKaryawanAction(k.actor_id);
        showMsg("success", `${k.nama} dinonaktifkan.`);
        reload();
      } catch (e) {
        showMsg("error", (e as Error)?.message || "Gagal menonaktifkan.");
      }
    },
    [reload, showMsg],
  );

  const handleAktif = useCallback(
    async (k: RingkasanKaryawan) => {
      try {
        await aktifkanKaryawanAction(k.actor_id);
        showMsg("success", `${k.nama} diaktifkan kembali.`);
        reload();
      } catch (e) {
        showMsg("error", (e as Error)?.message || "Gagal mengaktifkan.");
      }
    },
    [reload, showMsg],
  );

  const handleHapus = useCallback(async () => {
    if (!hapusTarget) return;
    try {
      await hapusKaryawanAction(hapusTarget.actor_id);
      showMsg("success", `${hapusTarget.nama} dihapus.`);
      setHapusTarget(null);
      reload();
    } catch (e) {
      showMsg("error", (e as Error)?.message || "Gagal menghapus.");
      setHapusTarget(null);
    }
  }, [hapusTarget, reload, showMsg]);

  const handlePindahUrutan = useCallback(
    async (index: number, arah: -1 | 1) => {
      const target = index + arah;
      if (target < 0 || target >= karyawan.length || urutBusy) return;
      const berikut = [...karyawan];
      [berikut[index], berikut[target]] = [berikut[target], berikut[index]];
      try {
        setUrutBusy(true);
        await urutkanKaryawanAction(berikut.map((k) => k.actor_id));
        showMsg("success", "Urutan karyawan diperbarui.");
        reload();
      } catch (e) {
        showMsg("error", (e as Error)?.message || "Gagal memperbarui urutan.");
      } finally {
        setUrutBusy(false);
      }
    },
    [karyawan, reload, showMsg, urutBusy],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
        <div className="flex items-center gap-3">
          <UsersIcon
            size={32}
            className="shrink-0 text-[var(--cyan)] dark:text-[var(--cyan)]"
          />
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-wide">
              Karyawan
            </h1>
            <p className="text-sm text-blue-100 dark:text-blue-100">
              Kelola kompensasi, kasbon, dan penggajian.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 max-sm:w-full">
          <button
            type="button"
            onClick={() => setShowProsesGaji(true)}
            className="flex items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-2.5 font-semibold hover:bg-white/15 dark:border-blue-300 dark:hover:bg-white/15 max-sm:w-full"
          >
            <CashIcon size={19} /> Proses Penggajian
          </button>
          <button
            type="button"
            onClick={() => setShowTambah(true)}
            className="flex items-center justify-center gap-2 rounded-lg bg-[var(--cyan)] px-4 py-2.5 font-semibold text-[var(--navy)] hover:bg-cyan-200 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200 max-sm:w-full"
          >
            <PlusIcon size={18} /> Tambah Karyawan
          </button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 dark:border-slate-700 dark:bg-slate-900 md:grid-cols-4">
        {[
          ["Total Karyawan", data ? totalKaryawan : "—"],
          ["Saldo Kasbon", metrik ? formatRupiah(saldoKasbon) : "—"],
          ["Kas", metrik ? formatRupiah(kas) : "—"],
          ["Modal Kas", metrik ? formatRupiah(modalKas) : "—"],
        ].map(([label, nilai]) => (
          <div key={label} className="min-w-0 md:pl-2">
            <dt className="text-sm text-slate-600 dark:text-slate-300">
              {label}
            </dt>
            <dd className="mt-0.5 font-bold tabular-nums wrap-anywhere text-[var(--navy)] dark:text-slate-100 sm:text-lg">
              {nilai}
            </dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-bold text-[var(--navy)] dark:text-slate-100">
            Daftar Karyawan{" "}
            <span className="ml-1 rounded-md bg-[var(--blue)] px-2 py-1 text-sm text-white dark:bg-[var(--cyan)] dark:text-[var(--navy)]">
              {daftar.length}
            </span>
          </h2>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="size-4 accent-[var(--blue)] dark:accent-[var(--cyan)]"
            />
            Tampilkan nonaktif
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
          <div className="relative max-sm:w-full">
            <SearchIcon
              size={18}
              className="absolute top-3 left-3 text-slate-500 dark:text-slate-400"
            />
            <input
              type="search"
              aria-label="Cari nama karyawan"
              placeholder="Cari nama karyawan..."
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-10 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)] sm:w-60"
            />
          </div>
          <select
            aria-label="Jabatan"
            value={jabatan}
            onChange={(e) => setJabatan(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)] sm:w-48"
          >
            <option value="">Semua Jabatan</option>
            {jabatan && !pilihanJabatan.includes(jabatan) && (
              <option value={jabatan}>{jabatan}</option>
            )}
            {pilihanJabatan.map((nama) => (
              <option key={nama} value={nama}>
                {nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!bisaPindah && (
        <button
          type="button"
          className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-blue-700 hover:underline dark:bg-slate-900 dark:text-[var(--cyan)]"
          onClick={() => {
            setCari("");
            setJabatan("");
            setUrutan("none");
          }}
        >
          Hapus filter dan kembali ke urutan tersimpan
        </button>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {isLoading && !data ? (
          <p
            role="status"
            className="p-8 text-center text-slate-600 dark:text-slate-300"
          >
            Memuat data karyawan...
          </p>
        ) : error && !data ? (
          <div
            role="alert"
            className="p-8 text-center text-rose-700 dark:text-rose-300"
          >
            Gagal memuat data karyawan.{" "}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => void refresh()}
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <table className="w-full table-fixed text-left max-lg:block">
            <thead className="bg-[var(--navy)] text-sm text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:block">
              <tr className="max-lg:block">
                <th
                  scope="col"
                  className="w-[24%] px-4 py-3 max-lg:block max-lg:w-full"
                  aria-sort={urutan}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setUrutan(
                        urutan === "none"
                          ? "ascending"
                          : urutan === "ascending"
                            ? "descending"
                            : "none",
                      )
                    }
                    className="hover:text-[var(--cyan)] dark:hover:text-[var(--cyan)]"
                  >
                    Nama{" "}
                    <span aria-hidden>
                      {urutan === "none"
                        ? "↕"
                        : urutan === "ascending"
                          ? "↑"
                          : "↓"}
                    </span>
                  </button>
                </th>
                <th scope="col" className="w-[15%] px-3 py-3 max-lg:sr-only">
                  Jabatan
                </th>
                <th scope="col" className="w-[25%] px-3 py-3 max-lg:sr-only">
                  Kompensasi
                </th>
                <th
                  scope="col"
                  className="w-[17%] px-3 py-3 text-right max-lg:sr-only"
                >
                  Saldo Kasbon
                </th>
                <th
                  scope="col"
                  className="w-[12%] py-3 text-center max-lg:sr-only"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="w-[7%] py-3 text-center max-lg:sr-only"
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="max-lg:block">
              {!daftar.length && (
                <tr className="max-lg:block">
                  <td
                    colSpan={6}
                    className="p-8 text-center text-slate-600 dark:text-slate-300 max-lg:block"
                  >
                    {kata || jabatan
                      ? "Tidak ada karyawan yang sesuai"
                      : "Belum ada karyawan"}
                  </td>
                </tr>
              )}
              {daftar.map((k, index) => {
                const target = { id: k.actor_id, nama: k.nama };
                return (
                  <BarisKaryawan
                    key={k.actor_id}
                    karyawan={k}
                    aksi={[
                      {
                        label: "Kasbon",
                        ikon: <CashIcon size={18} />,
                        onClick: () => setKasbonTarget(target),
                      },
                      {
                        label: "Bagi Hasil",
                        tampil: k.profit_share_percent != null,
                        ikon: <CoinIcon size={18} />,
                        onClick: () => setBagiHasilTarget(target),
                      },
                      {
                        label: "Atur Kompensasi",
                        ikon: <BriefcaseIcon size={18} />,
                        onClick: () => setKomponenTarget(target),
                      },
                      {
                        label: "Naikkan urutan",
                        tampil: bisaPindah,
                        disabled: index === 0 || urutBusy,
                        onClick: () => handlePindahUrutan(index, -1),
                      },
                      {
                        label: "Turunkan urutan",
                        tampil: bisaPindah,
                        disabled: index === daftar.length - 1 || urutBusy,
                        onClick: () => handlePindahUrutan(index, 1),
                      },
                      {
                        label: "Nonaktifkan",
                        tampil: k.is_active === 1,
                        onClick: () => handleNonaktif(k),
                      },
                      {
                        label: "Aktifkan Kembali",
                        tampil: k.is_active !== 1,
                        onClick: () => handleAktif(k),
                      },
                      {
                        label: "Hapus Permanen",
                        ikon: <TrashIcon size={18} />,
                        varian: "bahaya",
                        onClick: () => setHapusTarget(k),
                      },
                    ]}
                  />
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {notice && <ToastNotifikasi {...notice} />}

      {komponenTarget && (
        <ModalKomponenKompensasi
          actor={komponenTarget}
          onClose={() => setKomponenTarget(null)}
          onSuccess={reload}
          showNotification={showMsg}
        />
      )}

      {kasbonTarget && (
        <ModalPinjamanKaryawan
          actor={kasbonTarget}
          onClose={() => setKasbonTarget(null)}
          onSuccess={reload}
          showNotification={showMsg}
        />
      )}

      {bagiHasilTarget && (
        <ModalBagiHasil
          actor={bagiHasilTarget}
          onClose={() => setBagiHasilTarget(null)}
          onSuccess={reload}
          showNotification={showMsg}
        />
      )}

      {showProsesGaji && (
        <ModalProsesGaji
          onClose={() => setShowProsesGaji(false)}
          onSuccess={reload}
          showNotification={showMsg}
        />
      )}

      {showTambah && (
        <ModalTambahKaryawan
          onClose={() => setShowTambah(false)}
          onCreated={(actorId, nama) => {
            setShowTambah(false);
            reload();
            setKomponenTarget({ id: actorId, nama });
          }}
          showNotification={showMsg}
        />
      )}

      <DialogKonfirmasi
        show={!!hapusTarget}
        title="Hapus karyawan?"
        message={`Hapus permanen "${hapusTarget?.nama ?? ""}"? Tindakan ini tidak bisa dibatalkan. Kalau masih ada komponen gaji aktif atau saldo kasbon, sistem akan menolak — nonaktifkan saja sebagai gantinya.`}
        type="danger"
        confirmText="Hapus permanen"
        onConfirm={handleHapus}
        onCancel={() => setHapusTarget(null)}
      />
    </div>
  );
}
