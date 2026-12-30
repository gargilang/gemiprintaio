/** @jest-environment jsdom */
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import NotifikasiPage from "../page";
import type { NotificationLogEntry } from "@/lib/notification-log";

const mockGetNotificationLogs = jest.fn<NotificationLogEntry[], []>();
const mockClearNotificationLogs = jest.fn();

jest.mock("@/lib/notification-log", () => ({
  NOTIFICATION_LOG_UPDATED_EVENT: "notification-log-updated",
  getNotificationLogs: () => mockGetNotificationLogs(),
  clearNotificationLogs: () => mockClearNotificationLogs(),
}));

const mockUseCachedData = jest.fn();
jest.mock("@/lib/use-cached-data", () => ({
  useCachedData: (...args: unknown[]) => mockUseCachedData(...args),
}));

const NOW_ISO = new Date().toISOString();
const YESTERDAY_ISO = new Date(Date.now() - 86_400_000).toISOString();

describe("Halaman Notifikasi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetNotificationLogs.mockReturnValue([
      {
        id: "loc-1",
        type: "error",
        message: "Gagal menyimpan pembayaran faktur INV-001",
        pathname: "/piutang",
        createdAt: NOW_ISO,
      },
      {
        id: "loc-2",
        type: "success",
        message: "Data barang berhasil diperbarui",
        pathname: "/barang",
        createdAt: YESTERDAY_ISO,
      },
    ]);
    mockUseCachedData.mockReturnValue({
      data: [],
      error: undefined,
      isLoading: false,
      refresh: jest.fn(),
    });
  });

  it("mengelompokkan notifikasi dan menghitung filter sesuai pencarian", () => {
    render(<NotifikasiPage />);

    expect(screen.getByText("Hari Ini")).toBeInTheDocument();
    expect(screen.getByText("Kemarin")).toBeInTheDocument();

    // Cari "faktur" -> hanya entri error yang tersisa
    fireEvent.change(
      screen.getByLabelText(
        "Cari pesan, kode galat, halaman, atau path notifikasi",
      ),
      { target: { value: "faktur" } },
    );

    expect(
      screen.getByText("Gagal menyimpan pembayaran faktur INV-001"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Data barang berhasil diperbarui"),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Semua 1/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Gagal 1/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Berhasil 0/i }),
    ).toBeInTheDocument();
  });

  it("membatalkan penghapusan log lokal mempertahankan data", () => {
    render(<NotifikasiPage />);

    fireEvent.click(screen.getByRole("button", { name: "Hapus Log Lokal" }));
    expect(
      screen.getByText(/Hapus seluruh riwayat notifikasi lokal/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Batal" }));

    expect(mockClearNotificationLogs).not.toHaveBeenCalled();
    expect(
      screen.getByText("Gagal menyimpan pembayaran faktur INV-001"),
    ).toBeInTheDocument();
  });

  it("menampilkan peringatan fallback saat API pusat gagal", () => {
    mockUseCachedData.mockReturnValue({
      data: undefined,
      error: new Error("API tidak tersedia"),
      isLoading: false,
      refresh: jest.fn(),
    });

    render(<NotifikasiPage />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      /API notifikasi pusat sedang tidak tersedia/i,
    );
    expect(screen.getByRole("button", { name: "Coba Lagi" })).toBeInTheDocument();
    // Log lokal tetap tampil
    expect(
      screen.getByText("Gagal menyimpan pembayaran faktur INV-001"),
    ).toBeInTheDocument();
  });
});
