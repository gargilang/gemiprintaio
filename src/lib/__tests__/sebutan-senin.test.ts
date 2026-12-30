import {
  cariKueriSebutan,
  daftarIdDisebut,
  menyebutPengguna,
  saringAnggotaSebutan,
  sebutanAnggota,
  sisipkanSebutan,
  uraiTeksSebutan,
  warnaAkun,
} from "@/lib/sebutan-senin";

const anggota = [
  { id: "u1", nama: "Budi", namaPengguna: "budi" },
  { id: "u2", nama: "Budi Santoso", namaPengguna: "budi_s" },
  { id: "u3", nama: "Siti Rahma", namaPengguna: "siti_r" },
];

describe("sebutan-senin", () => {
  it("mendeteksi kueri @ setelah awal teks atau spasi, bukan di tengah alamat surel", () => {
    expect(cariKueriSebutan("@bu", 3)).toEqual({
      mulai: 0,
      akhir: 3,
      kata: "bu",
    });
    expect(cariKueriSebutan("Tolong cek @siti", 16)).toEqual({
      mulai: 11,
      akhir: 16,
      kata: "siti",
    });
    expect(cariKueriSebutan("hubungi gemi@gemiprint.com", 26)).toBeNull();
    expect(cariKueriSebutan("baris satu\n@si", 14)).toEqual({
      mulai: 11,
      akhir: 14,
      kata: "si",
    });
  });

  it("menyaring anggota berdasarkan username maupun nama lengkap dan menyisipkan @username ringkas", () => {
    expect(saringAnggotaSebutan(anggota, "santoso")).toEqual([anggota[1]]);
    expect(saringAnggotaSebutan(anggota, "budi_s")).toEqual([anggota[1]]);

    const kueri = cariKueriSebutan("Cek @san ya", 8)!;
    const hasil = sisipkanSebutan(
      "Cek @san ya",
      kueri,
      sebutanAnggota(anggota[1]),
    );
    expect(hasil.teks).toBe("Cek @budi_s ya");
    expect(hasil.kursor).toBe("Cek @budi_s ".length);
  });

  it("mengurai sebutan @username dan @Nama lama serta mengabaikan surel", () => {
    const bagian = uraiTeksSebutan(
      "Halo @budi_s, @Siti Rahma, dan @budi, kirim ke gemi@gemiprint.com ya.",
      anggota,
    );
    expect(bagian).toEqual([
      { tipe: "teks", teks: "Halo " },
      {
        tipe: "sebutan",
        teks: "@budi_s",
        uid: "u2",
        nama: "Budi Santoso",
      },
      { tipe: "teks", teks: ", " },
      {
        tipe: "sebutan",
        teks: "@Siti Rahma",
        uid: "u3",
        nama: "Siti Rahma",
      },
      { tipe: "teks", teks: ", dan " },
      { tipe: "sebutan", teks: "@budi", uid: "u1", nama: "Budi" },
      { tipe: "teks", teks: ", kirim ke gemi@gemiprint.com ya." },
    ]);

    expect(menyebutPengguna("Tolong @siti_r cek", "u3", anggota)).toBe(true);
    expect(menyebutPengguna("Tolong @Siti Rahma cek", "u3", anggota)).toBe(
      true,
    );
    expect(menyebutPengguna("Tolong @siti_r cek", "u1", anggota)).toBe(false);
  });

  it("menutup kueri saat username selesai diikuti spasi dan menyaring anggota yang sudah disebut", () => {
    expect(cariKueriSebutan("@siti_r ", 8, anggota)).toBeNull();
    expect(cariKueriSebutan("@siti_r tolong", 14, anggota)).toBeNull();
    expect(cariKueriSebutan("@budi_s ", 8, anggota)).toBeNull();

    const sudah = daftarIdDisebut("Halo @siti_r ", anggota);
    expect(sudah.has("u3")).toBe(true);
    expect(saringAnggotaSebutan(anggota, "", sudah).map((u) => u.id)).toEqual([
      "u1",
      "u2",
    ]);
  });

  it("memberikan warna unik dan deterministik untuk setiap akun berbeda", () => {
    const kunciWarna = anggota.map((u) => warnaAkun(u.id, anggota).kunci);
    expect(new Set(kunciWarna).size).toBe(anggota.length);
    // Stabil ketika dipanggil ulang dengan urutan daftar berbeda.
    expect(warnaAkun("u2", [...anggota].reverse()).kunci).toBe(kunciWarna[1]);
  });
});
