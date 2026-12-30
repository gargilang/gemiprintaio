export type AnggotaSebutan = {
  id: string;
  nama: string;
};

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
    const cocokUtuh = daftar.some((u) => {
      const nama = u.nama.trim().toLowerCase();
      return nama.length > 0 && kataRendah.startsWith(nama + " ");
    });
    const adaLebihPanjang = daftar.some((u) => {
      const nama = u.nama.trim().toLowerCase();
      return nama.startsWith(kataRendah) && nama.length > kataRendah.length;
    });
    if (cocokUtuh && !adaLebihPanjang) return null;
  }

  return { mulai: indeksAt, akhir: aman, kata };
}

/** Menyaring daftar anggota berdasarkan kueri setelah `@` (memakai nama lengkap, bukan username). */
export function saringAnggotaSebutan(
  daftar: AnggotaSebutan[],
  kata: string,
  kecualiIds?: ReadonlySet<string>,
): AnggotaSebutan[] {
  const kunci = kata.trim().toLowerCase();
  const urut = [...daftar]
    .filter((u) => !kecualiIds?.has(u.id))
    .sort((a, b) => a.nama.localeCompare(b.nama, "id-ID"));
  if (!kunci) return urut.slice(0, 8);
  return urut
    .filter((u) => u.nama.toLowerCase().includes(kunci))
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
 * Memecah teks menjadi potongan teks biasa dan potongan `@Nama` yang cocok
 * dengan anggota aktif (mengutamakan nama terpanjang agar nama ganda cocok utuh).
 */
export function uraiTeksSebutan(
  teks: string,
  daftar: AnggotaSebutan[],
): BagianTeksSebutan[] {
  if (!teks || !daftar.length || !teks.includes("@")) {
    return teks ? [{ tipe: "teks", teks }] : [];
  }

  const kandidat = daftar
    .map((u) => ({ id: u.id, nama: u.nama.trim() }))
    .filter((u) => u.nama.length > 0)
    .sort((a, b) => b.nama.length - a.nama.length);

  if (!kandidat.length) return [{ tipe: "teks", teks }];

  const petaNama = new Map<string, AnggotaSebutan>();
  for (const u of kandidat) {
    const kunci = u.nama.toLowerCase();
    if (!petaNama.has(kunci)) petaNama.set(kunci, u);
  }

  const polaNama = kandidat.map((u) => lolosRegex(u.nama)).join("|");
  const pola = new RegExp(`(^|[\\s([{"'])(@(${polaNama}))(?=$|[\\s.,!?;:)\\]"'])`, "gi");

  const hasil: BagianTeksSebutan[] = [];
  let posisi = 0;
  let cocok: RegExpExecArray | null;

  while ((cocok = pola.exec(teks))) {
    const awalan = cocok[1] ?? "";
    const teksSebutan = cocok[2];
    const namaCocok = cocok[3];
    const mulaiSebutan = cocok.index + awalan.length;

    if (mulaiSebutan > posisi) {
      hasil.push({ tipe: "teks", teks: teks.slice(posisi, mulaiSebutan) });
    }

    const anggota = petaNama.get(namaCocok.toLowerCase());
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
