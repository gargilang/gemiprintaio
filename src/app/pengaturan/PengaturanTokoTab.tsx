"use client";

import { useState, useEffect, useMemo } from "react";
import { useCachedData } from "@/lib/use-cached-data";
import { BuildingIcon } from "@/components/icons/PageIcons";
import ToastNotifikasi, {
  NotificationToastProps,
} from "@/components/ToastNotifikasi";
import { getShopSettingsAction, updateShopSettingsAction } from "./actions";
import type { PengaturanToko } from "@/types/database";

const FORM_FIELDS: Array<keyof PengaturanToko> = [
  "nama_toko",
  "slogan",
  "alamat",
  "telepon",
  "email",
  "website",
  "bank_nama",
  "bank_nomor",
  "bank_atas_nama",
  "catatan_faktur",
  "catatan_struk",
  "npwp",
  "alamat_npwp",
];

function CompanyTab() {
  const {
    data: shopSettings,
    isLoading: loading,
    error: loadError,
    mutate: mutateShopSettings,
  } = useCachedData<PengaturanToko>(
    "settings:shop",
    () => getShopSettingsAction() as Promise<PengaturanToko>,
  );
  const [form, setForm] = useState<Partial<PengaturanToko>>({});
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<NotificationToastProps | null>(null);

  // Sinkronkan data SWR ke state formulir lokal saat data awal tiba.
  useEffect(() => {
    if (shopSettings) setForm(shopSettings);
  }, [shopSettings]);

  const adaPerubahan = useMemo(() => {
    if (!shopSettings) return false;
    return FORM_FIELDS.some(
      (field) =>
        String(form[field] ?? "").trim() !==
        String(shopSettings[field] ?? "").trim(),
    );
  }, [form, shopSettings]);

  const updateField = (field: keyof PengaturanToko, value: string) => {
    setErrorMsg(null);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleReset = () => {
    if (shopSettings) {
      setForm(shopSettings);
      setErrorMsg(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    setErrorMsg(null);
    try {
      const updated = await updateShopSettingsAction({
        nama_toko: (form.nama_toko || "").trim() || "gemiprint",
        slogan: (form.slogan || "").trim() || null,
        alamat: (form.alamat || "").trim() || null,
        telepon: (form.telepon || "").trim() || null,
        email: (form.email || "").trim() || null,
        website: (form.website || "").trim() || null,
        bank_nama: (form.bank_nama || "").trim() || null,
        bank_nomor: (form.bank_nomor || "").trim() || null,
        bank_atas_nama: (form.bank_atas_nama || "").trim() || null,
        catatan_faktur: (form.catatan_faktur || "").trim() || null,
        catatan_struk: (form.catatan_struk || "").trim() || null,
        npwp: (form.npwp || "").trim() || null,
        alamat_npwp: (form.alamat_npwp || "").trim() || null,
      });
      await mutateShopSettings(updated as PengaturanToko, {
        revalidate: false,
      });
      setForm(updated);
      setNotice({ type: "success", message: "Data usaha berhasil disimpan" });
      setTimeout(() => setNotice(null), 3500);
    } catch (error) {
      const pesan =
        error instanceof Error ? error.message : "Gagal menyimpan data usaha";
      console.error("Gagal menyimpan data usaha:", error);
      setErrorMsg(pesan);
      setNotice({ type: "error", message: pesan });
      setTimeout(() => setNotice(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {notice && (
        <ToastNotifikasi type={notice.type} message={notice.message} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-[var(--navy)] to-[var(--blue)] p-3 text-white shrink-0">
            <BuildingIcon size={26} className="text-[var(--cyan)]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)] dark:text-slate-100">
              Data Usaha
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Identitas usaha untuk faktur, struk thermal, surat jalan, dan
              dokumen pajak
            </p>
          </div>
        </div>
        {adaPerubahan && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
            Ada perubahan belum disimpan
          </span>
        )}
      </div>

      {loadError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
          Gagal memuat data usaha.{" "}
          <button
            type="button"
            onClick={() => void mutateShopSettings()}
            className="font-semibold underline"
          >
            Coba Lagi
          </button>
        </div>
      ) : loading ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
          Memuat data usaha...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
            >
              {errorMsg}
            </div>
          )}

          {/* Bagian 1: Identitas & Kontak */}
          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-800/60 space-y-4">
            <h3 className="text-base font-bold text-[var(--navy)] dark:text-slate-100">
              Identitas &amp; Kontak Usaha
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextInput
                id="toko-nama"
                label="Nama Usaha"
                value={form.nama_toko || ""}
                onChange={(value) => updateField("nama_toko", value)}
                placeholder="gemiprint"
              />
              <TextInput
                id="toko-slogan"
                label="Slogan / Tagline"
                value={form.slogan || ""}
                onChange={(value) => updateField("slogan", value)}
                placeholder="Digital Printing & Advertising"
              />
              <TextInput
                id="toko-telepon"
                label="No. Telepon"
                value={form.telepon || ""}
                onChange={(value) => updateField("telepon", value)}
                placeholder="0812 3456 0525"
              />
              <TextInput
                id="toko-email"
                label="Email"
                value={form.email || ""}
                onChange={(value) => updateField("email", value)}
                placeholder="cs@gemiprint.com"
              />
              <TextInput
                id="toko-website"
                label="Situs Web / Media Sosial"
                value={form.website || ""}
                onChange={(value) => updateField("website", value)}
                placeholder="www.gemiprint.com / @gemiprint"
              />
              <TextInput
                id="toko-npwp"
                label="NPWP"
                value={form.npwp || ""}
                onChange={(value) => updateField("npwp", value)}
                placeholder="Opsional"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextArea
                id="toko-alamat"
                label="Alamat Usaha"
                value={form.alamat || ""}
                onChange={(value) => updateField("alamat", value)}
                placeholder="Alamat yang tampil di faktur dan struk"
              />
              <TextArea
                id="toko-alamat-npwp"
                label="Alamat NPWP"
                value={form.alamat_npwp || ""}
                onChange={(value) => updateField("alamat_npwp", value)}
                placeholder="Alamat resmi untuk faktur pajak (opsional)"
              />
            </div>
          </section>

          {/* Bagian 2: Rekening Pembayaran */}
          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-800/60 space-y-4">
            <h3 className="text-base font-bold text-[var(--navy)] dark:text-slate-100">
              Rekening Pembayaran
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <TextInput
                id="toko-bank-nama"
                label="Nama Bank"
                value={form.bank_nama || ""}
                onChange={(value) => updateField("bank_nama", value)}
                placeholder="BCA"
              />
              <TextInput
                id="toko-bank-nomor"
                label="Nomor Rekening"
                value={form.bank_nomor || ""}
                onChange={(value) => updateField("bank_nomor", value)}
                placeholder="6881276507"
              />
              <TextInput
                id="toko-bank-atas-nama"
                label="Atas Nama Rekening"
                value={form.bank_atas_nama || ""}
                onChange={(value) => updateField("bank_atas_nama", value)}
                placeholder="Nama pemilik rekening"
              />
            </div>
          </section>

          {/* Bagian 3: Catatan Dokumen */}
          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-800/60 space-y-4">
            <h3 className="text-base font-bold text-[var(--navy)] dark:text-slate-100">
              Catatan Dokumen Cetak
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextArea
                id="toko-catatan-faktur"
                label="Catatan Faktur"
                value={form.catatan_faktur || ""}
                onChange={(value) => updateField("catatan_faktur", value)}
                placeholder="Barang yang sudah dibawa tidak bisa ditukar/dikembalikan."
              />
              <TextArea
                id="toko-catatan-struk"
                label="Catatan Struk Thermal"
                value={form.catatan_struk || ""}
                onChange={(value) => updateField("catatan_struk", value)}
                placeholder="Barang yang sudah dibeli tidak dapat dikembalikan"
              />
            </div>
          </section>

          {/* Bilah Simpan */}
          <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Tombol ini menyimpan seluruh formulir Data Usaha di atas untuk
              faktur penjualan, bukti pembelian, struk thermal, dan dokumen
              pajak.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
              {adaPerubahan && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Batalkan Perubahan
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[var(--blue)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
              >
                {saving ? "Menyimpan..." : "Simpan Data Usaha"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

function TextInput({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </span>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30"
      />
    </label>
  );
}

function TextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </span>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[var(--blue)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]/30 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[var(--cyan)] dark:focus:ring-[var(--cyan)]/30"
      />
    </label>
  );
}

export { CompanyTab };
export default CompanyTab;
