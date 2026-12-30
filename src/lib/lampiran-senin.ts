import "server-only";
import { db } from "./db-unified";
import type { Lampiran } from "./senin";
import { friendlyPgError } from "./pg-error";

export const tabelLampiran = "senin_lampiran";
export async function validasiLampiran(
  uid: string,
  baru: Lampiran[],
  lama: Lampiran[],
): Promise<boolean> {
  if (baru.length > 10 || new Set(baru.map((b) => b.id)).size !== baru.length)
    return false;
  const diizinkan = new Map(lama.map((b) => [b.id, b]));
  const tambahan = baru.filter((b) => !diizinkan.has(b.id));
  if (tambahan.length) {
    const { data, error } = await db.query<Lampiran>(tabelLampiran, {
      where: { id: tambahan.map((b) => b.id), dibuat_oleh: uid },
    });
    if (error) throw new Error(friendlyPgError(error, tabelLampiran));
    for (const b of data ?? []) diizinkan.set(b.id, b);
  }
  return baru.every((b) => {
    const asli = diizinkan.get(b.id);
    return (
      asli &&
      asli.nama === b.nama &&
      asli.jenis === b.jenis &&
      asli.ukuran === b.ukuran
    );
  });
}
