import "server-only";
import { db } from "@/lib/db-unified";
import { hashPayload } from "@/lib/payload-hash-util";

// Hanya simpan sidik penanda acak di tabel terkunci khusus service_role.
export async function pakaiSekali(
  jenis: "kode" | "tugas" | "operasi" | "segar",
  id: string,
): Promise<boolean> {
  if (!id) return false;
  return db.catatPemakaianMcp(hashPayload({ jenis, id }), jenis);
}

// Sidik operasi untuk mendeteksi kemungkinan transaksi ganda saat model membuat tautan baru.
function sidikOperasi(uid: string, metode: string, url: string, isi: unknown) {
  return hashPayload({
    jenis: "jejak-operasi",
    uid,
    metode,
    url,
    isi,
  });
}

export async function cekDuplikatOperasiTerbaru(
  uid: string,
  metode: string,
  url: string,
  isi: unknown,
  jendelaMenit = 10,
): Promise<boolean> {
  return db.cekPemakaianMcpTerbaru(
    sidikOperasi(uid, metode, url, isi),
    jendelaMenit,
  );
}

export async function catatJejakOperasi(
  uid: string,
  metode: string,
  url: string,
  isi: unknown,
): Promise<void> {
  await db.catatJejakOperasiMcp(sidikOperasi(uid, metode, url, isi));
}
