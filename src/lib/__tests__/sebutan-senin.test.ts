import {
  cariKueriSebutan,
  daftarIdDisebut,
  menyebutPengguna,
  saringAnggotaSebutan,
  sisipkanSebutan,
  uraiTeksSebutan,
} from "@/lib/sebutan-senin";

const anggota = [
  { id: "u1", nama: "Budi" },
  { id: "u2", nama: "Budi Santoso" },
  { id: "u3", nama: "Siti Rahma" },
];

describe("sebutan-senin", () => {
  it("mendeteksi kueri @ setelah awal teks atau spasi, bukan di tengah alamat surel", () => {
    expect(cariKueriSebutan("@bu", 3)).toEqual({
      mulai: 0,
      akhir: 3,
      kata: "bu",
    });
    expect(cariKueriSebutan("Tolong cek @Siti R", 18)).toEqual({
      mulai: 11,
      akhir: 18,
      kata: "Siti R",
    });
    expect(cariKueriSebutan("hubungi gemi@gemiprint.com", 26)).toBeNull();
    expect(cariKueriSebutan("baris satu\n@si", 14)).toEqual({
      mulai: 11,
      akhir: 14,
      kata: "si",
    });
  });

  it("menyaring anggota berdasarkan nama lengkap dan menyisipkan @Nama dengan rapi", () => {
    const cocok = saringAnggotaSebutan(anggota, "santoso");
    expect(cocok).toEqual([{ id: "u2", nama: "Budi Santoso" }]);

    const kueri = cariKueriSebutan("Cek @san ya", 8)!;
    const hasil = sisipkanSebutan("Cek @san ya", kueri, "Budi Santoso");
    expect(hasil.teks).toBe("Cek @Budi Santoso ya");
    expect(hasil.kursor).toBe("Cek @Budi Santoso ".length);
  });

  it("mengurai sebutan dengan prioritas nama terpanjang dan mengabaikan surel", () => {
    const bagian = uraiTeksSebutan(
      "Halo @Budi Santoso dan @Budi, kirim ke gemi@gemiprint.com ya.",
      anggota,
    );
    expect(bagian).toEqual([
      { tipe: "teks", teks: "Halo " },
      {
        tipe: "sebutan",
        teks: "@Budi Santoso",
        uid: "u2",
        nama: "Budi Santoso",
      },
      { tipe: "teks", teks: " dan " },
      { tipe: "sebutan", teks: "@Budi", uid: "u1", nama: "Budi" },
      { tipe: "teks", teks: ", kirim ke gemi@gemiprint.com ya." },
    ]);

    expect(menyebutPengguna("Tolong @Siti Rahma cek", "u3", anggota)).toBe(
      true,
    );
    expect(menyebutPengguna("Tolong @Siti Rahma cek", "u1", anggota)).toBe(
      false,
    );
  });

  it("menutup kueri saat nama lengkap sudah selesai diikuti spasi dan menyaring anggota yang sudah disebut", () => {
    expect(cariKueriSebutan("@Siti Rahma ", 12, anggota)).toBeNull();
    expect(cariKueriSebutan("@Siti Rahma tolong", 18, anggota)).toBeNull();
    // "Budi " masih terbuka karena ada "Budi Santoso", tapi "Budi Santoso " langsung tutup.
    expect(cariKueriSebutan("@Budi ", 6, anggota)).not.toBeNull();
    expect(cariKueriSebutan("@Budi Santoso ", 14, anggota)).toBeNull();

    const sudah = daftarIdDisebut("Halo @Siti Rahma ", anggota);
    expect(sudah.has("u3")).toBe(true);
    expect(saringAnggotaSebutan(anggota, "", sudah).map((u) => u.id)).toEqual([
      "u1",
      "u2",
    ]);
  });
});
