"use client";

import { useCallback, useMemo, useState } from "react";
import { useCachedData, useInvalidate } from "@/lib/use-cached-data";
import { StockOpnameIcon } from "@/components/icons/PageIcons";
import DialogKonfirmasi from "@/components/DialogKonfirmasi";
import {
  cancelStockOpnameAction,
  createStockOpnameAction,
  deleteStockOpnameAction,
  getStockOpnamesAction,
  postStockOpnameAction,
  updateStockOpnameCountsAction,
} from "./actions";

import { PlusIcon, SearchIcon } from "@/components/icons/ContentIcons";
import { formatJakartaShortDate } from "@/lib/format-id";
import BarisOpname, {
  angka,
  hitungan,
  nilaiFisik,
  tidakValid,
  type BarangOpname,
  type Perubahan,
} from "./BarisOpname";

interface Sesi {
  id: string;
  nomor_opname: string;
  tanggal: string;
  status: "DRAFT" | "POSTED" | "CANCELLED";
  items: BarangOpname[];
}
const status = { DRAFT: "Draf", POSTED: "Selesai", CANCELLED: "Dibatalkan" };
const gayaKontrol =
  "min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-[var(--blue)] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-[var(--cyan)]";
const utama =
  "flex items-center justify-center gap-2 rounded-lg bg-[var(--cyan)] px-4 py-2.5 font-semibold text-[var(--navy)] hover:bg-cyan-200 disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200";
type Aksi = "Selesaikan Opname" | "Batalkan Sesi" | "Hapus Sesi";

export default function HalamanOpname() {
  const { data, isLoading, mutate, error } = useCachedData<Sesi[]>(
    "stock-opname-list",
    () => getStockOpnamesAction(),
  );
  const segarkan = useInvalidate();
  const [pilihan, pilih] = useState("");
  const [cari, setCari] = useState("");
  const [perubahan, setPerubahan] = useState<Record<string, Perubahan>>({});
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState<{
    aksi: Aksi;
    id: string;
  } | null>(null);
  const sesi = data?.find((s) => s.id === pilihan) ?? data?.[0];
  const draf = sesi?.status === "DRAFT";
  const semua = useMemo(() => sesi?.items ?? [], [sesi]);
  const ubah = useCallback((id: string, nilai: Perubahan) => {
    setPerubahan((lama) => ({ ...lama, [id]: { ...lama[id], ...nilai } }));
    setPesan("");
  }, []);
  const kelompok = useMemo(() => {
    const hasil = new Map<string, BarangOpname[]>();
    const biasa: BarangOpname[] = [];
    const kata = cari.trim().toLowerCase();
    for (const item of semua) {
      if (!(item.barang_nama || item.barang_id).toLowerCase().includes(kata))
        continue;
      if (!item.roll_variant_id) {
        biasa.push(item);
        continue;
      }
      const baris = hasil.get(item.barang_id) ?? [];
      baris.push(item);
      hasil.set(item.barang_id, baris);
    }
    return [...hasil.values(), biasa].filter((baris) => baris.length);
  }, [semua, cari]);

  const tercatat = semua.filter(
    (item) => {
      const isian = draf ? perubahan[item.id]?.fisik : undefined;
      return isian === undefined ? hitungan(item) != null : !tidakValid(isian);
    },
  ).length;
  const persen = semua.length ? Math.round((tercatat * 100) / semua.length) : 0;
  const adaKesalahan = semua.some((item) =>
    tidakValid(nilaiFisik(item, perubahan[item.id])),
  );
  const gantiSesi = (id: string) => {
    pilih(id);
    setCari("");
    setPesan("");
  };
  async function jalankan(aksi: Aksi | "Sesi Baru" | "Simpan Draf") {
    if (sibuk) return;
    setSibuk(true);
    setPesan("");
    try {
      if (aksi === "Sesi Baru") {
        const hasil = await createStockOpnameAction({});
        gantiSesi(hasil.id);
        setPesan("Sesi opname dibuat.");
      } else if (sesi) {
        if (aksi === "Hapus Sesi") {
          await deleteStockOpnameAction(sesi.id);
          gantiSesi("");
          setPesan("Sesi opname dihapus.");
        } else if (aksi === "Batalkan Sesi") {
          await cancelStockOpnameAction(sesi.id);
          setPesan("Sesi opname dibatalkan.");
        } else {
          if (!draf || adaKesalahan) return;
          // Simpan semua baris, termasuk yang tersembunyi oleh pencarian.
          await updateStockOpnameCountsAction(
            sesi.id,
            semua.map((item) => {
              const nilai = Number(nilaiFisik(item, perubahan[item.id]));
              return {
                stock_opname_item_id: item.id,
                ...(item.roll_variant_id
                  ? { counted_linear_m: nilai }
                  : { counted_qty: nilai }),
                catatan: perubahan[item.id]?.catatan ?? item.catatan ?? null,
              };
            }),
          );
          if (aksi === "Selesaikan Opname") {
            await postStockOpnameAction(sesi.id);
            segarkan("materials");
            segarkan("stock-adjustments-init");
            setPesan("Opname selesai. Stok telah diperbarui.");
          } else setPesan("Hitungan fisik tersimpan.");
        }
      }
      await mutate();
      if (aksi !== "Sesi Baru")
        setPerubahan((lama) => {
          const baru = { ...lama };
          for (const item of semua) delete baru[item.id];
          return baru;
        });
    } catch (e) {
      setPesan(e instanceof Error ? e.message : "Gagal memproses opname.");
    } finally {
      setSibuk(false);
    }
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-5 text-white shadow-lg dark:from-[var(--navy)] dark:to-blue-800 dark:text-white">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <StockOpnameIcon
              size={32}
              className="text-[var(--cyan)] dark:text-[var(--cyan)]"
            />
            Opname Stok
          </h1>
          <p className="mt-1 text-sm text-blue-50 dark:text-blue-50">
            Bandingkan stok fisik dengan stok sistem saat sesi dibuat.
          </p>
        </div>
        <button
          type="button"
          className={utama}
          disabled={sibuk}
          onClick={() => jalankan("Sesi Baru")}
        >
          <PlusIcon size={20} />
          Sesi Baru
        </button>
      </div>
      {error && (
        <div role="alert">
          Gagal memuat sesi opname.{" "}
          <button className="underline" onClick={() => mutate()}>
            Coba Lagi
          </button>
        </div>
      )}
      {sesi ? (
        <>
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-blue-100 bg-white p-4 text-[var(--navy)] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            <select
              aria-label="Sesi opname"
              value={sesi.id}
              onChange={(e) => gantiSesi(e.target.value)}
              disabled={sibuk || !!konfirmasi}
              className={gayaKontrol + " max-w-full max-sm:w-full"}
            >
              {data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nomor_opname} · {status[s.status]} ·{" "}
                  {formatJakartaShortDate(s.tanggal)}
                </option>
              ))}
            </select>
            <span className="rounded-md bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-900 dark:bg-blue-950 dark:text-cyan-200">
              {status[sesi.status]}
            </span>
            <div className="flex-1 min-w-40">
              <div className="flex justify-between gap-2 text-sm font-semibold">
                <span>
                  {tercatat} dari {semua.length} baris
                </span>
                {persen}%
              </div>
              <progress
                aria-label="Hitungan tersimpan atau diisi"
                max="100"
                value={persen}
                className="block mt-2 h-2 w-full overflow-hidden rounded-full accent-[var(--blue)] dark:accent-[var(--cyan)]"
              />
            </div>
            <label className="relative max-sm:w-full">
              <SearchIcon
                size={18}
                className="absolute top-3 left-3 text-slate-500 dark:text-slate-400"
              />
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama barang..."
                aria-label="Cari nama barang"
                className={gayaKontrol + " w-full pl-10 sm:w-60"}
              />
            </label>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white text-[var(--navy)] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            <div key={sesi.id} className="max-h-[62vh] overflow-auto">
              <table className="w-full table-fixed text-left max-lg:block">
                <thead className="sticky top-0 z-10 bg-[var(--navy)] text-center text-sm text-white dark:bg-[var(--navy)] dark:text-blue-50 max-lg:sr-only">
                  <tr>
                    <th className="w-[25%] px-4 py-3 text-left">Barang</th>
                    <th className="w-[10%]">Satuan</th>
                    <th className="w-[13%]">Stok Sistem</th>
                    <th className="w-[15%]">Stok Fisik</th>
                    <th className="w-[13%]">Selisih</th>
                    <th className="px-2 text-left">Catatan</th>
                  </tr>
                </thead>
                {kelompok.map((baris) => (
                  <tbody className="max-lg:block" key={baris[0].id}>
                    {baris.length > 1 && baris[0].roll_variant_id && (
                      <tr className="bg-blue-50 dark:bg-blue-950 max-lg:block">
                        <th
                          scope="rowgroup"
                          className="px-4 py-2 text-sm wrap-anywhere max-lg:block"
                          colSpan={6}
                        >
                          {baris[0].barang_nama} · Stok sistem{" "}
                          {angka.format(
                            baris.reduce(
                              (total, i) => total + Number(i.system_qty),
                              0,
                            ),
                          )}{" "}
                          m²
                        </th>
                      </tr>
                    )}
                    {baris.map((item) => (
                      <BarisOpname
                        key={item.id}
                        item={item}
                        perubahan={draf ? perubahan[item.id] : undefined}
                        ubah={ubah}
                        terkunci={!draf || sibuk || !!konfirmasi}
                      />
                    ))}
                  </tbody>
                ))}
              </table>
              {!kelompok.length && (
                <p className="p-8 text-center">
                  {semua.length
                    ? "Tidak ada barang yang sesuai"
                    : "Belum ada barang dalam sesi ini"}
                </p>
              )}
            </div>
            <div className="space-y-3 p-4">
              {draf && (
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Kemajuan mencakup hitungan yang diisi atau tersimpan. Semua
                  baris akan disimpan, termasuk nilai awal dari stok sistem.
                </p>
              )}
              {draf && adaKesalahan && (
                <p role="alert" className="text-rose-700 dark:text-rose-300">
                  Periksa stok fisik semua baris. Isi angka nol atau lebih.
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                {sesi.status !== "POSTED" && (
                  <button
                    className="rounded-lg px-3 py-2 text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950"
                    disabled={sibuk}
                    onClick={() =>
                      setKonfirmasi({ aksi: "Hapus Sesi", id: sesi.id })
                    }
                  >
                    Hapus Sesi
                  </button>
                )}
                {draf && (
                  <>
                    <button
                      className="rounded-lg px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-950"
                      disabled={sibuk}
                      onClick={() =>
                        setKonfirmasi({ aksi: "Batalkan Sesi", id: sesi.id })
                      }
                    >
                      Batalkan Sesi
                    </button>
                    <div className="ml-auto flex flex-wrap gap-2 max-sm:w-full">
                      <button
                        disabled={sibuk || adaKesalahan}
                        className={
                          gayaKontrol +
                          " font-semibold disabled:opacity-50 max-sm:w-full"
                        }
                        onClick={() => jalankan("Simpan Draf")}
                      >
                        Simpan Draf
                      </button>
                      <button
                        disabled={sibuk || adaKesalahan}
                        className={utama + " max-sm:w-full"}
                        onClick={() =>
                          setKonfirmasi({
                            aksi: "Selesaikan Opname",
                            id: sesi.id,
                          })
                        }
                      >
                        Selesaikan Opname
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        !error && (
          <p className="p-6 text-center">
            {isLoading
              ? "Memuat sesi..."
              : "Belum ada sesi opname. Pilih Sesi Baru untuk memulai."}
          </p>
        )
      )}
      {(pesan || sibuk) && (
        <p
          role="status"
          className="rounded-xl bg-blue-100 p-3 text-blue-900 dark:bg-blue-950 dark:text-blue-100"
        >
          {sibuk ? "Memproses..." : pesan}
        </p>
      )}
      {konfirmasi && sesi?.id === konfirmasi.id && (
        <DialogKonfirmasi
          show
          title={konfirmasi.aksi}
          type={konfirmasi.aksi === "Selesaikan Opname" ? "warning" : "danger"}
          message={
            konfirmasi.aksi === "Selesaikan Opname"
              ? `Selesaikan ${sesi.nomor_opname}? Semua baris akan disimpan, termasuk nilai awal. Selisih akan mengubah stok sistem.`
              : konfirmasi.aksi === "Hapus Sesi"
                ? `Hapus permanen ${sesi.nomor_opname}? Tindakan ini tidak dapat dibatalkan.`
                : `Batalkan ${sesi.nomor_opname}?`
          }
          onCancel={() => setKonfirmasi(null)}
          onConfirm={() => {
            setKonfirmasi(null);
            void jalankan(konfirmasi.aksi);
          }}
        />
      )}
    </div>
  );
}
