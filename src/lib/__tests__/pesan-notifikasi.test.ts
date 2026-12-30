import {
  formatNotifikasiUntukTampil,
  kodeGalatNotifikasi,
  normalisasiPesanNotifikasi,
} from "@/lib/pesan-notifikasi";

describe("pesan-notifikasi", () => {
  it("menerjemahkan pesan auth guard dan HTTP berbahasa Inggris ke Bahasa Indonesia baku", () => {
    expect(normalisasiPesanNotifikasi("Forbidden")).toBe(
      "Kamu tidak memiliki izin untuk melakukan tindakan ini.",
    );
    expect(normalisasiPesanNotifikasi("Unauthorized")).toBe(
      "Sesi berakhir atau belum masuk. Silakan masuk kembali.",
    );
    expect(normalisasiPesanNotifikasi("Too many attempts")).toBe(
      "Terlalu banyak percobaan. Coba lagi beberapa saat.",
    );
    expect(normalisasiPesanNotifikasi("Failed to fetch")).toBe(
      "Koneksi ke server terputus. Periksa internet lalu coba lagi.",
    );
    expect(normalisasiPesanNotifikasi("Invalid field")).toBe(
      "Data yang dikirim tidak valid. Periksa kembali isian kamu.",
    );
  });

  it("menetapkan kode galat ERR-XXX yang konsisten untuk troubleshooting", () => {
    expect(kodeGalatNotifikasi("Forbidden")).toBe("ERR-403");
    expect(kodeGalatNotifikasi("Unauthorized")).toBe("ERR-401");
    expect(kodeGalatNotifikasi("Failed to fetch")).toBe("ERR-NET");
    expect(kodeGalatNotifikasi("Too many attempts")).toBe("ERR-429");
    expect(kodeGalatNotifikasi("Gagal mengakses Google Drive.")).toBe(
      "ERR-DRV",
    );
    expect(kodeGalatNotifikasi("[ERR-403] Kamu tidak memiliki izin")).toBe(
      "ERR-403",
    );
    expect(kodeGalatNotifikasi("Kendala tidak terduga")).toBe("ERR-000");
  });

  it("hanya menyertakan kode galat pada notifikasi bertipe error dan membuang awalan ganda", () => {
    expect(
      formatNotifikasiUntukTampil("error", "[ERR-403] Forbidden"),
    ).toEqual({
      pesan: "Kamu tidak memiliki izin untuk melakukan tindakan ini.",
      kode: "ERR-403",
    });

    expect(
      formatNotifikasiUntukTampil("success", "Pengguna berhasil diperbarui"),
    ).toEqual({
      pesan: "Pengguna berhasil diperbarui",
    });
  });
});
