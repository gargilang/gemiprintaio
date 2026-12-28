import { statusStok } from "../status-stok";

describe("Status stok barang", () => {
  it.each([
    [1, -1, "Negatif"],
    [1, 0, "Habis"],
    [1, 0.25, "Menipis"],
    [1, 4, "Menipis"],
    [1, 4.01, "Tersedia"],
    [0, 0, "Tidak dilacak"],
    [false, -1, "Tidak dilacak"],
    [true, 5, "Tersedia"],
  ] as const)("pelacakan %s dengan stok %s menjadi %s", (lacak, jumlah, hasil) => {
    expect(statusStok({
      lacak_inventori_status: lacak,
      jumlah_stok: jumlah,
      level_stok_minimum: 4,
    })).toBe(hasil);
  });
});
