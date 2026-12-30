export type Lampiran = {
  id: string;
  nama: string;
  jenis: string;
  ukuran: number;
  sidik?: string;
};
export type RiwayatLampiran = Lampiran & {
  oleh: string;
  waktu: string;
  sumber: "postingan" | "komentar";
  komentarId?: string;
};
export type Ruang = {
  id: string;
  nama: string;
  privat: boolean;
  anggota: string[];
};
export type Isi = {
  judul: string;
  isi: string;
  warna: string;
  tugas: string[];
  tenggat: string;
  daftar: string[];
  pilihan: string[];
  lampiran: Lampiran[];
};
export type Kiriman = Isi & {
  id: string;
  ruang: string;
  pembuat: string;
  waktu: string;
  status: "Belum Dimulai" | "Dikerjakan" | "Selesai" | "Menunggu";
  bersama: boolean;
  arsip: boolean;
  semat: boolean;
  centang: Record<string, { uid: string; waktu: string }>;
  dipilih: Record<string, number>;
  komentar: {
    id: string;
    uid: string;
    isi: string;
    waktu: string;
    lampiran: Lampiran[];
  }[];
  riwayatLampiran?: RiwayatLampiran[];
  baru: boolean;
};
export type Papan = {
  uid: string;
  admin: boolean;
  pengguna: { id: string; nama: string }[];
  ruang: Ruang[];
  kiriman: Kiriman[];
};
export type Aksi =
  | { aksi: "ruang"; nama: string; privat: boolean; anggota: string[] }
  | ({ aksi: "buat"; ruang: string; bersama: boolean } & Isi)
  | ({ aksi: "ubah"; id: string } & Isi)
  | {
      aksi: "atur";
      id: string;
      bersama?: boolean;
      arsip?: boolean;
      semat?: boolean;
      status?: Kiriman["status"];
    }
  | { aksi: "centang"; id: string; indeks: number; nilai: boolean }
  | { aksi: "pilih"; id: string; indeks: number }
  | { aksi: "komentar"; id: string; isi: string; lampiran: Lampiran[] }
  | { aksi: "baca"; id: string }
  | { aksi: "hapus"; id: string };
