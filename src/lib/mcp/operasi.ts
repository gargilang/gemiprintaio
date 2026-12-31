import "server-only";
import { operasiUntuk, semuaJalurStatis } from "./katalog";

export type PermintaanOperasi = {
  jalur: string;
  metode: string;
  parameter: Record<string, string>;
  kueri: Record<string, string>;
  isi: Record<string, unknown>;
};

function tolak(): never {
  throw new Error("Operasi tidak tersedia atau parameter tidak sah.");
}

function periksaIsi(isi: unknown, kedalaman = 0) {
  if (kedalaman > 12) tolak();
  if (typeof isi === "number" && !Number.isFinite(isi)) tolak();
  if (typeof isi === "object" && isi !== null) {
    for (const [k, v] of Object.entries(isi)) {
      if (
        /^(?:__proto__|constructor|prototype|dibuat_oleh|updated_by_device|uid|x-session-uid|authorization|cookie|password|token|kata_sandi|password_hash|access_token|refresh_token)$/i.test(
          k,
        )
      ) {
        tolak();
      }
      periksaIsi(v, kedalaman + 1);
    }
  }
}

export function siapkanOperasi(
  role: string,
  data: PermintaanOperasi,
  mode: "tinjau" | "baca",
) {
  const r = operasiUntuk(role).find(
    (a) => a.jalur === data.jalur && a.metode === data.metode && a.mode === mode,
  );
  if (!r || !r.jalur.startsWith("/api") || (mode === "baca") !== (r.metode === "GET")) {
    tolak();
  }
  const kunci = new Set(Object.keys(data.parameter));
  const dinamis = r.jalur.includes("[");
  const jalur = r.jalur.replace(/\[(\w+)\]/g, (_, k: string) => {
    const nilai = data.parameter[k];
    if (!kunci.delete(k) || !/^[a-zA-Z0-9_-]{1,160}$/.test(nilai)) tolak();
    return nilai;
  });
  if (kunci.size || !/^(?:\/[-a-zA-Z0-9_]+)+$/.test(jalur)) tolak();
  // Cegah parameter jalur dinamis menabrak rute statis lain di katalog API.
  if (dinamis && semuaJalurStatis.has(jalur)) tolak();
  const url = new URL("https://app.gemiprint.com" + jalur);
  for (const [nama, nilai] of Object.entries(data.kueri)) {
    if (!/^[a-zA-Z_][a-zA-Z0-9_]{0,59}$/.test(nama) || nilai.length > 512) {
      tolak();
    }
    url.searchParams.set(nama, nilai);
  }
  periksaIsi(data.kueri);
  periksaIsi(data.isi);
  if (url.href.length > 2100) tolak();
  return { url: url.href, keterangan: r.keterangan };
}
