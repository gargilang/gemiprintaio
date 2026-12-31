import { z } from "zod";

const nama = z.string().trim().min(1).max(160);
const rupiah = z
  .number()
  .int()
  .positive()
  .safe()
  .describe("Rupiah utuh, misalnya 500000 untuk 500rb.");
const meter = z
  .number()
  .min(0.001)
  .max(10000)
  .refine(
    (nilai) => Math.round(nilai * 1000) / 1000 === nilai,
    "Ukuran dalam meter dengan ketelitian hingga milimeter.",
  );
const mm = (nilai) => Math.round(nilai * 1000);

export function daftarDraf(server, izin) {
  function tambah(alat, description, inputSchema, hitung) {
    if (izin && !izin.has(alat)) return;
    server.registerTool(
      alat,
      {
        description:
          description +
          " Hanya pratinjau. Jangan mengarang data atau menyatakan sudah tersimpan.",
        inputSchema,
        annotations: { readOnlyHint: true },
      },
      (data) => ({
        content: [
          {
            type: "text",
            text: JSON.stringify({
              ...data,
              ...hitung(data),
              tersimpan: false,
            }),
          },
        ],
      }),
    );
  }

  tambah(
    "draf_penjualan_maklon",
    "Hitung selisih penjualan dan biaya vendor maklon.",
    {
      pelanggan: nama,
      produk: nama,
      vendor: nama,
      kontak_person: nama.optional(),
      telepon: z
        .string()
        .trim()
        .regex(/^\+?[0-9][0-9 ()-]{4,28}[0-9]$/)
        .optional(),
      harga_jual: rupiah,
      biaya_maklon: rupiah,
    },
    (data) => ({
      selisih_kotor: data.harga_jual - data.biaya_maklon,
      konfirmasi: [
        "Cocokkan pelanggan, vendor, kontak dan katalog sebelum membuat data baru.",
        "Periksa tanggal, rincian pekerjaan, pembayaran pelanggan dan pembayaran vendor.",
        "Gunakan POS maklon agar pembelian terkait tidak tercatat dua kali.",
      ],
    }),
  );

  tambah(
    "draf_kasbon",
    "Pratinjau tarik kasbon karyawan dalam rupiah.",
    {
      karyawan: nama,
      jumlah: rupiah,
      tanggal: z.string().date().optional(),
    },
    ({ jumlah, tanggal }) => ({
      perubahan_kas: -jumlah,
      perubahan_piutang: jumlah,
      konfirmasi: [
        ...(!tanggal ? ["Tanyakan tanggal penarikan."] : []),
        "Pastikan identitas karyawan. Hanya Admin atau Manajer yang dapat mencatat kasbon.",
        "Gunakan menu Karyawan. Buku kas diperbarui otomatis saat kasbon dicatat.",
      ],
    }),
  );

  tambah(
    "draf_penerimaan_rol",
    "Hitung luas rol yang panjangnya sama. Masukkan satu lebar per rol, termasuk lebar yang berulang.",
    {
      vendor: nama,
      barang: nama,
      lebar_m: z.array(meter).min(1).max(50),
      panjang_m: meter,
      harga_total: rupiah.optional(),
    },
    ({ lebar_m, panjang_m, harga_total }) => {
      // Hitung dalam mm² agar penjumlahan luas tetap tepat.
      const luas = lebar_m.map((lebar) => mm(lebar) * mm(panjang_m));
      return {
        rol: lebar_m.map((lebar, i) => ({
          lebar_m: lebar,
          panjang_m,
          luas_m2: luas[i] / 1e6,
        })),
        total_m2: luas.reduce((a, b) => a + b, 0) / 1e6,
        konfirmasi: [
          ...(!harga_total ? ["Tanyakan harga pembelian total."] : []),
          "Cocokkan vendor, barang, faktur dan pembayaran.",
          "Terima rol hasil potong atau konversi rol yang sudah tercatat di toko? Hindari penerimaan ganda.",
        ],
      };
    },
  );
}
