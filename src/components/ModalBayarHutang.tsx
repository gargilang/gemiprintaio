"use client";

import { useState, useEffect, useRef } from "react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { MoneyIcon } from "./icons/PageIcons";
import { ClockIcon, CheckIcon } from "./icons/ContentIcons";

interface DebtPurchase {
  id: string;
  nomor_pembelian: string;
  nomor_faktur: string;
  tanggal: string;
  vendor_name: string | null;
  total_jumlah: number;
  jumlah_dibayar: number;
  sisa_hutang: number;
  status_pembayaran: string;
}

interface PayDebtModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  currentUserId: string | null;
  onGetDebts: () => Promise<DebtPurchase[]>;
  onPayDebt: (data: {
    purchase_id: string;
    jumlah_bayar: number;
    tanggal_bayar: string;
    metode_pembayaran: string;
    referensi?: string;
    catatan?: string;
    dibuat_oleh?: string;
  }) => Promise<any>;
}

export default function ModalBayarHutang({
  isOpen,
  onClose,
  onSuccess,
  onGetDebts,
  onPayDebt,
  currentUserId,
}: PayDebtModalProps) {
  const [loading, setLoading] = useState(false);
  const [debts, setDebts] = useState<DebtPurchase[]>([]);
  const [selectedDebt, setSelectedDebt] = useState<DebtPurchase | null>(null);
  const [jumlahBayar, setJumlahBayar] = useState("");
  const [metodePembayaran, setMetodePembayaran] = useState("CASH");
  const [tanggalBayar, setTanggalBayar] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [referensi, setReferensi] = useState("");
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState("");

  const modalRef = useRef<HTMLDivElement>(null);

  useClickOutside(
    modalRef,
    () => {
      if (!loading) onClose();
    },
    isOpen,
  );

  useEffect(() => {
    if (isOpen) {
      loadDebts();
    } else {
      // Reset form when modal closes
      resetForm();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        if (!loading) onClose();
      } else if (e.key === "Enter" && selectedDebt) {
        e.preventDefault();
        handleSubmit(e as any);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isOpen, loading, selectedDebt]);

  const resetForm = () => {
    setSelectedDebt(null);
    setJumlahBayar("");
    setMetodePembayaran("CASH");
    setTanggalBayar(new Date().toISOString().split("T")[0]);
    setReferensi("");
    setCatatan("");
    setError("");
  };

  const loadDebts = async () => {
    setLoading(true);
    try {
      const data = await onGetDebts();
      setDebts(data || []);
    } catch (err) {
      console.error("Error loading debts:", err);
      setError("Terjadi kesalahan saat memuat data tagihan");
    }
    setLoading(false);
  };

  const handleSelectDebt = (debt: DebtPurchase) => {
    setSelectedDebt(debt);
    setJumlahBayar(debt.sisa_hutang.toString());
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebt) {
      setError("Pilih pembelian yang akan dibayar");
      return;
    }

    const amount = parseFloat(jumlahBayar);
    if (isNaN(amount) || amount <= 0) {
      setError("Jumlah pembayaran harus lebih dari 0");
      return;
    }

    if (amount > selectedDebt.sisa_hutang) {
      setError("Jumlah pembayaran tidak boleh melebihi sisa tagihan");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onPayDebt({
        purchase_id: selectedDebt.id,
        jumlah_bayar: amount,
        tanggal_bayar: tanggalBayar,
        metode_pembayaran: metodePembayaran,
        referensi: referensi.trim() || undefined,
        catatan: catatan.trim() || undefined,
        dibuat_oleh: currentUserId || undefined,
      });

      onSuccess();
      onClose();
      resetForm();
    } catch (err: any) {
      setError(err.message || "Gagal memproses pembayaran");
      console.error("Error paying debt:", err);
      setError("Terjadi kesalahan saat memproses pembayaran");
    }
    setLoading(false);
  };

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div
        ref={modalRef}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-[var(--navy)] to-[var(--blue)] px-6 py-4 text-white dark:from-[var(--navy)] dark:to-blue-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-white/20 p-2">
              <MoneyIcon size={22} className="text-[var(--cyan)]" />
            </div>
            <h2 className="text-lg font-bold text-white sm:text-xl">Pembayaran Tagihan</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-lg p-2 transition-all"
            disabled={loading}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6">
          {loading && !selectedDebt ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bill list */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-slate-100 mb-4">
                  Daftar Pembelian Bertagihan
                </h3>
                {debts.length === 0 ? (
                  <div className="text-center py-8 bg-green-50 dark:bg-slate-800 rounded-lg border border-green-200 dark:border-slate-700">
                    <CheckIcon
                      size={48}
                      className="mx-auto text-green-500 mb-2"
                    />
                    <p className="text-green-700 font-semibold">
                      Tidak ada tagihan pembelian
                    </p>
                    <p className="text-green-600 text-base mt-1">
                      Semua pembelian sudah lunas
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                    {debts.map((debt) => (
                      <div
                        key={debt.id}
                        onClick={() => handleSelectDebt(debt)}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedDebt?.id === debt.id
                            ? "border-indigo-500 bg-indigo-50 dark:bg-slate-800"
                            : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="font-bold text-gray-800 dark:text-slate-100">
                              {debt.nomor_faktur}
                            </div>
                            <div className="text-base text-gray-600 dark:text-slate-300">
                              {debt.nomor_pembelian}
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-base font-semibold ${
                              debt.status_pembayaran === "SEBAGIAN"
                                ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                                : "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300"
                            }`}
                          >
                            <ClockIcon size={12} className="text-[#2266ff]" />
                            {debt.status_pembayaran === "HUTANG"
                              ? "TAGIHAN"
                              : debt.status_pembayaran}
                          </span>
                        </div>
                        <div className="text-base text-gray-600 dark:text-slate-300 mb-2">
                          <div>
                            Vendor:{" "}
                            {debt.vendor_name || (
                              <span className="italic">Tanpa Vendor</span>
                            )}
                          </div>
                          <div>Tanggal: {formatDate(debt.tanggal)}</div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-slate-800">
                          <div className="text-base">
                            <div className="text-gray-600 dark:text-slate-300">
                              Total: {formatRupiah(debt.total_jumlah)}
                            </div>
                            <div className="text-gray-600 dark:text-slate-300">
                              Dibayar: {formatRupiah(debt.jumlah_dibayar)}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-base text-gray-500 dark:text-slate-400">
                              Sisa Tagihan
                            </div>
                            <div className="text-lg font-bold text-red-600 dark:text-red-400">
                              {formatRupiah(debt.sisa_hutang)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment form */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-slate-100 mb-4">
                  Form Pembayaran
                </h3>
                {!selectedDebt ? (
                  <div className="text-center py-12 bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-800">
                    <ClockIcon
                      size={48}
                      className="mx-auto text-gray-400 mb-2"
                    />
                    <p className="text-gray-600 dark:text-slate-300">
                      Pilih pembelian di sebelah kiri untuk melakukan pembayaran
                    </p>
                  </div>
                ) : (
                  <form
                    id="pay-debt-form"
                    onSubmit={handleSubmit}
                    className="space-y-4"
                  >
                    {error && (
                      <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 text-red-700 px-4 py-3 rounded-lg">
                        {error}
                      </div>
                    )}

                    <div className="bg-indigo-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 p-4 rounded-lg">
                      <div className="text-base text-indigo-800 dark:text-indigo-200 mb-2">
                        Pembelian Terpilih:
                      </div>
                      <div className="font-bold text-gray-800 dark:text-slate-100">
                        {selectedDebt.nomor_faktur}
                      </div>
                      <div className="text-base text-gray-600 dark:text-slate-300">
                        Sisa Tagihan:{" "}
                        <span className="font-bold text-red-600 dark:text-red-400">
                          {formatRupiah(selectedDebt.sisa_hutang)}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-base font-semibold text-gray-700 dark:text-slate-300 mb-2">
                        Tanggal Pembayaran *
                      </label>
                      <input
                        type="date"
                        value={tanggalBayar}
                        onChange={(e) => setTanggalBayar(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-base font-semibold text-gray-700 dark:text-slate-300 mb-2">
                        Jumlah Pembayaran (Rp) *
                      </label>
                      <input
                        type="number"
                        value={jumlahBayar}
                        onChange={(e) => setJumlahBayar(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="Masukkan jumlah pembayaran"
                        min="0"
                        step="0.01"
                        required
                      />
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setJumlahBayar(selectedDebt.sisa_hutang.toString())
                          }
                          className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 rounded text-base font-semibold hover:bg-green-200 transition-colors"
                        >
                          Lunas ({formatRupiah(selectedDebt.sisa_hutang)})
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setJumlahBayar(
                              (selectedDebt.sisa_hutang / 2).toString(),
                            )
                          }
                          className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-base font-semibold hover:bg-blue-200 transition-colors"
                        >
                          50% ({formatRupiah(selectedDebt.sisa_hutang / 2)})
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-base font-semibold text-gray-700 dark:text-slate-300 mb-2">
                        Metode Pembayaran *
                      </label>
                      <select
                        value={metodePembayaran}
                        onChange={(e) => setMetodePembayaran(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      >
                        <option value="CASH">Cash</option>
                        <option value="TRANSFER">Transfer</option>
                        <option value="GIRO">Giro</option>
                        <option value="CEK">Cek</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-base font-semibold text-gray-700 dark:text-slate-300 mb-2">
                        Referensi (No. Transaksi/Giro/Cek)
                      </label>
                      <input
                        type="text"
                        value={referensi}
                        onChange={(e) => setReferensi(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="Opsional"
                      />
                    </div>

                    <div>
                      <label className="block text-base font-semibold text-gray-700 dark:text-slate-300 mb-2">
                        Catatan
                      </label>
                      <textarea
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        rows={3}
                        placeholder="Catatan pembayaran (opsional)"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedDebt(null)}
                      className="text-base text-indigo-600 dark:text-indigo-300 hover:underline font-medium"
                      disabled={loading}
                    >
                      Ubah pilihan pembelian
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="bg-gray-50 dark:bg-slate-800 px-6 py-4 flex items-center justify-end gap-3 border-t border-gray-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-6 py-2.5 bg-white dark:bg-slate-900 border-2 border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors font-semibold disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            form="pay-debt-form"
            disabled={loading || !selectedDebt}
            className="rounded-lg bg-[var(--blue)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[var(--cyan)] dark:text-[var(--navy)] dark:hover:bg-cyan-200"
          >
            {loading ? "Memproses..." : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}
