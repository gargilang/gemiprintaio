"use client";

import { useMemo, useState } from "react";
import PilihanCari from "@/components/PilihanCari";
import { TrashIcon } from "@/components/icons/ContentIcons";
import { sembunyikanPlaceholderBarang } from "@/lib/barang-placeholder";

export type DraftItemPenawaran = {
  barang_id: string;
  harga_satuan_id?: string;
  jumlah: number;
  nama_satuan: string;
  faktor_konversi: number;
  harga_satuan: number;
  panjang?: number | null;
  lebar?: number | null;
  jumlah_lembar?: number | null;
  butuh_dimensi?: boolean;
};

export type NilaiAwalPenawaran = {
  id: string;
  nomor_penawaran?: string;
  pelanggan_id?: string | null;
  status?: string;
  berlaku_sampai?: string | null;
  catatan?: string | null;
  items?: Array<{
    barang_id: string;
    harga_satuan_id?: string | null;
    jumlah: number;
    nama_satuan?: string;
    faktor_konversi?: number;
    harga_satuan: number;
    panjang?: number | null;
    lebar?: number | null;
    jumlah_lembar?: number | null;
  }>;
};

export type PayloadPenawaran = {
  pelanggan_id: string | null;
  pelanggan_nama_snapshot: string | null;
  pelanggan_kota: string | null;
  berlaku_sampai: string | null;
  status: "DRAFT" | "SENT" | "ACCEPTED";
  catatan: string;
  items: Array<{
    barang_id: string;
    harga_satuan_id?: string;
    jumlah: number;
    nama_satuan: string;
    faktor_konversi: number;
    harga_satuan: number;
    panjang: number | null;
    lebar: number | null;
    jumlah_lembar: number | null;
    subtotal: number;
  }>;
};

interface FormulirPenawaranProps {
  editData: NilaiAwalPenawaran | null;
  customers: any[];
  materials: any[];
  saving: boolean;
  onSubmit: (payload: PayloadPenawaran) => Promise<void>;
  onCancel: () => void;
}

const formatAngka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const rupiah = (nilai: number) =>
  "Rp " + new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(nilai || 0));

function siapkanItemAwal(editData: NilaiAwalPenawaran | null, materials: any[]): DraftItemPenawaran[] {
  if (!editData?.items?.length) return [];
  return editData.items.map((item) => {
    const material = materials.find((m: any) => m.id === item.barang_id);
    const isDim =
      Number(material?.butuh_dimensi_status) === 1 ||
      (Number(item.lebar) > 0 && Number(item.panjang) > 0);
    return {
      barang_id: item.barang_id,
      harga_satuan_id: item.harga_satuan_id || undefined,
      jumlah: Number(item.jumlah || 0),
      nama_satuan: item.nama_satuan || (isDim ? "m²" : "pcs"),
      faktor_konversi: Number(item.faktor_konversi || 1),
      harga_satuan: Number(item.harga_satuan || 0),
      butuh_dimensi: isDim,
      panjang: item.panjang ?? (isDim ? 0 : null),
      lebar: item.lebar ?? (isDim ? 0 : null),
      jumlah_lembar: item.jumlah_lembar ?? (isDim ? 1 : null),
    };
  });
}

export default function FormulirPenawaran({
  editData,
  customers,
  materials,
  saving,
  onSubmit,
  onCancel,
}: FormulirPenawaranProps) {
  const [customerId, setCustomerId] = useState(editData?.pelanggan_id || "");
  const [berlakuSampai, setBerlakuSampai] = useState(
    editData?.berlaku_sampai ? String(editData.berlaku_sampai).slice(0, 10) : ""
  );
  const [catatan, setCatatan] = useState(editData?.catatan || "");
  const [status, setStatus] = useState<"DRAFT" | "SENT" | "ACCEPTED">(
    editData?.status === "SENT"
      ? "SENT"
      : editData?.status === "ACCEPTED"
        ? "ACCEPTED"
        : "DRAFT"
  );
  const [items, setItems] = useState<DraftItemPenawaran[]>(() =>
    siapkanItemAwal(editData, materials)
  );
  const [barangPilihan, setBarangPilihan] = useState("");
  const [galat, setGalat] = useState("");

  const opsiBarang = useMemo(
    () =>
      sembunyikanPlaceholderBarang(materials).map((m: any) => ({
        value: m.id,
        label: m.nama,
      })),
    [materials]
  );

  const total = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + Number(item.jumlah || 0) * Number(item.harga_satuan || 0),
        0
      ),
    [items]
  );

  function tambahBarang(materialId: string) {
    if (!materialId) return;
    const material = materials.find((m: any) => m.id === materialId);
    const unit =
      material?.unit_prices?.find((u: any) => Number(u.default_status) === 1) ||
      material?.unit_prices?.[0];
    if (!material || !unit) {
      setGalat("Barang yang dipilih belum memiliki harga satuan.");
      return;
    }
    const isDim = Number(material.butuh_dimensi_status) === 1;
    setItems((prev) => [
      ...prev,
      {
        barang_id: material.id,
        harga_satuan_id: unit.id,
        jumlah: isDim ? 0 : 1,
        nama_satuan: isDim ? "m²" : unit.nama_satuan || "pcs",
        faktor_konversi: Number(unit.faktor_konversi || 1),
        harga_satuan: Number(unit.harga_jual || unit.harga_member || 0),
        butuh_dimensi: isDim,
        panjang: isDim ? 0 : null,
        lebar: isDim ? 0 : null,
        jumlah_lembar: isDim ? 1 : null,
      },
    ]);
    setBarangPilihan("");
    setGalat("");
  }

  function ubahBaris(
    index: number,
    patch: Partial<DraftItemPenawaran>
  ) {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;
        const updated = { ...row, ...patch };
        if (
          updated.butuh_dimensi &&
          ("lebar" in patch || "panjang" in patch || "jumlah_lembar" in patch)
        ) {
          const l = Number(updated.lebar) || 0;
          const p = Number(updated.panjang) || 0;
          const lbr = Math.max(1, Number(updated.jumlah_lembar) || 1);
          updated.jumlah = l * p * lbr;
        }
        return updated;
      })
    );
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    if (items.length === 0) {
      setGalat("Tambahkan minimal satu barang terlebih dahulu.");
      return;
    }
    const adaItemKosong = items.some((it) => Number(it.jumlah || 0) <= 0);
    if (adaItemKosong) {
      setGalat("Pastikan jumlah atau dimensi setiap barang lebih dari nol.");
      return;
    }
    const customer = customers.find((c: any) => c.id === customerId);
    const payload: PayloadPenawaran = {
      pelanggan_id: customerId || null,
      pelanggan_nama_snapshot: customer?.nama || null,
      pelanggan_kota: customer?.alamat || null,
      berlaku_sampai: berlakuSampai || null,
      status,
      catatan,
      items: items.map((item) => ({
        barang_id: item.barang_id,
        harga_satuan_id: item.harga_satuan_id,
        jumlah: Number(item.jumlah || 0),
        nama_satuan: item.nama_satuan,
        faktor_konversi: Number(item.faktor_konversi || 1),
        harga_satuan: Number(item.harga_satuan || 0),
        panjang: item.butuh_dimensi ? Number(item.panjang || 0) || null : null,
        lebar: item.butuh_dimensi ? Number(item.lebar || 0) || null : null,
        jumlah_lembar: item.butuh_dimensi
          ? Math.max(1, Number(item.jumlah_lembar || 1))
          : null,
        subtotal: Number(item.jumlah || 0) * Number(item.harga_satuan || 0),
      })),
    };
    try {
      await onSubmit(payload);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : "Gagal menyimpan penawaran.");
    }
  }

  const gayaInput =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30";

  return (
    <form onSubmit={kirim} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-700">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)] dark:text-slate-100">
            {editData
              ? `Ubah Penawaran ${editData.nomor_penawaran || ""}`.trim()
              : "Buat Penawaran"}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Pilih pelanggan, tambahkan barang atau ukuran cetak, lalu simpan sebagai draf atau terkirim.
          </p>
        </div>
      </div>

      {galat && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
        >
          {galat}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <label className="block space-y-1">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Pelanggan
          </span>
          <select
            aria-label="Pelanggan"
            className={gayaInput}
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
          >
            <option value="">Pelanggan Umum</option>
            {customers.map((c: any) => (
              <option key={c.id} value={c.id}>
                {c.nama}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Status Penawaran
          </span>
          <select
            aria-label="Status penawaran"
            className={gayaInput}
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as "DRAFT" | "SENT" | "ACCEPTED")
            }
          >
            <option value="DRAFT">Draf</option>
            <option value="SENT">Terkirim</option>
            {editData?.status === "ACCEPTED" && (
              <option value="ACCEPTED">Diterima</option>
            )}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Berlaku Sampai (opsional)
          </span>
          <input
            type="date"
            aria-label="Berlaku sampai"
            className={`${gayaInput} dark:[color-scheme:dark]`}
            value={berlakuSampai}
            onChange={(e) => setBerlakuSampai(e.target.value)}
          />
        </label>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40 sm:p-4">
        <div className="space-y-1">
          <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Tambah Barang ke Penawaran
          </span>
          <PilihanCari
            options={opsiBarang}
            value={barangPilihan}
            onChange={(val) => tambahBarang(val)}
            placeholder="Cari dan pilih barang..."
            emptyText="Tidak ada barang"
          />
        </div>

        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300">
            Belum ada barang dipilih. Pilih barang dari daftar di atas untuk menambahkan baris.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, index) => {
              const material = materials.find((m: any) => m.id === item.barang_id);
              const namaBarang = material?.nama || item.barang_id;
              const subtotal = Number(item.jumlah || 0) * Number(item.harga_satuan || 0);

              return (
                <div
                  key={`${item.barang_id}-${index}`}
                  className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900 sm:p-4"
                >
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-[var(--navy)] dark:text-slate-100">
                        {index + 1}. {namaBarang}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        {item.butuh_dimensi
                          ? `Barang dimensi · satuan m² (Lebar × Panjang × Lembar)`
                          : `Satuan: ${item.nama_satuan}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Hapus ${namaBarang}`}
                      onClick={() =>
                        setItems((prev) => prev.filter((_, i) => i !== index))
                      }
                      className="shrink-0 rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <TrashIcon size={18} />
                    </button>
                  </div>

                  {item.butuh_dimensi ? (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Lebar (m)
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          inputMode="decimal"
                          className={gayaInput}
                          value={item.lebar ?? ""}
                          onChange={(e) =>
                            ubahBaris(index, {
                              lebar: e.target.value === "" ? null : Number(e.target.value),
                            })
                          }
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Panjang (m)
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          inputMode="decimal"
                          className={gayaInput}
                          value={item.panjang ?? ""}
                          onChange={(e) =>
                            ubahBaris(index, {
                              panjang: e.target.value === "" ? null : Number(e.target.value),
                            })
                          }
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Lembar
                        </span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          inputMode="numeric"
                          className={gayaInput}
                          value={item.jumlah_lembar ?? 1}
                          onChange={(e) =>
                            ubahBaris(index, {
                              jumlah_lembar: Math.max(1, Math.round(Number(e.target.value) || 1)),
                            })
                          }
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Harga per m² (Rp)
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          inputMode="numeric"
                          className={`${gayaInput} tabular-nums sm:text-right`}
                          value={item.harga_satuan}
                          onChange={(e) =>
                            ubahBaris(index, {
                              harga_satuan: Number(e.target.value) || 0,
                            })
                          }
                        />
                      </label>
                      <div className="flex flex-col justify-end rounded-lg bg-blue-50 px-3 py-2 text-sm dark:bg-blue-950/40 sm:text-right">
                        <span className="text-xs text-slate-600 dark:text-slate-300">
                          {formatAngka.format(Number(item.jumlah || 0))} m² · Subtotal
                        </span>
                        <strong className="tabular-nums text-[var(--navy)] dark:text-cyan-200">
                          {rupiah(subtotal)}
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Jumlah ({item.nama_satuan})
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          inputMode="decimal"
                          className={gayaInput}
                          value={item.jumlah}
                          onChange={(e) =>
                            ubahBaris(index, { jumlah: Number(e.target.value) || 0 })
                          }
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Harga Satuan (Rp)
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          inputMode="numeric"
                          className={`${gayaInput} tabular-nums sm:text-right`}
                          value={item.harga_satuan}
                          onChange={(e) =>
                            ubahBaris(index, {
                              harga_satuan: Number(e.target.value) || 0,
                            })
                          }
                        />
                      </label>
                      <div className="flex flex-col justify-end rounded-lg bg-blue-50 px-3 py-2 text-sm dark:bg-blue-950/40 sm:text-right">
                        <span className="text-xs text-slate-600 dark:text-slate-300">
                          Subtotal
                        </span>
                        <strong className="tabular-nums text-[var(--navy)] dark:text-cyan-200">
                          {rupiah(subtotal)}
                        </strong>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <label className="block space-y-1">
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Catatan / Syarat (opsional)
        </span>
        <textarea
          aria-label="Catatan penawaran"
          rows={2}
          className={gayaInput}
          placeholder="Contoh: Harga berlaku 7 hari, belum termasuk ongkos kirim."
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
        />
      </label>

      <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-slate-700 dark:text-slate-200">
          Total Penawaran:{" "}
          <strong className="text-lg font-bold tabular-nums text-[var(--navy)] dark:text-cyan-300">
            {rupiah(total)}
          </strong>
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[var(--blue)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
          >
            {saving
              ? "Menyimpan..."
              : editData
                ? "Simpan Perubahan"
                : "Simpan Penawaran"}
          </button>
        </div>
      </div>
    </form>
  );
}
