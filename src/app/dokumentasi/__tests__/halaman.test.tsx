/** @jest-environment jsdom */
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import HalamanDokumentasi from "../page";

const mockUseSearchParams = jest.fn(() => new URLSearchParams());
jest.mock("next/navigation", () => ({
  useSearchParams: () => mockUseSearchParams(),
}));

describe("Halaman Dokumentasi", () => {
  beforeEach(() => {
    mockUseSearchParams.mockReturnValue(new URLSearchParams());
  });

  it("menampilkan ringkasan modul, tab panduan, dan tautan publik", () => {
    render(<HalamanDokumentasi />);

    expect(
      screen.getByRole("heading", { name: /DOKUMENTASI/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/POS \/ Kasir, Parkir Keranjang & Penjualan/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tentang" })).toHaveAttribute(
      "href",
      "/tentang",
    );
    expect(
      screen.getByRole("link", { name: "Kebijakan Privasi" }),
    ).toHaveAttribute("href", "/kebijakan-privasi");

    // Pindah ke tab Senin.com & Drive
    fireEvent.click(screen.getByRole("tab", { name: "Senin.com & Drive" }));
    expect(
      screen.getByText(/Lampiran hingga 100 MB & Pratinjau Cepat/i),
    ).toBeInTheDocument();
  });

  it("membuka langsung kamus kode galat dan menyaring berdasarkan parameter cari", () => {
    mockUseSearchParams.mockReturnValue(
      new URLSearchParams("tab=troubleshooting&cari=ERR-403"),
    );

    render(<HalamanDokumentasi />);

    expect(screen.getByText("ERR-403")).toBeInTheDocument();
    expect(
      screen.getByText(/Tidak memiliki izin akses/i),
    ).toBeInTheDocument();
    expect(screen.queryByText("ERR-429")).not.toBeInTheDocument();
  });
});
