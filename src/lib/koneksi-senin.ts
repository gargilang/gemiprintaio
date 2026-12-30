import "server-only";
import { db } from "./db-unified";
import { decryptText, encryptText } from "./crypto";
import { friendlyPgError } from "./pg-error";

const tabel = "senin_koneksi";
const id = "google";
export async function bacaKoneksi(): Promise<string | null> {
  const { data, error } = await db.queryOne<{ token_rahasia: string }>(tabel, {
    where: { id },
  });
  if (error) throw new Error(friendlyPgError(error, tabel));
  return data ? decryptText(data.token_rahasia) : null;
}
export async function simpanKoneksi(token: string, uid: string) {
  if (!process.env.PASSWORD_ENC_SECRET)
    throw new Error("Kunci penyimpanan belum diatur.");
  const ada = await bacaKoneksi();
  const nilai = { token_rahasia: encryptText(token), dibuat_oleh: uid };
  const { error } = ada
    ? await db.update(tabel, id, nilai)
    : await db.insert(tabel, { id, ...nilai });
  if (error) throw new Error(friendlyPgError(error, tabel));
}
