"use client";

import { useMemo, useState } from "react";
import PilihanCari from "@/components/PilihanCari";
import { TrashIcon } from "@/components/icons/ContentIcons";
import { sembunyikanPlaceholderBarang } from "@/lib/barang-placeholder";

export type DraftItemPo = {
  barang_id: string;
  harga_satuan_id?: string;
  jumlah: number;
  nama_satuan: string;
  faktor_konversi: number;
  harga_satuan: number;
  panjang?: number | null;
  lebar?: number | null;
  jumlah_roll?: number | null;
  butuh_dimensi?: boolean;
};

export type NilaiAwalPo = {
  id: string;
  nomor_po?: string;
  vendor_id?: string | null;
  expected_date?: string | null;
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
    jumlah_roll?: number | null;
  }>;
};

export type PayloadPo = {
  vendor_id: string;
  expected_date: string | null;
  status: "DRAFT";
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
    jumlah_roll: number | null;
    subtotal: number;
  }>;
};

interface FormulirPoProps {
  editData: NilaiAwalPo | null;
  vendors: any[];
  materials: any[];
  saving: boolean;
  onSubmit: (payload: PayloadPo) => Promise<void>;
  onCancel: () => void;
}

const formatAngka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const rupiah = (nilai: number) =>
  "Rp " + new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(nilai || 0));

function siapkanItemAwal(editData: NilaiAwalPo | null, materials: any[]): DraftItemPo[] {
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
      jumlah_roll: item.jumlah_roll ?? (isDim ? 1 : null),
    };
  });
}

export default function FormulirPo({
  editData,
  vendors,
  materials,
  saving,
  onSubmit,
  onCancel,
}: FormulirPoProps) {
  const [vendorId, setVendorId] = useState(editData?.vendor_id || "");
  const [expectedDate, setExpectedDate] = useState(
    editData?.expected_date ? String(editData.expected_date).slice(0, 10) : ""
  );
  const [catatan, setCatatan] = useState(editData?.catatan || "");
  const [items, setItems] = useState<DraftItemPo[]>(() =>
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
        harga_satuan: Number(unit.harga_beli || 0),
        butuh_dimensi: isDim,
        panjang: isDim ? 0 : null,
        lebar: isDim ? 0 : null,
        jumlah_roll: isDim ? 1 : null,
      },
    ]);
    setBarangPilihan("");
    setGalat("");
  }

  function ubahBaris(index: number, patch: Partial<DraftItemPo>) {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;
        const updated = { ...row, ...patch };
        if (
          updated.butuh_dimensi &&
          ("lebar" in patch || "panjang" in patch || "jumlah_roll" in patch)
        ) {
          const l = Number(updated.lebar) || 0;
          const p = Number(updated.panjang) || 0;
          const roll = Math.max(1, Number(updated.jumlah_roll) || 1);
          updated.jumlah = l * p * roll;
        }
        return updated;
      })
    );
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    if (!vendorId) {
      setGalat("Vendor wajib dipilih.");
      return;
    }
    if (items.length === 0) {
      setGalat("Tambahkan minimal satu barang terlebih dahulu.");
      return;
    }
    if (items.some((it) => Number(it.jumlah || 0) <= 0)) {
      setGalat("Pastikan jumlah atau dimensi setiap barang lebih dari nol.");
      return;
    }
    const payload: PayloadPo = {
      vendor_id: vendorId,
      expected_date: expectedDate || null,
      status: "DRAFT",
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
        jumlah_roll: item.butuh_dimensi
          ? Math.max(1, Math.round(Number(item.jumlah_roll || 1)))
          : null,
        subtotal: Number(item.jumlah || 0) * Number(item.harga_satuan || 0),
      })),
    };
    try {
      await onSubmit(payload);
    } catch (err) {
      setGalat(
        err instanceof Error ? err.message : "Gagal menyimpan pesanan pembelian."
      );
    }
  }

  const gayaInput =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30";

  return (
    <form onSubmit={kirim} className="space-y-5">
      <div className="border-b border-slate-200 pb-3 dark:border-slate-700">
        <h2 className="text-xl font-bold text-[var(--navy)] dark:text-slate-100">
          {editData
            ? `Ubah Draf Pesanan ${editData.nomor_po || ""}`.trim()
            : "Buat Pesanan Pembelian"}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Pilih vendor dan barang yang dipesan. Pesanan disimpan sebagai draf sebelum dikirim ke vendor.
        </p>
      </div>

      {galat && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200"
        >
          {galat}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Vendor *
          </span>
          <select
            aria-label="Vendor"
            disabled={saving}
            className={gayaInput}
            value={vendorId}
            onChange={(e) => setVendorId(e.target.value)}
          >
            <option value="">Pilih vendor</option>
            {vendors.map((v: any) => (
              <option key={v.id} value={v.id}>
                {v.nama_perusahaan}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Perkiraan Tiba (opsional)
          </span>
          <input
            type="date"
            aria-label="Perkiraan tiba"
            disabled={saving}
            className={`${gayaInput} dark:[color-scheme:dark]`}
            value={expectedDate}
            onChange={(e) => setExpectedDate(e.target.value)}
          />
        </label>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40 sm:p-4">
        <div className="space-y-1">
          <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Tambah Barang ke Pesanan
          </span>
          <PilihanCari
            options={opsiBarang}
            value={barangPilihan}
            onChange={(val) => tambahBarang(val)}
            placeholder="Cari dan pilih barang..."
            emptyText="Tidak ada barang"
            disabled={saving}
          />
        </div>

        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300">
            Belum ada barang dipilih. Pilih barang dari daftar di atas untuk menambahkan baris pesanan.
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
                          ? "Barang rol/dimensi · satuan m² (Lebar × Panjang × Jumlah Rol)"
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
                          Lebar rol (m)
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
                          Panjang rol (m)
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
                          Jumlah Rol
                        </span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          inputMode="numeric"
                          className={gayaInput}
                          value={item.jumlah_roll ?? 1}
                          onChange={(e) =>
                            ubahBaris(index, {
                              jumlah_roll: Math.max(1, Math.round(Number(e.target.value) || 1)),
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
                            ubahBaris(index, { harga_satuan: Number(e.target.value) || 0 })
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
                            ubahBaris(index, { harga_satuan: Number(e.target.value) || 0 })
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
          Catatan (opsional)
        </span>
        <textarea
          aria-label="Catatan pesanan"
          rows={2}
          className={gayaInput}
          placeholder="Catatan pengiriman atau spesifikasi tambahan."
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
        />
      </label>

      <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-slate-700 dark:text-slate-200">
          Total Pesanan:{" "}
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
                : "Simpan Pesanan Pembelian"}
          </button>
        </div>
      </div>
    </form>
  );
}
