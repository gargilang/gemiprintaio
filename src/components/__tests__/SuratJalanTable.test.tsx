import { fireEvent, render, screen, within } from "@testing-library/react";
import SuratJalanTable from "../SuratJalanTable";
import type { SuratJalan } from "@/lib/services/surat-jalan-service";

const sjTiruan = [
  {
    id: "sj-1",
    nomor_sj: "SJ-001",
    tanggal: "2026-12-28",
    pelanggan_nama: "CV Maju Bersama",
    pelanggan_alamat: "Jl. Merdeka No. 123, Gedung Blok B Lantai 4",
    nomor_faktur: "INV-001",
    status: "DRAFT",
    catatan: "Titip di pos satpam",
    items: [{ nama_barang: "Banner Flexi", qty: 2, satuan: "pcs", ukuran: "2 × 3 m" }],
  },
  {
    id: "sj-2",
    nomor_sj: "SJ-002",
    tanggal: "2026-12-27",
    pelanggan_nama: "PT Cipta Media",
    nomor_faktur: "INV-002",
    status: "TERKIRIM",
    items: [],
  },
  {
    id: "sj-3",
    nomor_sj: "SJ-003",
    tanggal: "2026-12-26",
    pelanggan_nama: "Toko Jaya",
    status: "DITERIMA",
    items: [],
  },
] as unknown as SuratJalan[];

describe("SuratJalanTable", () => {
  it("menghitung filter status dari hasil pencarian dan membuka rincian alamat/catatan", () => {
    render(
      <SuratJalanTable
        data={sjTiruan}
        loading={false}
        onPreview={jest.fn()}
        onPrint={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onAdvanceStatus={jest.fn()}
      />
    );

    const grup = within(screen.getByRole("group", { name: "Filter status surat jalan" }));
    expect(grup.getByRole("button", { name: /Semua 3/ })).toBeInTheDocument();
    expect(grup.getByRole("button", { name: /Draf 1/ })).toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "cipta" } });
    expect(grup.getByRole("button", { name: /Semua 1/ })).toBeInTheDocument();
    expect(grup.getByRole("button", { name: /Draf 0/ })).toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Rincian SJ-001" }));
    expect(screen.getByText("Titip di pos satpam")).toBeVisible();
  });

  it("membatasi Ubah/Hapus hanya pada Draf dan menutup menu tidak mengubah status", () => {
    const onAdvanceStatus = jest.fn();
    render(
      <SuratJalanTable
        data={sjTiruan}
        loading={false}
        onPreview={jest.fn()}
        onPrint={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onAdvanceStatus={onAdvanceStatus}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Aksi untuk SJ-001" }));
    expect(screen.getByRole("menuitem", { name: "Ubah" })).toBeVisible();
    expect(screen.getByRole("menuitem", { name: "Hapus" })).toBeVisible();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onAdvanceStatus).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Aksi untuk SJ-002" }));
    expect(screen.queryByRole("menuitem", { name: "Ubah" })).toBeNull();
    expect(screen.queryByRole("menuitem", { name: "Hapus" })).toBeNull();
    fireEvent.click(screen.getByRole("menuitem", { name: "Tandai Diterima" }));
    expect(onAdvanceStatus).toHaveBeenCalledWith(sjTiruan[1], "DITERIMA");

    fireEvent.click(screen.getByRole("button", { name: "Aksi untuk SJ-003" }));
    expect(screen.queryByRole("menuitem", { name: "Ubah" })).toBeNull();
    expect(screen.queryByRole("menuitem", { name: "Hapus" })).toBeNull();
  });
});
