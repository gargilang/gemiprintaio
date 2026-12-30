import type { Kiriman, Lampiran, RiwayatLampiran } from "./senin";

export type EntriVersiLampiran = {
  versi: number;
  lampiran: Lampiran;
  oleh: string;
  waktu: string;
  sumber: "postingan" | "komentar" | "versi";
  komentarId?: string;
  catatanVersi?: string;
  selisihUkuran: number | null;
};

export type KelompokVersiLampiran = {
  kunci: string;
  nama: string;
  terbaru: EntriVersiLampiran;
  /** Diurutkan dari versi terbaru ke versi paling awal. */
  versi: EntriVersiLampiran[];
  jumlahVersi: number;
};

export type InfoVersiLampiran = {
  versi: number;
  jumlahVersi: number;
  terbaru: boolean;
};

export type HasilKandidatVersi =
  | { status: "baru" }
  | { status: "identik"; versiSebelumnya: number }
  | { status: "versi_baru"; versiSebelumnya: number; versiBerikutnya: number };

/** Menormalisasi nama berkas agar pengelompokan versi tidak peka huruf besar/kecil. */
export function kunciNamaBerkas(nama: string): string {
  return nama.trim().toLowerCase();
}

/** Menentukan kunci grup versi berkas (memakai `grupVersi` eksplisit bila ada, jika tidak memakai nama berkas). */
export function kunciGrupLampiran(
  lampiran: Pick<Lampiran, "nama" | "grupVersi">,
): string {
  return lampiran.grupVersi?.trim()
    ? lampiran.grupVersi.trim().toLowerCase()
    : kunciNamaBerkas(lampiran.nama);
}

/**
 * Mengambil seluruh riwayat lampiran suatu postingan secara kronologis.
 * Jika data lama belum memiliki `riwayatLampiran`, riwayat disusun dari lampiran postingan dan komentar.
 */
export function susunRiwayatLampiranDariKiriman(
  k: Pick<
    Kiriman,
    "lampiran" | "komentar" | "pembuat" | "waktu" | "riwayatLampiran"
  >,
): RiwayatLampiran[] {
  if (k.riwayatLampiran && k.riwayatLampiran.length > 0) {
    return k.riwayatLampiran;
  }
  const daftar: RiwayatLampiran[] = [];
  const sudah = new Set<string>();
  for (const l of k.lampiran) {
    if (sudah.has(l.id)) continue;
    sudah.add(l.id);
    daftar.push({
      ...l,
      oleh: k.pembuat,
      waktu: k.waktu,
      sumber: "postingan",
    });
  }
  for (const c of k.komentar) {
    for (const l of c.lampiran) {
      if (sudah.has(l.id)) continue;
      sudah.add(l.id);
      daftar.push({
        ...l,
        oleh: c.uid,
        waktu: c.waktu,
        sumber: "komentar",
        komentarId: c.id,
      });
    }
  }
  return daftar;
}

/**
 * Mengelompokkan riwayat lampiran berdasarkan nama berkas dan menetapkan nomor versi (v1, v2, ...).
 * Berkas dengan nama sama dan sidik SHA-256 identik tidak menaikkan nomor versi.
 */
export function kelompokkanVersiLampiran(riwayat: RiwayatLampiran[]): {
  kelompok: KelompokVersiLampiran[];
  versiPerId: Map<string, InfoVersiLampiran>;
} {
  const petaKelompok = new Map<string, EntriVersiLampiran[]>();
  const urutanKunci: string[] = [];
  const idSudah = new Set<string>();
  const idKeNomor = new Map<string, { kunci: string; versi: number }>();

  for (const item of riwayat) {
    if (idSudah.has(item.id)) continue;
    idSudah.add(item.id);

    const kunci = kunciGrupLampiran(item);
    let daftarVersi = petaKelompok.get(kunci);
    if (!daftarVersi) {
      daftarVersi = [];
      petaKelompok.set(kunci, daftarVersi);
      urutanKunci.push(kunci);
    }

    const sebelumnya = daftarVersi[daftarVersi.length - 1];
    if (
      sebelumnya &&
      item.sidik &&
      sebelumnya.lampiran.sidik &&
      item.sidik === sebelumnya.lampiran.sidik
    ) {
      // Isi identik dengan versi terakhir; rujuk nomor versi yang sama.
      idKeNomor.set(item.id, { kunci, versi: sebelumnya.versi });
      continue;
    }

    const nomor = sebelumnya ? sebelumnya.versi + 1 : 1;
    const entri: EntriVersiLampiran = {
      versi: nomor,
      lampiran: {
        id: item.id,
        nama: item.nama,
        jenis: item.jenis,
        ukuran: item.ukuran,
        ...(item.sidik ? { sidik: item.sidik } : {}),
        ...(item.grupVersi ? { grupVersi: item.grupVersi } : {}),
        ...(item.catatanVersi ? { catatanVersi: item.catatanVersi } : {}),
      },
      oleh: item.oleh,
      waktu: item.waktu,
      sumber: item.sumber,
      ...(item.komentarId ? { komentarId: item.komentarId } : {}),
      ...(item.catatanVersi ? { catatanVersi: item.catatanVersi } : {}),
      selisihUkuran: sebelumnya ? item.ukuran - sebelumnya.lampiran.ukuran : null,
    };
    daftarVersi.push(entri);
    idKeNomor.set(item.id, { kunci, versi: nomor });
  }

  const kelompok: KelompokVersiLampiran[] = [];
  const jumlahPerKunci = new Map<string, number>();

  for (const kunci of urutanKunci) {
    const daftar = petaKelompok.get(kunci)!;
    const terbaru = daftar[daftar.length - 1];
    jumlahPerKunci.set(kunci, terbaru.versi);
    kelompok.push({
      kunci,
      nama: terbaru.lampiran.nama,
      terbaru,
      versi: [...daftar].reverse(),
      jumlahVersi: terbaru.versi,
    });
  }

  const versiPerId = new Map<string, InfoVersiLampiran>();
  for (const [id, info] of idKeNomor) {
    const jumlahVersi = jumlahPerKunci.get(info.kunci) ?? info.versi;
    versiPerId.set(id, {
      versi: info.versi,
      jumlahVersi,
      terbaru: info.versi === jumlahVersi,
    });
  }

  return { kelompok, versiPerId };
}

/**
 * Memeriksa apakah berkas yang hendak diunggah merupakan berkas baru,
 * versi revisi baru, atau duplikat identik terhadap riwayat lampiran postingan.
 */
export function periksaKandidatVersi(
  nama: string,
  ukuran: number,
  sidik: string | undefined,
  riwayat: RiwayatLampiran[],
  grupTarget?: string,
): HasilKandidatVersi {
  const { kelompok } = kelompokkanVersiLampiran(riwayat);
  const kunci = grupTarget?.trim()
    ? grupTarget.trim().toLowerCase()
    : kunciNamaBerkas(nama);
  const cocok = kelompok.find((g) => g.kunci === kunci);
  if (!cocok) return { status: "baru" };

  const terakhir = cocok.terbaru;
  if (
    sidik &&
    terakhir.lampiran.sidik &&
    sidik === terakhir.lampiran.sidik
  ) {
    return { status: "identik", versiSebelumnya: terakhir.versi };
  }
  if (!sidik && !terakhir.lampiran.sidik && ukuran === terakhir.lampiran.ukuran) {
    return { status: "identik", versiSebelumnya: terakhir.versi };
  }
  return {
    status: "versi_baru",
    versiSebelumnya: terakhir.versi,
    versiBerikutnya: terakhir.versi + 1,
  };
}

/** Menghitung sidik SHA-256 (hex) berkas di peramban untuk deteksi versi akurat. */
export async function hitungSidikBerkas(
  berkas: Blob,
): Promise<string | undefined> {
  try {
    if (
      typeof globalThis.crypto?.subtle?.digest !== "function" ||
      typeof berkas.arrayBuffer !== "function"
    ) {
      return undefined;
    }
    const buf = await berkas.arrayBuffer();
    const hash = await globalThis.crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return undefined;
  }
}

/** Memformat ukuran berkas ringkas dalam Bahasa Indonesia (B / KB / MB). */
export function formatUkuranBerkas(byte: number): string {
  if (byte < 1024) return `${byte} B`;
  if (byte < 1024 * 1024) return `${Math.ceil(byte / 1024)} KB`;
  return `${(byte / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

/** Memformat selisih ukuran antarversi (+12 KB / -4 KB / ukuran sama). */
export function formatSelisihUkuran(selisih: number | null): string {
  if (selisih === null) return "";
  if (selisih === 0) return "ukuran sama";
  const tanda = selisih > 0 ? "+" : "-";
  return `${tanda}${formatUkuranBerkas(Math.abs(selisih))}`;
}
