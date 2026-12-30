import "server-only";
import { AuthGuardError } from "@/lib/auth-guard-error";
import { DEMO_READONLY_MESSAGE } from "@/lib/dataset-context";
import { db, type QueryOptions } from "@/lib/db-unified";
import { friendlyPgError } from "@/lib/pg-error";
import { validasiLampiran } from "@/lib/lampiran-senin";
import {
  kunciGrupLampiran,
  susunRiwayatLampiranDariKiriman,
} from "@/lib/versi-lampiran";
import type {
  Aksi,
  Kiriman,
  Lampiran,
  Papan,
  RiwayatLampiran,
  Ruang,
} from "@/lib/senin";

type Sesi = { uid: string; role: string };
type Profil = {
  id: string;
  nama_pengguna: string;
  nama_lengkap?: string;
  aktif_status: boolean | number;
  role: string;
};
type BarisRuang = Omit<Ruang, "anggota"> & { anggota_json: string };
type Aktivitas = {
  id: string;
  kiriman_id: string;
  dibuat_oleh: string;
  dibuat_pada: string;
  aksi: string;
  muatan_json: string;
};

function tolak(): never {
  throw new AuthGuardError(
    "Kamu tidak memiliki akses untuk tindakan ini.",
    403,
  );
}

async function semua<T>(tabel: string, opsi: QueryOptions): Promise<T[]> {
  const hasil: T[] = [];
  const limit = 500;
  for (;;) {
    const { data, error } = await db.query<T>(tabel, {
      ...opsi,
      limit,
      offset: hasil.length,
    });
    if (error) throw new AuthGuardError(friendlyPgError(error, "papan"), 500);
    hasil.push(...(data ?? []));
    if (!data || data.length < limit) return hasil;
  }
}

async function akses({ uid, role }: Sesi): Promise<Papan> {
  const adalahDemo = role === "demo";
  const [profil, ruangan] = await Promise.all([
    semua<Profil>("profil", {
      select: "id,nama_pengguna,nama_lengkap,aktif_status,role",
      orderBy: { column: "id" },
    }),
    semua<BarisRuang>("senin_ruang", {
      select: "id,nama,privat,anggota_json",
      orderBy: { column: "id" },
    }),
  ]);
  const aktifOperasional = profil.filter(
    (p) => p.aktif_status && p.role !== "demo",
  );
  const profilDemo = adalahDemo
    ? profil.find((p) => p.aktif_status && p.role === "demo")
    : undefined;
  const uidAktif = adalahDemo ? (profilDemo?.id ?? uid) : uid;
  const daftarPengguna =
    adalahDemo && profilDemo
      ? [...aktifOperasional, profilDemo]
      : aktifOperasional;

  if (!adalahDemo) {
    const saya = aktifOperasional.find((p) => p.id === uid);
    if (!saya) tolak();
  }
  const saya = daftarPengguna.find((p) => p.id === uidAktif);
  const ruang: Ruang[] = [
    { id: "umum", nama: "Umum", privat: false, anggota: [] },
  ];
  for (const r of ruangan) {
    const anggota: string[] = JSON.parse(r.anggota_json);
    if (!r.privat || anggota.includes(uidAktif))
      ruang.push({ id: r.id, nama: r.nama, privat: !!r.privat, anggota });
  }
  return {
    uid: uidAktif,
    admin: !adalahDemo && role === "admin" && saya?.role === "admin",
    ...(adalahDemo ? { hanyaBaca: true } : {}),
    pengguna: daftarPengguna.map((p) => ({
      id: p.id,
      nama: p.nama_lengkap || p.nama_pengguna,
      namaPengguna: p.nama_pengguna,
    })),
    ruang,
    kiriman: [],
  };
}

async function riwayat(papan: Papan, id?: string, ringkas = false) {
  return semua<Aktivitas>("senin_aktivitas", {
    select: ringkas
      ? "kiriman_id,dibuat_oleh,aksi"
      : "id,kiriman_id,dibuat_oleh,dibuat_pada,aksi,muatan_json",
    orderBy: { column: "urutan" },
    where: {
      ruang_id: papan.ruang.map((r) => r.id),
      ...(id ? { kiriman_id: id } : {}),
    },
  });
}

// Cukup baca penanda aktivitas tanpa menarik isi atau lampiran untuk bilah samping.
export async function jumlahBaru(sesi: Sesi) {
  const papan = await akses(sesi);
  const baru = new Set<string>();
  for (const a of await riwayat(papan, undefined, true)) {
    if (a.dibuat_oleh === papan.uid || a.aksi === "arsip" || a.aksi === "hapus")
      baru.delete(a.kiriman_id);
    else if (a.aksi !== "baca") baru.add(a.kiriman_id);
  }
  return baru.size;
}

function salinPerubahan(
  k: Kiriman,
  {
    aksi: _aksi,
    id: _id,
    ...perubahan
  }: Extract<Aksi, { aksi: "atur" | "ubah" }>,
) {
  for (const [kunci, nilai] of Object.entries(perubahan)) {
    if (nilai === undefined) continue;
    if (kunci === "tugas" && Array.isArray(nilai)) {
      k.tugas = [...new Set(nilai as string[])];
    } else {
      (k as Record<string, unknown>)[kunci] = nilai;
    }
  }
}

function catatRiwayatLampiran(
  tujuan: RiwayatLampiran[],
  daftar: Lampiran[],
  oleh: string,
  waktu: string,
  sumber: "postingan" | "komentar" | "versi",
  komentarId?: string,
) {
  for (const l of daftar) {
    if (tujuan.some((x) => x.id === l.id)) continue;
    tujuan.push({
      ...l,
      oleh,
      waktu,
      sumber,
      ...(komentarId ? { komentarId } : {}),
    });
  }
}

function susun(aktivitas: Aktivitas[], uid: string): Kiriman[] {
  const daftar = new Map<string, Kiriman>();
  for (const baris of aktivitas) {
    const { kiriman_id: id, dibuat_oleh: oleh } = baris;
    const waktu = new Date(baris.dibuat_pada).toISOString();
    const a = JSON.parse(baris.muatan_json) as Aksi;
    if (a.aksi === "buat") {
      const { aksi: _aksi, ...isi } = a;
      const riwayatLampiran: RiwayatLampiran[] = [];
      catatRiwayatLampiran(
        riwayatLampiran,
        isi.lampiran,
        oleh,
        waktu,
        "postingan",
      );
      daftar.set(id, {
        ...isi,
        tugas: [...new Set(isi.tugas ?? [])],
        saluran: isi.saluran ?? "",
        prioritas: isi.prioritas ?? "normal",
        kontakNama: isi.kontakNama ?? "",
        kontakInfo: isi.kontakInfo ?? "",
        id,
        pembuat: oleh,
        waktu,
        status: "Belum Dimulai",
        arsip: false,
        semat: false,
        centang: {},
        dipilih: {},
        komentar: [],
        riwayatLampiran,
        baru: oleh !== uid,
      });
      continue;
    }
    const k = daftar.get(id);
    if (!k) continue;
    if (a.aksi === "baca") {
      if (oleh === uid) k.baru = false;
      continue;
    }
    k.baru = oleh !== uid && baris.aksi !== "arsip";
    switch (a.aksi) {
      case "ubah":
        if (JSON.stringify(a.daftar) !== JSON.stringify(k.daftar)) {
          const lama = k.centang;
          k.centang = {};
          const sisa = [...k.daftar];
          a.daftar.forEach((teks, i) => {
            const asal = sisa.indexOf(teks);
            if (asal >= 0) {
              if (lama[asal]) k.centang[i] = lama[asal];
              sisa[asal] = "";
            }
          });
        }
        if (JSON.stringify(a.pilihan) !== JSON.stringify(k.pilihan))
          k.dipilih = {};
        salinPerubahan(k, a);
        k.saluran = k.saluran ?? "";
        k.prioritas = k.prioritas ?? "normal";
        k.kontakNama = k.kontakNama ?? "";
        k.kontakInfo = k.kontakInfo ?? "";
        k.riwayatLampiran ??= [];
        catatRiwayatLampiran(
          k.riwayatLampiran,
          a.lampiran,
          oleh,
          waktu,
          "postingan",
        );
        break;
      case "atur":
        salinPerubahan(k, a);
        break;
      case "komentar":
        k.komentar.push({
          id: baris.id,
          uid: oleh,
          waktu,
          isi: a.isi,
          lampiran: a.lampiran,
        });
        k.riwayatLampiran ??= [];
        catatRiwayatLampiran(
          k.riwayatLampiran,
          a.lampiran,
          oleh,
          waktu,
          "komentar",
          baris.id,
        );
        break;
      case "versi_lampiran": {
        const catatanBersih =
          a.catatan?.trim() || a.lampiran.catatanVersi?.trim() || undefined;
        const lampiranBaru: Lampiran = {
          ...a.lampiran,
          grupVersi: a.grupVersi,
          ...(catatanBersih ? { catatanVersi: catatanBersih } : {}),
        };
        k.riwayatLampiran ??= [];
        catatRiwayatLampiran(
          k.riwayatLampiran,
          [lampiranBaru],
          oleh,
          waktu,
          "versi",
        );
        const kunciTarget = kunciGrupLampiran(lampiranBaru);
        const indeksLama = k.lampiran.findIndex(
          (item) => kunciGrupLampiran(item) === kunciTarget,
        );
        if (indeksLama >= 0) {
          k.lampiran[indeksLama] = lampiranBaru;
        }
        break;
      }
      case "pilih":
        k.dipilih[oleh] = a.indeks;
        break;
      case "centang":
        if (a.nilai) k.centang[a.indeks] = { uid: oleh, waktu };
        else delete k.centang[a.indeks];
        break;
      case "hapus":
        daftar.delete(id);
        break;
    }
  }
  return [...daftar.values()].reverse();
}

export async function ambilPapan(sesi: Sesi, kiriman?: string): Promise<Papan> {
  const papan = await akses(sesi);
  papan.kiriman = susun(await riwayat(papan, kiriman), papan.uid);
  return papan;
}

async function simpan(tabel: string, baris: Record<string, unknown>) {
  const { error } = await db.insert(tabel, baris);
  if (error) throw new AuthGuardError(friendlyPgError(error, "papan"), 500);
}

export async function catatAksi(sesi: Sesi, a: Aksi) {
  if (sesi.role === "demo") {
    throw new AuthGuardError(DEMO_READONLY_MESSAGE, 403);
  }
  const papan = await akses(sesi);
  const { uid } = papan;
  const aktif = new Set(papan.pengguna.map((p) => p.id));
  const dasar = {
    id: crypto.randomUUID(),
    dibuat_oleh: uid,
    dibuat_pada: new Date().toISOString(),
  };
  if (a.aksi === "ruang") {
    if (a.anggota.some((id) => !aktif.has(id))) tolak();
    const anggota = a.privat ? [...new Set([uid, ...a.anggota])] : [];
    await simpan("senin_ruang", {
      ...dasar,
      nama: a.nama,
      privat: Number(a.privat),
      anggota_json: JSON.stringify(anggota),
    });
    return dasar.id;
  }
  const k =
    a.aksi === "buat" ? undefined : susun(await riwayat(papan, a.id), uid)[0];
  const ruang = papan.ruang.find(
    (r) => r.id === (a.aksi === "buat" ? a.ruang : k?.ruang),
  );
  if (!ruang) tolak();
  if (a.aksi !== "buat") {
    if (!k) tolak();
    if (
      k.arsip &&
      a.aksi !== "baca" &&
      a.aksi !== "hapus" &&
      !(a.aksi === "atur" && a.arsip === false)
    )
      tolak();
    const pengelola = k.pembuat === uid || papan.admin;
    if (a.aksi === "hapus" && !pengelola) tolak();
    if (a.aksi === "ubah" && !pengelola && !k.bersama) tolak();
    if (
      a.aksi === "atur" &&
      !pengelola &&
      (a.bersama !== undefined ||
        a.arsip !== undefined ||
        a.semat !== undefined)
    )
      tolak();
    if (
      (a.aksi === "centang" && a.indeks >= k.daftar.length) ||
      (a.aksi === "pilih" && a.indeks >= k.pilihan.length)
    ) {
      throw new AuthGuardError("Butir tidak tersedia. Muat ulang papan.", 422);
    }
    if (a.aksi === "baca" && !k.baru) return;
    if (a.aksi === "versi_lampiran") {
      const kunciTarget = a.grupVersi.trim().toLowerCase();
      const adaGrup = susunRiwayatLampiranDariKiriman(k).some(
        (item) => kunciGrupLampiran(item) === kunciTarget,
      );
      if (!adaGrup) {
        throw new AuthGuardError(
          "Lampiran asal tidak ditemukan. Muat ulang papan.",
          422,
        );
      }
    }
  }
  const tugasDiubah =
    a.aksi === "buat" || a.aksi === "ubah"
      ? a.tugas
      : a.aksi === "atur"
        ? a.tugas
        : undefined;
  if (tugasDiubah !== undefined) {
    if (
      tugasDiubah.some(
        (id) => !aktif.has(id) || (ruang.privat && !ruang.anggota.includes(id)),
      )
    )
      tolak();
  }
  const daftarLampiran =
    a.aksi === "versi_lampiran"
      ? [a.lampiran]
      : "lampiran" in a
        ? a.lampiran
        : undefined;
  if (
    daftarLampiran &&
    !(await validasiLampiran(
      uid,
      daftarLampiran,
      a.aksi === "ubah" ? (k?.lampiran ?? []) : [],
    ))
  )
    tolak();
  const muatan: Aksi =
    "tugas" in a && a.tugas !== undefined
      ? { ...a, tugas: [...new Set(a.tugas)] }
      : a;
  await simpan("senin_aktivitas", {
    ...dasar,
    ruang_id: ruang.id,
    kiriman_id: k?.id ?? dasar.id,
    aksi: a.aksi === "atur" && a.arsip ? "arsip" : a.aksi,
    muatan_json: JSON.stringify(muatan),
  });
  return dasar.id;
}
