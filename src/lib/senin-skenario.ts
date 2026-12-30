import type { Prioritas, Saluran } from "@/lib/senin";

/** Daftar seluruh saluran masuk kerjaan yang didukung papan Senin.com. */
export const DAFTAR_SALURAN: readonly Exclude<Saluran, "">[] = [
  "whatsapp",
  "email",
  "datang_langsung",
  "telepon",
  "internal",
] as const;

/** Label Bahasa Indonesia untuk tiap saluran masuk. */
export const LABEL_SALURAN: Record<Exclude<Saluran, "">, string> = {
  whatsapp: "WhatsApp",
  email: "Email",
  datang_langsung: "Datang Langsung",
  telepon: "Telepon",
  internal: "Internal",
};

/** Label Bahasa Indonesia untuk tiap tingkat prioritas. */
export const LABEL_PRIORITAS: Record<Prioritas, string> = {
  normal: "Normal",
  segera: "Segera",
  mendesak: "Mendesak",
};

/** Mengembalikan label saluran atau string kosong bila belum dipilih. */
export function labelSaluran(saluran?: Saluran): string {
  if (!saluran) return "";
  return LABEL_SALURAN[saluran] ?? saluran;
}

/** Mengembalikan label prioritas dengan nilai bawaan Normal. */
export function labelPrioritas(prioritas?: Prioritas): string {
  return LABEL_PRIORITAS[prioritas ?? "normal"] ?? "Normal";
}

/** Preset skenario cepat untuk mengisi warna kartu, daftar centang awal, dan panduan kontak. */
export type SkenarioSenin = {
  saluran: Exclude<Saluran, "">;
  label: string;
  deskripsi: string;
  warna: "hijau" | "biru" | "kuning" | "ungu" | "putih";
  daftar: string[];
  butuhKontak: boolean;
  placeholderKontak: string;
};

export const SKENARIO_SENIN: readonly SkenarioSenin[] = [
  {
    saluran: "whatsapp",
    label: LABEL_SALURAN.whatsapp,
    deskripsi: "Pesanan atau pertanyaan dari pesan WhatsApp",
    warna: "hijau",
    daftar: [
      "Terima & periksa berkas/ukuran",
      "Konfirmasi harga & ACC",
      "Proses cetak / pengerjaan",
      "Kabari pelanggan siap ambil",
    ],
    butuhKontak: true,
    placeholderKontak: "Nomor WA / nama kontak",
  },
  {
    saluran: "email",
    label: LABEL_SALURAN.email,
    deskripsi: "Berkas desain atau pesanan masuk lewat email",
    warna: "biru",
    daftar: [
      "Unduh & periksa berkas dari email",
      "Balas konfirmasi ke pelanggan",
      "Proses cetak / pengerjaan",
      "Kirim kabar selesai",
    ],
    butuhKontak: true,
    placeholderKontak: "Alamat email / kontak",
  },
  {
    saluran: "datang_langsung",
    label: LABEL_SALURAN.datang_langsung,
    deskripsi: "Pelanggan datang langsung ke toko",
    warna: "kuning",
    daftar: [
      "Catat ukuran, bahan, & jumlah",
      "Periksa berkas / sampel cetak",
      "Proses produksi",
      "Serah terima di toko",
    ],
    butuhKontak: true,
    placeholderKontak: "Nomor HP / catatan pelanggan",
  },
  {
    saluran: "telepon",
    label: LABEL_SALURAN.telepon,
    deskripsi: "Permintaan masuk lewat telepon toko",
    warna: "ungu",
    daftar: [
      "Catat detail permintaan",
      "Konfirmasi ulang spesifikasi & harga",
      "Kerjakan pesanan",
    ],
    butuhKontak: true,
    placeholderKontak: "Nomor telepon pelanggan",
  },
  {
    saluran: "internal",
    label: LABEL_SALURAN.internal,
    deskripsi: "Catatan, tugas rutin, atau pengumuman internal",
    warna: "putih",
    daftar: [],
    butuhKontak: false,
    placeholderKontak: "",
  },
];
