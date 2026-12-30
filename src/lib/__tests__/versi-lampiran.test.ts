import {
  formatSelisihUkuran,
  formatUkuranBerkas,
  kelompokkanVersiLampiran,
  periksaKandidatVersi,
  susunRiwayatLampiranDariKiriman,
} from "@/lib/versi-lampiran";
import type { RiwayatLampiran } from "@/lib/senin";

const sidikA = "a".repeat(64);
const sidikB = "b".repeat(64);
const sidikC = "c".repeat(64);

describe("versi-lampiran", () => {
  it("mengelompokkan berkas bernama sama (tidak peka huruf besar/kecil) menjadi v1, v2, v3", () => {
    const riwayat: RiwayatLampiran[] = [
      {
        id: "f1",
        nama: "Desain-Banner.pdf",
        jenis: "application/pdf",
        ukuran: 100_000,
        sidik: sidikA,
        oleh: "andi",
        waktu: "2026-12-30T01:00:00.000Z",
        sumber: "postingan",
      },
      {
        id: "f2",
        nama: "desain-banner.pdf",
        jenis: "application/pdf",
        ukuran: 120_480,
        sidik: sidikB,
        oleh: "siti",
        waktu: "2026-12-30T02:00:00.000Z",
        sumber: "komentar",
        komentarId: "k1",
      },
      {
        id: "f3",
        nama: "Desain-Banner.pdf",
        jenis: "application/pdf",
        ukuran: 115_000,
        sidik: sidikC,
        oleh: "andi",
        waktu: "2026-12-30T03:00:00.000Z",
        sumber: "postingan",
      },
    ];

    const { kelompok, versiPerId } = kelompokkanVersiLampiran(riwayat);
    expect(kelompok).toHaveLength(1);
    expect(kelompok[0].jumlahVersi).toBe(3);
    expect(kelompok[0].terbaru.versi).toBe(3);
    expect(kelompok[0].terbaru.lampiran.id).toBe("f3");
    expect(kelompok[0].versi.map((v) => v.versi)).toEqual([3, 2, 1]);
    expect(kelompok[0].versi[0].selisihUkuran).toBe(115_000 - 120_480);
    expect(kelompok[0].versi[1].selisihUkuran).toBe(120_480 - 100_000);
    expect(kelompok[0].versi[2].selisihUkuran).toBeNull();

    expect(versiPerId.get("f1")).toEqual({
      versi: 1,
      jumlahVersi: 3,
      terbaru: false,
    });
    expect(versiPerId.get("f3")).toEqual({
      versi: 3,
      jumlahVersi: 3,
      terbaru: true,
    });
  });

  it("tidak menaikkan versi saat berkas baru memiliki sidik SHA-256 identik", () => {
    const riwayat: RiwayatLampiran[] = [
      {
        id: "f1",
        nama: "nota.xlsx",
        jenis: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ukuran: 5000,
        sidik: sidikA,
        oleh: "andi",
        waktu: "2026-12-30T01:00:00.000Z",
        sumber: "postingan",
      },
      {
        id: "f2",
        nama: "nota.xlsx",
        jenis: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ukuran: 5000,
        sidik: sidikA,
        oleh: "siti",
        waktu: "2026-12-30T02:00:00.000Z",
        sumber: "komentar",
      },
    ];

    const { kelompok, versiPerId } = kelompokkanVersiLampiran(riwayat);
    expect(kelompok[0].jumlahVersi).toBe(1);
    expect(versiPerId.get("f2")).toEqual({
      versi: 1,
      jumlahVersi: 1,
      terbaru: true,
    });
  });

  it("mendeteksi kandidat unggahan baru, revisi baru, dan duplikat identik", () => {
    const riwayat: RiwayatLampiran[] = [
      {
        id: "f1",
        nama: "brosur.docx",
        jenis: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ukuran: 12_000,
        sidik: sidikA,
        oleh: "andi",
        waktu: "2026-12-30T01:00:00.000Z",
        sumber: "postingan",
      },
    ];

    expect(periksaKandidatVersi("baru.pdf", 100, sidikB, riwayat)).toEqual({
      status: "baru",
    });
    expect(periksaKandidatVersi("BROSUR.DOCX", 12_000, sidikA, riwayat)).toEqual(
      { status: "identik", versiSebelumnya: 1 },
    );
    expect(periksaKandidatVersi("brosur.docx", 14_000, sidikB, riwayat)).toEqual(
      { status: "versi_baru", versiSebelumnya: 1, versiBerikutnya: 2 },
    );
  });

  it("menyusun riwayat cadangan dari lampiran dan komentar jika riwayatLampiran kosong", () => {
    const riwayat = susunRiwayatLampiranDariKiriman({
      pembuat: "andi",
      waktu: "2026-12-30T01:00:00.000Z",
      lampiran: [{ id: "f1", nama: "a.pdf", jenis: "application/pdf", ukuran: 100 }],
      komentar: [
        {
          id: "k1",
          uid: "siti",
          waktu: "2026-12-30T02:00:00.000Z",
          isi: "Revisi",
          lampiran: [{ id: "f2", nama: "a.pdf", jenis: "application/pdf", ukuran: 200 }],
        },
      ],
    });
    expect(riwayat).toHaveLength(2);
    expect(riwayat[0].sumber).toBe("postingan");
    expect(riwayat[1].sumber).toBe("komentar");
  });

  it("memformat ukuran dan selisih ukuran dengan benar", () => {
    expect(formatUkuranBerkas(512)).toBe("512 B");
    expect(formatUkuranBerkas(2048)).toBe("2 KB");
    expect(formatSelisihUkuran(4096)).toBe("+4 KB");
    expect(formatSelisihUkuran(-2048)).toBe("-2 KB");
    expect(formatSelisihUkuran(0)).toBe("ukuran sama");
    expect(formatSelisihUkuran(null)).toBe("");
  });

  it("mengelompokkan berkas revisi bernama berbeda dalam satu rantai versi lewat grupVersi dan menyimpan catatan", () => {
    const riwayat: RiwayatLampiran[] = [
      {
        id: "f1",
        nama: "spanduk-awal.pdf",
        jenis: "application/pdf",
        ukuran: 100_000,
        sidik: sidikA,
        oleh: "andi",
        waktu: "2026-12-30T01:00:00.000Z",
        sumber: "postingan",
      },
      {
        id: "f2",
        nama: "spanduk-revisi-warna.pdf",
        jenis: "application/pdf",
        ukuran: 112_000,
        sidik: sidikB,
        grupVersi: "spanduk-awal.pdf",
        catatanVersi: "Ubah warna latar jadi biru tua",
        oleh: "siti",
        waktu: "2026-12-30T02:00:00.000Z",
        sumber: "versi",
      },
    ];

    const { kelompok } = kelompokkanVersiLampiran(riwayat);
    expect(kelompok).toHaveLength(1);
    expect(kelompok[0].kunci).toBe("spanduk-awal.pdf");
    expect(kelompok[0].jumlahVersi).toBe(2);
    expect(kelompok[0].terbaru.lampiran.nama).toBe("spanduk-revisi-warna.pdf");
    expect(kelompok[0].terbaru.catatanVersi).toBe(
      "Ubah warna latar jadi biru tua",
    );
    expect(
      periksaKandidatVersi(
        "nama-baru-lain.pdf",
        112_000,
        sidikB,
        riwayat,
        "spanduk-awal.pdf",
      ),
    ).toEqual({ status: "identik", versiSebelumnya: 2 });
    expect(
      periksaKandidatVersi(
        "spanduk-final.pdf",
        120_000,
        sidikC,
        riwayat,
        "spanduk-awal.pdf",
      ),
    ).toEqual({ status: "versi_baru", versiSebelumnya: 2, versiBerikutnya: 3 });
  });
});
