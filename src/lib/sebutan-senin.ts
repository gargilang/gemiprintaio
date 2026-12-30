export type AnggotaSebutan = {
  id: string;
  nama: string;
  /** Username akun untuk sebutan `@username` yang lebih ringkas. */
  namaPengguna?: string;
};

/** Mengambil teks sebutan utama untuk anggota (utamakan username, fallback ke nama). */
export function sebutanAnggota(anggota: AnggotaSebutan): string {
  return anggota.namaPengguna?.trim() || anggota.nama.trim();
}

export type KueriSebutan = {
  mulai: number;
  akhir: number;
  kata: string;
};

export type BagianTeksSebutan =
  | { tipe: "teks"; teks: string }
  | { tipe: "sebutan"; teks: string; uid: string; nama: string };

/**
 * Mendeteksi apakah posisi kursor sedang mengetik sebutan `@...`.
 * Hanya aktif jika `@` berada di awal teks atau didahului spasi/tanda baca pembuka.
 * Jika nama lengkap anggota sudah selesai diikuti spasi (tanpa ada kandidat nama lebih panjang),
 * kueri dihentikan agar menu saran langsung tertutup.
 */
export function cariKueriSebutan(
  teks: string,
  kursor: number,
  daftar?: AnggotaSebutan[],
): KueriSebutan | null {
  const aman = Math.max(0, Math.min(kursor, teks.length));
  const sebelum = teks.slice(0, aman);
  const indeksAt = sebelum.lastIndexOf("@");
  if (indeksAt < 0) return null;

  if (indeksAt > 0 && !/[\s([{"']/.test(sebelum[indeksAt - 1])) {
    return null;
  }

  const kata = sebelum.slice(indeksAt + 1);
  // Hentikan bila ada baris baru atau terlalu panjang (> 40 karakter).
  if (/[\r\n]/.test(kata) || kata.length > 40) return null;
  // Izinkan maksimal dua spasi agar nama lengkap seperti "Budi Santoso" tetap bisa dicari.
  if ((kata.match(/\s/g) ?? []).length > 2) return null;

  if (daftar?.length && /\s/.test(kata)) {
    const kataRendah = kata.toLowerCase();
    const semuaKunci = daftar.flatMap((u) => {
      const daftarKunci = [sebutanAnggota(u), u.nama.trim()]
        .map((s) => s.toLowerCase())
        .filter(Boolean);
      return Array.from(new Set(daftarKunci));
    });
    const cocokUtuh = semuaKunci.some((k) => kataRendah.startsWith(k + " "));
    const adaLebihPanjang = semuaKunci.some(
      (k) => k.startsWith(kataRendah) && k.length > kataRendah.length,
    );
    if (cocokUtuh && !adaLebihPanjang) return null;
  }

  return { mulai: indeksAt, akhir: aman, kata };
}

/** Menyaring daftar anggota berdasarkan username maupun nama lengkap setelah `@`. */
export function saringAnggotaSebutan(
  daftar: AnggotaSebutan[],
  kata: string,
  kecualiIds?: ReadonlySet<string>,
): AnggotaSebutan[] {
  const kunci = kata.trim().toLowerCase();
  const urut = [...daftar]
    .filter((u) => !kecualiIds?.has(u.id))
    .sort((a, b) =>
      sebutanAnggota(a).localeCompare(sebutanAnggota(b), "id-ID"),
    );
  if (!kunci) return urut.slice(0, 8);
  return urut
    .filter(
      (u) =>
        sebutanAnggota(u).toLowerCase().includes(kunci) ||
        u.nama.toLowerCase().includes(kunci),
    )
    .slice(0, 8);
}

/** Menyisipkan `@Nama ` pada rentang kueri dan mengembalikan teks baru serta posisi kursor. */
export function sisipkanSebutan(
  teks: string,
  kueri: KueriSebutan,
  nama: string,
): { teks: string; kursor: number } {
  const sisipan = `@${nama.trim()} `;
  const sebelum = teks.slice(0, kueri.mulai);
  const sesudah = teks.slice(kueri.akhir).replace(/^\s+/, "");
  const hasil = sebelum + sisipan + sesudah;
  return { teks: hasil, kursor: sebelum.length + sisipan.length };
}

function lolosRegex(teks: string): string {
  return teks.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Memecah teks menjadi potongan teks biasa dan potongan `@username` (maupun `@Nama` lama)
 * yang cocok dengan anggota aktif, mengutamakan token terpanjang.
 */
export function uraiTeksSebutan(
  teks: string,
  daftar: AnggotaSebutan[],
): BagianTeksSebutan[] {
  if (!teks || !daftar.length || !teks.includes("@")) {
    return teks ? [{ tipe: "teks", teks }] : [];
  }

  const petaToken = new Map<string, AnggotaSebutan>();
  const daftarToken: string[] = [];
  for (const u of daftar) {
    const kandidat = [sebutanAnggota(u), u.nama.trim()].filter(Boolean);
    for (const token of kandidat) {
      const kunci = token.toLowerCase();
      if (!petaToken.has(kunci)) {
        petaToken.set(kunci, u);
        daftarToken.push(token);
      }
    }
  }

  if (!daftarToken.length) return [{ tipe: "teks", teks }];

  daftarToken.sort((a, b) => b.length - a.length);
  const polaNama = daftarToken.map((t) => lolosRegex(t)).join("|");
  const pola = new RegExp(
    `(^|[\\s([{"'])(@(${polaNama}))(?=$|[\\s.,!?;:)\\]"'])`,
    "gi",
  );

  const hasil: BagianTeksSebutan[] = [];
  let posisi = 0;
  let cocok: RegExpExecArray | null;

  while ((cocok = pola.exec(teks))) {
    const awalan = cocok[1] ?? "";
    const teksSebutan = cocok[2];
    const tokenCocok = cocok[3];
    const mulaiSebutan = cocok.index + awalan.length;

    if (mulaiSebutan > posisi) {
      hasil.push({ tipe: "teks", teks: teks.slice(posisi, mulaiSebutan) });
    }

    const anggota = petaToken.get(tokenCocok.toLowerCase());
    if (anggota) {
      hasil.push({
        tipe: "sebutan",
        teks: teksSebutan,
        uid: anggota.id,
        nama: anggota.nama,
      });
    } else {
      hasil.push({ tipe: "teks", teks: teksSebutan });
    }

    posisi = mulaiSebutan + teksSebutan.length;
  }

  if (posisi < teks.length) {
    hasil.push({ tipe: "teks", teks: teks.slice(posisi) });
  }

  return hasil;
}

/** Mengambil himpunan ID pengguna yang sudah disebut lewat `@Nama` di dalam teks. */
export function daftarIdDisebut(
  teks: string,
  daftar: AnggotaSebutan[],
): Set<string> {
  const hasil = new Set<string>();
  for (const bagian of uraiTeksSebutan(teks, daftar)) {
    if (bagian.tipe === "sebutan") hasil.add(bagian.uid);
  }
  return hasil;
}

export type GayaWarnaAkun = {
  kunci: string;
  sebutanLain: string;
  sebutanSaya: string;
  avatar: string;
  titik: string;
  chipAktif: string;
};

/** Palet warna akun yang kontras dan saling berbeda untuk pembedaan mention dan penugasan. */
export const PALET_WARNA_AKUN: readonly GayaWarnaAkun[] = [
  {
    kunci: "indigo",
    sebutanLain:
      "border border-indigo-200 bg-indigo-100/90 text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/75 dark:text-indigo-200",
    sebutanSaya:
      "border border-indigo-700 bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-300 dark:border-indigo-300 dark:bg-indigo-500 dark:text-white dark:ring-indigo-400/80",
    avatar:
      "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/80 dark:text-indigo-100",
    titik: "bg-indigo-500 dark:bg-indigo-400",
    chipAktif:
      "border-indigo-500 bg-indigo-50 text-indigo-900 dark:border-indigo-400 dark:bg-indigo-950/70 dark:text-indigo-100",
  },
  {
    kunci: "emerald",
    sebutanLain:
      "border border-emerald-200 bg-emerald-100/90 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/75 dark:text-emerald-200",
    sebutanSaya:
      "border border-emerald-700 bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300 dark:border-emerald-300 dark:bg-emerald-500 dark:text-white dark:ring-emerald-400/80",
    avatar:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/80 dark:text-emerald-100",
    titik: "bg-emerald-500 dark:bg-emerald-400",
    chipAktif:
      "border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-950/70 dark:text-emerald-100",
  },
  {
    kunci: "rose",
    sebutanLain:
      "border border-rose-200 bg-rose-100/90 text-rose-900 dark:border-rose-800 dark:bg-rose-950/75 dark:text-rose-200",
    sebutanSaya:
      "border border-rose-700 bg-rose-600 text-white shadow-sm ring-2 ring-rose-300 dark:border-rose-300 dark:bg-rose-500 dark:text-white dark:ring-rose-400/80",
    avatar: "bg-rose-100 text-rose-800 dark:bg-rose-900/80 dark:text-rose-100",
    titik: "bg-rose-500 dark:bg-rose-400",
    chipAktif:
      "border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-400 dark:bg-rose-950/70 dark:text-rose-100",
  },
  {
    kunci: "amber",
    sebutanLain:
      "border border-amber-200 bg-amber-100/90 text-amber-950 dark:border-amber-800 dark:bg-amber-950/75 dark:text-amber-200",
    sebutanSaya:
      "border border-amber-800 bg-amber-700 text-white shadow-sm ring-2 ring-amber-300 dark:border-amber-300 dark:bg-amber-600 dark:text-white dark:ring-amber-400/80",
    avatar:
      "bg-amber-100 text-amber-900 dark:bg-amber-900/80 dark:text-amber-100",
    titik: "bg-amber-500 dark:bg-amber-400",
    chipAktif:
      "border-amber-500 bg-amber-50 text-amber-950 dark:border-amber-400 dark:bg-amber-950/70 dark:text-amber-100",
  },
  {
    kunci: "sky",
    sebutanLain:
      "border border-sky-200 bg-sky-100/90 text-sky-900 dark:border-sky-800 dark:bg-sky-950/75 dark:text-sky-200",
    sebutanSaya:
      "border border-sky-700 bg-sky-600 text-white shadow-sm ring-2 ring-sky-300 dark:border-sky-300 dark:bg-sky-500 dark:text-white dark:ring-sky-400/80",
    avatar: "bg-sky-100 text-sky-800 dark:bg-sky-900/80 dark:text-sky-100",
    titik: "bg-sky-500 dark:bg-sky-400",
    chipAktif:
      "border-sky-500 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-950/70 dark:text-sky-100",
  },
  {
    kunci: "violet",
    sebutanLain:
      "border border-violet-200 bg-violet-100/90 text-violet-900 dark:border-violet-800 dark:bg-violet-950/75 dark:text-violet-200",
    sebutanSaya:
      "border border-violet-700 bg-violet-600 text-white shadow-sm ring-2 ring-violet-300 dark:border-violet-300 dark:bg-violet-500 dark:text-white dark:ring-violet-400/80",
    avatar:
      "bg-violet-100 text-violet-800 dark:bg-violet-900/80 dark:text-violet-100",
    titik: "bg-violet-500 dark:bg-violet-400",
    chipAktif:
      "border-violet-500 bg-violet-50 text-violet-900 dark:border-violet-400 dark:bg-violet-950/70 dark:text-violet-100",
  },
  {
    kunci: "teal",
    sebutanLain:
      "border border-teal-200 bg-teal-100/90 text-teal-900 dark:border-teal-800 dark:bg-teal-950/75 dark:text-teal-200",
    sebutanSaya:
      "border border-teal-700 bg-teal-600 text-white shadow-sm ring-2 ring-teal-300 dark:border-teal-300 dark:bg-teal-500 dark:text-white dark:ring-teal-400/80",
    avatar: "bg-teal-100 text-teal-800 dark:bg-teal-900/80 dark:text-teal-100",
    titik: "bg-teal-500 dark:bg-teal-400",
    chipAktif:
      "border-teal-500 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/70 dark:text-teal-100",
  },
  {
    kunci: "orange",
    sebutanLain:
      "border border-orange-200 bg-orange-100/90 text-orange-950 dark:border-orange-800 dark:bg-orange-950/75 dark:text-orange-200",
    sebutanSaya:
      "border border-orange-700 bg-orange-600 text-white shadow-sm ring-2 ring-orange-300 dark:border-orange-300 dark:bg-orange-500 dark:text-white dark:ring-orange-400/80",
    avatar:
      "bg-orange-100 text-orange-900 dark:bg-orange-900/80 dark:text-orange-100",
    titik: "bg-orange-500 dark:bg-orange-400",
    chipAktif:
      "border-orange-500 bg-orange-50 text-orange-950 dark:border-orange-400 dark:bg-orange-950/70 dark:text-orange-100",
  },
  {
    kunci: "fuchsia",
    sebutanLain:
      "border border-fuchsia-200 bg-fuchsia-100/90 text-fuchsia-900 dark:border-fuchsia-800 dark:bg-fuchsia-950/75 dark:text-fuchsia-200",
    sebutanSaya:
      "border border-fuchsia-700 bg-fuchsia-600 text-white shadow-sm ring-2 ring-fuchsia-300 dark:border-fuchsia-300 dark:bg-fuchsia-500 dark:text-white dark:ring-fuchsia-400/80",
    avatar:
      "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/80 dark:text-fuchsia-100",
    titik: "bg-fuchsia-500 dark:bg-fuchsia-400",
    chipAktif:
      "border-fuchsia-500 bg-fuchsia-50 text-fuchsia-900 dark:border-fuchsia-400 dark:bg-fuchsia-950/70 dark:text-fuchsia-100",
  },
  {
    kunci: "cyan",
    sebutanLain:
      "border border-cyan-200 bg-cyan-100/90 text-cyan-950 dark:border-cyan-800 dark:bg-cyan-950/75 dark:text-cyan-200",
    sebutanSaya:
      "border border-cyan-800 bg-cyan-700 text-white shadow-sm ring-2 ring-cyan-300 dark:border-cyan-300 dark:bg-cyan-600 dark:text-white dark:ring-cyan-400/80",
    avatar: "bg-cyan-100 text-cyan-900 dark:bg-cyan-900/80 dark:text-cyan-100",
    titik: "bg-cyan-500 dark:bg-cyan-400",
    chipAktif:
      "border-cyan-500 bg-cyan-50 text-cyan-950 dark:border-cyan-400 dark:bg-cyan-950/70 dark:text-cyan-100",
  },
];

function hashUid(uid: string): number {
  let h = 2166136261;
  for (let i = 0; i < uid.length; i++) {
    h ^= uid.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Mengembalikan tema warna deterministik dan unik untuk setiap akun.
 * Bila `daftarAnggota` diberikan, setiap anggota hingga jumlah palet dijamin mendapat warna berbeda.
 */
export function warnaAkun(
  uid: string,
  daftarAnggota?: readonly AnggotaSebutan[],
): GayaWarnaAkun {
  const jumlah = PALET_WARNA_AKUN.length;
  if (daftarAnggota && daftarAnggota.length > 0) {
    const unik = Array.from(new Set(daftarAnggota.map((u) => u.id))).sort(
      (a, b) => a.localeCompare(b),
    );
    const terpakai = new Set<number>();
    const peta = new Map<string, number>();
    for (const id of unik) {
      let slot = hashUid(id) % jumlah;
      if (terpakai.size < jumlah) {
        while (terpakai.has(slot)) {
          slot = (slot + 1) % jumlah;
        }
        terpakai.add(slot);
      }
      peta.set(id, slot);
    }
    const hasil = peta.get(uid);
    if (hasil !== undefined) return PALET_WARNA_AKUN[hasil];
  }
  return PALET_WARNA_AKUN[hashUid(uid) % jumlah];
}

/** Memeriksa apakah sebuah teks menyebut `uid` tertentu lewat `@Nama`. */
export function menyebutPengguna(
  teks: string,
  uid: string,
  daftar: AnggotaSebutan[],
): boolean {
  return uraiTeksSebutan(teks, daftar).some(
    (b) => b.tipe === "sebutan" && b.uid === uid,
  );
}
