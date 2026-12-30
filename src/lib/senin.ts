export type Saluran =
  | ""
  | "whatsapp"
  | "email"
  | "datang_langsung"
  | "telepon"
  | "internal";
export type Prioritas = "normal" | "segera" | "mendesak";
export type Lampiran = {
  id: string;
  nama: string;
  jenis: string;
  ukuran: number;
  sidik?: string;
  grupVersi?: string;
  catatanVersi?: string;
};
export type RiwayatLampiran = Lampiran & {
  oleh: string;
  waktu: string;
  sumber: "postingan" | "komentar" | "versi";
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
  saluran?: Saluran;
  prioritas?: Prioritas;
  kontakNama?: string;
  kontakInfo?: string;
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
  saluran: Saluran;
  prioritas: Prioritas;
  kontakNama: string;
  kontakInfo: string;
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
  /** Penanda mode hanya-baca (misalnya untuk akun demo). */
  hanyaBaca?: boolean;
  pengguna: { id: string; nama: string; namaPengguna?: string }[];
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
      tugas?: string[];
      prioritas?: Prioritas;
      saluran?: Saluran;
    }
  | { aksi: "centang"; id: string; indeks: number; nilai: boolean }
  | { aksi: "pilih"; id: string; indeks: number }
  | { aksi: "komentar"; id: string; isi: string; lampiran: Lampiran[] }
  | {
      aksi: "versi_lampiran";
      id: string;
      grupVersi: string;
      lampiran: Lampiran;
      catatan?: string;
    }
  | { aksi: "baca"; id: string }
  | { aksi: "hapus"; id: string };
