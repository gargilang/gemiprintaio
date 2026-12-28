export function statusStok(barang: {
  lacak_inventori_status: boolean | number;
  jumlah_stok: number;
  level_stok_minimum: number;
}) {
  if (!barang.lacak_inventori_status) return "Tidak dilacak";
  const jumlah = Number(barang.jumlah_stok);
  if (jumlah < 0) return "Negatif";
  if (jumlah === 0) return "Habis";
  return jumlah <= barang.level_stok_minimum ? "Menipis" : "Tersedia";
}
