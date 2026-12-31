import "server-only";
import { operasiUntuk } from "./katalog";

export interface PanduanOperasiItem {
  topik: string;
  metode: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  jalur: string;
  ringkasan: string;
  parameter_jalur?: Record<string, string>;
  kueri?: Record<string, string>;
  isi_wajib?: Record<string, string>;
  isi_opsional?: Record<string, string>;
  contoh_isi?: Record<string, unknown>;
  catatan?: string[];
}

export interface AlurKerjaBisnis {
  topik: string;
  judul: string;
  langkah: string[];
  perlu_izin_jalur: string;
}

const ATURAN_BISNIS_UMUM = [
  "Sistem persetujuan bertingkat (3 tier): (1) Tugas harian berisiko rendah (buat_tugas_senin, POST /api/senin non-hapus, update status SPK/pengambilan, surat jalan non-hapus, tambah/ubah pelanggan & vendor, draf PO/penawaran/opname, notifikasi) LANGSUNG tersimpan tanpa tautan persetujuan. (2) Uang, stok, konversi rol, kasbon, buku kas, penggajian, retur, penerimaan PO, dan konversi penawaran wajib tautan persetujuan 10 menit. (3) Semua DELETE dan aksi hapus Senin.com wajib tautan persetujuan.",
  "Jangan pernah mengarang ID (pelanggan_id, barang_id, vendor_id, actor_id, source_roll_variant_id, ruang). Selalu cari dahulu lewat cari_data, periksa_stok, daftar_ruang_senin, atau baca_api.",
  "Jika cari_data mengembalikan lebih dari satu kecocokan atau nominal/metode bayar belum disebut, tanyakan klarifikasi singkat ke pengguna sebelum menjalankan perubahan.",
  "Jangan pernah mengisi dibuat_oleh, uid, password, atau token pada isi permintaan. Identitas pencatat selalu diturunkan server dari sesi pengguna.",
  "Untuk barang berdimensi / rol (butuh_dimensi_status = 1), urutan masukan selalu Lebar × Panjang dalam meter, dan jumlah (m²) = jumlah_roll × panjang × lebar.",
  "Format tanggal selalu YYYY-MM-DD (mis. 2026-12-31). Transaksi pada periode akuntansi yang sudah ditutup akan ditolak server.",
  "Jangan pernah menulis token [REF:...] palsu pada keperluan buku kas. Pembayaran hutang, piutang, kasbon, dan pembelian sudah otomatis mencatat buku kas melalui endpoint modul masing-masing.",
  "Jika panggilan langsung atau tautan gagal, periksa data lewat baca_api sebelum mengulangi agar tidak terjadi transaksi ganda.",
];

const ALUR_KERJA: AlurKerjaBisnis[] = [
  {
    topik: "penjualan_maklon",
    judul: "Penjualan POS & Maklon (contoh: jual Neon Rp3.000.000 dengan biaya maklon Rp2.800.000)",
    perlu_izin_jalur: "/api/pos/sales",
    langkah: [
      "Cari ID pelanggan lewat cari_data(jenis='pelanggan') dan cari produk/barang lewat cari_data(jenis='barang') atau cari_data(jenis='katalog'). Jika maklon, cari vendor subkontrak lewat cari_data(jenis='vendor').",
      "Untuk perhitungan cepat sebelum mencatat, boleh panggil draf_penjualan_maklon agar pengguna melihat margin kotor.",
      "Pastikan metode_pembayaran (CASH, TRANSFER, QRIS, DEBIT, DOWN_PAYMENT, atau NET30), jumlah_dibayar, serta metode_bayar_vendor (CASH, TRANSFER, atau NET30) jika maklon.",
      "Panggil siapkan_perubahan(metode='POST', jalur='/api/pos/sales', isi={...}) lalu berikan tautan persetujuan kepada pengguna.",
    ],
  },
  {
    topik: "pembelian_rol",
    judul: "Pembelian & Penerimaan Rol (contoh: Flexi 360 gsm 3 rol panjang 70 m lebar 1,5 m, 1 m, 0,5 m = 210 m²)",
    perlu_izin_jalur: "/api/pembelian",
    langkah: [
      "Cari vendor_id lewat cari_data(jenis='vendor') dan barang_id lewat cari_data(jenis='barang') atau periksa_stok.",
      "Boleh panggil draf_penerimaan_rol untuk memastikan luas per rol dan total m² (jumlah = jumlah_roll × panjang × lebar).",
      "Susun setiap ukuran lebar rol berbeda sebagai item terpisah pada array items (dengan barang_id, lebar, panjang, jumlah_roll, jumlah = jumlah_roll * panjang * lebar, harga_satuan per m²). Pastikan nomor_faktur vendor dan metode_pembayaran (CASH/TRANSFER/NET30/COD) diisi.",
      "Panggil siapkan_perubahan(metode='POST', jalur='/api/pembelian', isi={...}) lalu berikan tautan persetujuan.",
    ],
  },
  {
    topik: "konversi_rol",
    judul: "Konversi / Pemotongan Lebar Rol (atomik dan netral AVCO)",
    perlu_izin_jalur: "/api/inventori/konversi-rol",
    langkah: [
      "Panggil periksa_stok(nama=...) untuk mendapatkan daftar varian rol aktif beserta id (source_roll_variant_id), lebar_m, dan panjang_tersedia_m.",
      "Pastikan jumlah semua nilai di target_widths_m persis sama dengan lebar_m rol sumber (mis. rol 3,2 m dipotong menjadi [1.6, 1.6] atau [2.0, 1.2]), dan length_m tidak melebihi panjang_tersedia_m.",
      "Panggil siapkan_perubahan(metode='POST', jalur='/api/inventori/konversi-rol', isi={ source_roll_variant_id, target_widths_m, length_m, reason }).",
    ],
  },
  {
    topik: "kasbon_karyawan",
    judul: "Kasbon & Pengelolaan Karyawan (khusus Admin & Manajer)",
    perlu_izin_jalur: "/api/penggajian/pinjaman",
    langkah: [
      "Cari actor_id karyawan lewat cari_data(jenis='karyawan') atau baca_api(jalur='/api/business-actors'). Periksa saldo kasbon saat ini lewat baca_api(jalur='/api/penggajian/pinjaman', kueri={ actor_id }) atau /api/penggajian/ringkasan-kasbon.",
      "Boleh panggil draf_kasbon untuk menampilkan ringkasan perubahan kas dan piutang karyawan.",
      "Untuk tarik kasbon: siapkan_perubahan(metode='POST', jalur='/api/penggajian/pinjaman', isi={ action: 'tarik', actor_id, jumlah, tanggal, keterangan }). Untuk cicil/bayar tunai: action='bayar'. Untuk batal: action='revert', id.",
      "Untuk tambah/ubah/nonaktifkan karyawan: gunakan POST /api/business-actors dengan action='create'|'update'|'deactivate'|'reactivate'|'delete'.",
    ],
  },
  {
    topik: "buku_kas_manual",
    judul: "Pencatatan Manual Buku Kas Keuangan (khusus Admin & Manajer)",
    perlu_izin_jalur: "/api/keuangan/cash-book",
    langkah: [
      "Baca daftar kode kategori resmi terlebih dahulu lewat baca_api(jalur='/api/keuangan/categories') atau baca_api(jalur='/api/keuangan/config'). Gunakan category_code resmi (bukan mengarang).",
      "Untuk uang masuk isi debit (> 0, kredit = 0); untuk pengeluaran isi kredit (> 0, debit = 0). Tanggal wajib YYYY-MM-DD pada periode terbuka.",
      "Panggil siapkan_perubahan(metode='POST', jalur='/api/keuangan/cash-book', isi={ tanggal, kategori_transaksi, debit, kredit, keperluan, catatan }).",
    ],
  },
  {
    topik: "produksi_pengambilan",
    judul: "Pemantauan SPK Produksi & Pengambilan Pesanan",
    perlu_izin_jalur: "/api/produksi",
    langkah: [
      "Cek status SPK lewat status_produksi(pencarian=...) atau baca_api(jalur='/api/produksi').",
      "Untuk memperbarui status item produksi: PATCH /api/produksi/items/[itemId]. Untuk menandai SPK siap diambil: POST /api/produksi/[id]/siap-diambil.",
      "Untuk daftar siap ambil: baca_api(jalur='/api/produksi/pengambilan'). Untuk menandai sudah diambil pelanggan: POST /api/produksi/pengambilan/[orderId]/sudah-diambil.",
    ],
  },
  {
    topik: "senin",
    judul: "Tugas & Papan Kolaborasi Senin.com",
    perlu_izin_jalur: "/api/senin",
    langkah: [
      "Panggil daftar_ruang_senin untuk melihat ID ruang yang bisa diakses akun ini, dan daftar_tugas_senin(ruang=...) untuk melihat kiriman aktif.",
      "Untuk membuat tugas sederhana: panggil buat_tugas_senin(ruang, judul, isi).",
      "Untuk aksi Senin.com lanjutan (ubah status, komentar, centang daftar, arsip, semat, atau buat ruang baru): gunakan siapkan_perubahan(metode='POST', jalur='/api/senin', isi={ aksi: ... }).",
    ],
  },
  {
    topik: "pesanan_pembelian",
    judul: "Pesanan Pembelian (PO) & Penerimaan Barang Vendor",
    perlu_izin_jalur: "/api/pesanan-pembelian",
    langkah: [
      "Cek daftar PO aktif lewat baca_api(jalur='/api/pesanan-pembelian').",
      "Untuk membuat PO baru: cari vendor_id dan barang_id dahulu, lalu panggil siapkan_perubahan(metode='POST', jalur='/api/pesanan-pembelian', isi={ vendor_id, tanggal, expected_date, items }).",
      "Untuk mengubah status (DRAFT -> SENT / CANCELLED): PATCH /api/pesanan-pembelian/[id] dengan { status }.",
      "Saat barang tiba dari vendor: panggil POST /api/pesanan-pembelian/[id]/terima dengan nomor_faktur, metode_pembayaran, dan array items [{ purchase_order_item_id, qty }] untuk otomatis mencatat pembelian & menambah stok.",
    ],
  },
  {
    topik: "penawaran",
    judul: "Penawaran Pelanggan & Konversi ke Penjualan POS",
    perlu_izin_jalur: "/api/penawaran",
    langkah: [
      "Baca daftar penawaran lewat baca_api(jalur='/api/penawaran').",
      "Untuk membuat penawaran baru: POST /api/penawaran dengan pelanggan_id, berlaku_sampai, dan items (mendukung BARANG, JASA, dan MAKLON).",
      "Untuk mengubah status (DRAFT/SENT/ACCEPTED/CANCELLED/EXPIRED): PATCH /api/penawaran/[id] dengan { status }.",
      "Saat pelanggan menyetujui penawaran: konversi langsung ke penjualan POS lewat POST /api/penawaran/[id]/konversi dengan metode_pembayaran dan jumlah_dibayar.",
    ],
  },
  {
    topik: "surat_jalan",
    judul: "Surat Jalan Pengiriman (DRAFT -> TERKIRIM -> DITERIMA)",
    perlu_izin_jalur: "/api/surat-jalan",
    langkah: [
      "Baca daftar surat jalan lewat baca_api(jalur='/api/surat-jalan').",
      "Untuk membuat surat jalan baru (dari penjualan_id atau manual): POST /api/surat-jalan dengan pelanggan_nama, pelanggan_alamat, nomor_kendaraan, pengirim_nama, dan items [{ nama_barang, qty, satuan, ukuran }].",
      "Untuk memperbarui status pengiriman menjadi TERKIRIM atau DITERIMA (beserta diterima_oleh): PATCH /api/surat-jalan/[id].",
    ],
  },
  {
    topik: "retur",
    judul: "Retur Penjualan Pelanggan & Retur Pembelian Vendor",
    perlu_izin_jalur: "/api/retur-penjualan",
    langkah: [
      "Untuk retur penjualan: baca daftar penjualan & retur lewat baca_api(jalur='/api/retur-penjualan'), lalu siapkan POST /api/retur-penjualan dengan sale_id, reason, dan items [{ item_penjualan_id, qty }].",
      "Untuk retur pembelian: baca lewat baca_api(jalur='/api/retur-pembelian'), lalu siapkan POST /api/retur-pembelian dengan purchase_id, reason, dan items [{ item_pembelian_id, qty }].",
    ],
  },
  {
    topik: "opname_stok",
    judul: "Opname Stok Fisik & Posting Penyesuaian",
    perlu_izin_jalur: "/api/inventori/opname",
    langkah: [
      "Buat sesi opname draf lewat POST /api/inventori/opname (opsional barang_ids untuk memilih barang tertentu).",
      "Baca daftar item sesi lewat baca_api(jalur='/api/inventori/opname/[id]'), lalu simpan hasil hitung fisik lewat PUT /api/inventori/opname/[id] dengan items [{ stock_opname_item_id, counted_qty atau counted_linear_m }].",
      "Setelah hasil hitung diverifikasi, posting selisih ke buku mutasi stok lewat POST /api/inventori/opname/[id]/posting.",
    ],
  },
  {
    topik: "laporan_audit",
    judul: "Laporan Akuntansi Formal & Log Audit (khusus Admin & Manajer)",
    perlu_izin_jalur: "/api/laporan",
    langkah: [
      "Baca laporan laba rugi, arus kas, dan daftar periode lewat baca_api(jalur='/api/laporan', kueri={ startDate: 'YYYY-MM-DD', endDate: 'YYYY-MM-DD' }).",
      "Baca riwayat log audit aktivitas aplikasi lewat baca_api(jalur='/api/aktivitas', kueri={ limit: '50' }).",
    ],
  },
];

const PANDUAN_OPERASI: PanduanOperasiItem[] = [
  {
    topik: "penjualan_maklon",
    metode: "POST",
    jalur: "/api/pos/sales",
    ringkasan: "Catat transaksi penjualan POS termasuk barang biasa, barang berdimensi/rol, jasa, dan maklon vendor.",
    isi_wajib: {
      items: "Array minimal 1 item: { barang_id, jumlah, nama_satuan, faktor_konversi, harga_satuan, subtotal, ... }",
      total_jumlah: "Total tagihan akhir (> 0)",
      jumlah_dibayar: "Nominal dibayar pelanggan (>= 0; untuk NET30 biasanya 0, untuk DP isi uang muka)",
      jumlah_kembalian: "Kembalian (bisa 0 atau selisih bayar - total)",
      metode_pembayaran: "CASH | TRANSFER | QRIS | DEBIT | DOWN_PAYMENT | NET30",
    },
    isi_opsional: {
      pelanggan_id: "ID pelanggan dari cari_data (kosongkan untuk Pelanggan Umum)",
      pelanggan_nama_snapshot: "Nama pelanggan jika belum terdaftar",
      tanggal: "YYYY-MM-DD (bawaan hari ini)",
      prioritas: "NORMAL | KILAT",
      catatan: "Catatan transaksi",
      kena_ppn: "boolean (opsional)",
      "items[].tipe_item": "BARANG | JASA | MAKLON",
      "items[].vendor_subkontrak_id": "ID vendor maklon jika tipe_item = MAKLON",
      "items[].biaya_subkontrak": "Biaya modal vendor maklon (Rp)",
      "items[].metode_bayar_vendor": "CASH | NET30 | TRANSFER",
      "items[].deskripsi_pekerjaan": "Uraian pekerjaan maklon/cetak",
      "items[].lebar / panjang / jumlah_roll": "Dimensi dalam meter dan jumlah rol bulat >= 1 untuk bahan rol",
      "items[].finishing": "Array { jenis_finishing, keterangan? }",
      "items[].biaya_tambahan": "Array { label, nominal, modal? }",
    },
    contoh_isi: {
      pelanggan_id: "id-pelanggan",
      tanggal: "2026-12-31",
      metode_pembayaran: "TRANSFER",
      total_jumlah: 3000000,
      jumlah_dibayar: 3000000,
      jumlah_kembalian: 0,
      items: [
        {
          barang_id: "id-barang-atau-katalog",
          nama_satuan: "pcs",
          faktor_konversi: 1,
          jumlah: 1,
          harga_satuan: 3000000,
          subtotal: 3000000,
          tipe_item: "MAKLON",
          vendor_subkontrak_id: "id-vendor",
          biaya_subkontrak: 2800000,
          metode_bayar_vendor: "NET30",
          deskripsi_pekerjaan: "Pembuatan Neon Box",
        },
      ],
    },
    catatan: [
      "Maklon otomatis membuat catatan pembelian/hutang vendor sesuai biaya_subkontrak dan metode_bayar_vendor.",
    ],
  },
  {
    topik: "penjualan_maklon",
    metode: "POST",
    jalur: "/api/pos/pay-receivable",
    ringkasan: "Catat pelunasan atau cicilan piutang pelanggan (satu tagihan atau lump-sum FIFO).",
    isi_wajib: {
      "piutang_id ATAU tagihan_ids": "ID piutang tunggal, atau array ID tagihan untuk bayar lump-sum",
      jumlah_bayar: "Nominal pembayaran (> 0)",
    },
    isi_opsional: {
      tanggal_bayar: "YYYY-MM-DD",
      metode_pembayaran: "CASH | TRANSFER | QRIS | DEBIT",
      referensi: "Nomor bukti transfer/referensi",
      catatan: "Catatan pembayaran",
    },
  },
  {
    topik: "penjualan_maklon",
    metode: "DELETE",
    jalur: "/api/pos/sales/[id]",
    ringkasan: "Batalkan (void) transaksi penjualan beserta pembalikan stok dan kas (khusus Admin/Manajer).",
    parameter_jalur: { id: "ID transaksi penjualan" },
    isi_opsional: { reason: "Alasan pembatalan" },
  },
  {
    topik: "pembelian_rol",
    metode: "POST",
    jalur: "/api/pembelian",
    ringkasan: "Catat pembelian bahan/barang dari vendor termasuk penerimaan bahan rol berdimensi.",
    isi_wajib: {
      nomor_faktur: "Nomor faktur / nota dari vendor",
      items: "Array minimal 1 item: { barang_id, jumlah, harga_satuan, panjang?, lebar?, jumlah_roll?, nama_satuan?, faktor_konversi? }",
    },
    isi_opsional: {
      vendor_id: "ID vendor dari cari_data",
      tanggal: "YYYY-MM-DD",
      metode_pembayaran: "CASH | TRANSFER | NET30 | COD (bawaan CASH; NET30/COD membuat hutang vendor)",
      catatan: "Catatan pembelian",
    },
    contoh_isi: {
      nomor_faktur: "INV-VENDOR-001",
      vendor_id: "id-vendor",
      tanggal: "2026-12-31",
      metode_pembayaran: "NET30",
      items: [
        { barang_id: "id-flexi", lebar: 1.5, panjang: 70, jumlah_roll: 1, jumlah: 105, harga_satuan: 12000, nama_satuan: "m²", faktor_konversi: 1 },
        { barang_id: "id-flexi", lebar: 1.0, panjang: 70, jumlah_roll: 1, jumlah: 70, harga_satuan: 12000, nama_satuan: "m²", faktor_konversi: 1 },
        { barang_id: "id-flexi", lebar: 0.5, panjang: 70, jumlah_roll: 1, jumlah: 35, harga_satuan: 12000, nama_satuan: "m²", faktor_konversi: 1 },
      ],
    },
    catatan: [
      "Untuk bahan rol (butuh_dimensi_status = 1), jumlah (m²) wajib sama dengan jumlah_roll × panjang × lebar.",
    ],
  },
  {
    topik: "pembelian_rol",
    metode: "POST",
    jalur: "/api/pembelian/pay-debt",
    ringkasan: "Bayar atau cicil hutang pembelian ke vendor (otomatis memperbarui buku kas dan sisa hutang).",
    isi_wajib: {
      purchase_id: "ID pembelian dari GET /api/pembelian/debts",
      jumlah_bayar: "Nominal pembayaran (> 0)",
    },
    isi_opsional: {
      tanggal_bayar: "YYYY-MM-DD",
      metode_pembayaran: "CASH | TRANSFER",
      referensi: "Nomor referensi transfer",
      catatan: "Catatan",
    },
  },
  {
    topik: "konversi_rol",
    metode: "POST",
    jalur: "/api/inventori/konversi-rol",
    ringkasan: "Potong/konversi satu varian lebar rol menjadi beberapa lebar rol baru secara atomik & netral AVCO.",
    isi_wajib: {
      source_roll_variant_id: "ID varian rol sumber dari periksa_stok (field rol[].id)",
      target_widths_m: "Array lebar tujuan dalam meter (> 0), total harus sama persis dengan lebar sumber",
    },
    isi_opsional: {
      length_m: "Panjang meter yang dipotong (kosong = seluruh panjang tersedia pada varian sumber)",
      reason: "Alasan/catatan pemotongan rol",
      tanggal: "YYYY-MM-DD (periode harus terbuka)",
    },
    contoh_isi: {
      source_roll_variant_id: "id-varian-rol-3-2m",
      target_widths_m: [1.6, 1.6],
      length_m: 50,
      reason: "Belah rol 3,2 m jadi dua rol 1,6 m",
    },
  },
  {
    topik: "inventori",
    metode: "POST",
    jalur: "/api/inventori/adjustments",
    ringkasan: "Catat penyesuaian stok manual (positif untuk tambah, negatif untuk kurang/rusak) pada buku mutasi stok.",
    isi_wajib: {
      barang_id: "ID barang",
      qty_delta: "Selisih stok (!= 0; negatif untuk pengurangan, positif untuk penambahan)",
    },
    isi_opsional: {
      reason: "Alasan penyesuaian stok",
      unit_cost: "Biaya per satuan dasar (kosong = pakai AVCO saat ini)",
      tanggal: "YYYY-MM-DD",
    },
  },
  {
    topik: "inventori",
    metode: "POST",
    jalur: "/api/barang",
    ringkasan: "Tambah master barang baru beserta minimal 1 satuan/harga jual.",
    isi_wajib: {
      nama: "Nama barang unik",
      satuan_dasar: "Satuan dasar (otomatis m² jika butuh_dimensi_status = true)",
      unit_prices: "Array minimal 1 item: { nama_satuan, faktor_konversi?, harga_jual, harga_member?, harga_beli?, default_status? }",
    },
    isi_opsional: {
      deskripsi: "Deskripsi barang",
      kategori_id: "ID kategori dari GET /api/master/categories",
      subkategori_id: "ID subkategori dari GET /api/master/subcategories",
      spesifikasi: "Spesifikasi teknis",
      lacak_inventori_status: "boolean (bawaan true)",
      butuh_dimensi_status: "boolean (true untuk bahan rol/meteran)",
      jumlah_stok: "Stok awal (untuk bahan rol selalu mulai dari 0 lalu ditambah via pembelian)",
      level_stok_minimum: "Batas minimum peringatan stok",
    },
  },
  {
    topik: "kasbon_karyawan",
    metode: "POST",
    jalur: "/api/penggajian/pinjaman",
    ringkasan: "Catat penarikan kasbon, pembayaran cicilan kasbon tunai, atau pembatalan kasbon (khusus Admin/Manajer).",
    isi_wajib: {
      action: "tarik | bayar | revert",
      "actor_id, jumlah, tanggal (untuk tarik/bayar)": "ID karyawan, nominal > 0, tanggal YYYY-MM-DD",
      "id (untuk revert)": "ID baris pinjaman yang dibatalkan",
    },
    isi_opsional: {
      keterangan: "Catatan kasbon",
    },
    contoh_isi: {
      action: "tarik",
      actor_id: "id-karyawan-dwie",
      jumlah: 500000,
      tanggal: "2026-12-31",
      keterangan: "Kasbon Dwie",
    },
  },
  {
    topik: "kasbon_karyawan",
    metode: "POST",
    jalur: "/api/business-actors",
    ringkasan: "Kelola data karyawan & pengurus usaha: tambah, ubah, nonaktifkan, aktifkan kembali, atau hapus (khusus Admin/Manajer).",
    isi_wajib: {
      action: "create | update | deactivate | reactivate | delete",
      "display_name, role_code (untuk create/update)": "Nama tampilan dan kode jabatan dari GET /api/actor-roles",
      "id (untuk update/deactivate/reactivate/delete)": "ID karyawan/pengurus dari GET /api/business-actors",
    },
    isi_opsional: {
      notes: "Catatan",
      profit_share_percent: "Persen bagi hasil (pengurus)",
      bonus_percent: "Persen bonus",
    },
  },
  {
    topik: "kasbon_karyawan",
    metode: "POST",
    jalur: "/api/penggajian/komponen",
    ringkasan: "Kelola komponen gaji/tunjangan/komisi/bonus karyawan (khusus Admin/Manajer).",
    isi_wajib: {
      action: "create | update | delete",
      "actor_id, tipe, nama, metode (untuk create)": "tipe: GAJI_POKOK|TUNJANGAN|KOMISI|BONUS; metode: TETAP|PERSEN",
      "id (untuk update/delete)": "ID komponen",
    },
    isi_opsional: {
      nominal: "Nominal tetap (Rp)",
      persen: "Persentase (jika metode = PERSEN)",
      sumber_formula_key: "Kunci rumus sumber persentase",
      catatan: "Catatan",
    },
  },
  {
    topik: "kasbon_karyawan",
    metode: "POST",
    jalur: "/api/penggajian/proses",
    ringkasan: "Hitung draf gaji, simpan draf, bayar proses gaji, atau batalkan (void) penggajian (khusus Admin/Manajer).",
    isi_wajib: {
      action: "hitung | simpan | bayar | void",
      "periode (untuk hitung/simpan)": "Format YYYY-MM (mis. 2026-12)",
      "run_id (untuk bayar/void)": "ID proses gaji",
      "tanggal_bayar (untuk bayar)": "YYYY-MM-DD",
    },
    isi_opsional: {
      metode_bayar: "CASH | TRANSFER (bawaan CASH)",
      slips: "Array slip karyawan dari hasil hitung (untuk simpan)",
      total_bruto: "Total bruto (untuk simpan)",
      total_potongan_kasbon: "Total potongan kasbon (untuk simpan)",
      total_neto: "Total neto (untuk simpan)",
    },
  },
  {
    topik: "buku_kas_manual",
    metode: "POST",
    jalur: "/api/keuangan/cash-book",
    ringkasan: "Catat transaksi manual buku kas Keuangan (khusus Admin & Manajer; periode harus terbuka).",
    isi_wajib: {
      tanggal: "YYYY-MM-DD pada periode terbuka",
      kategori_transaksi: "Kode kategori resmi dari GET /api/keuangan/categories (category_code)",
      "debit atau kredit": "Isi debit > 0 untuk pemasukan, atau kredit > 0 untuk pengeluaran",
    },
    isi_opsional: {
      keperluan: "Uraian singkat keperluan transaksi",
      catatan: "Catatan tambahan",
    },
    contoh_isi: {
      tanggal: "2026-12-31",
      kategori_transaksi: "BIAYA",
      debit: 0,
      kredit: 150000,
      keperluan: "Beli lakban dan kemasan kirim",
      catatan: "Nota toko sebelah",
    },
  },
  {
    topik: "relasi",
    metode: "POST",
    jalur: "/api/pelanggan",
    ringkasan: "Tambah pelanggan baru.",
    isi_wajib: { nama: "Nama pelanggan" },
    isi_opsional: {
      telepon: "Nomor HP/WhatsApp",
      email: "Email",
      alamat: "Alamat",
      kota: "Kota",
      catatan: "Catatan",
      npwp: "NPWP jika PKP",
    },
  },
  {
    topik: "relasi",
    metode: "POST",
    jalur: "/api/vendors",
    ringkasan: "Tambah vendor/pemasok baru.",
    isi_wajib: { nama_perusahaan: "Nama perusahaan vendor" },
    isi_opsional: {
      nama_kontak: "Nama kontak/PIC",
      telepon: "Nomor telepon/WA",
      email: "Email",
      alamat: "Alamat",
      catatan: "Catatan",
    },
  },
  {
    topik: "produksi_pengambilan",
    metode: "POST",
    jalur: "/api/produksi/[id]/siap-diambil",
    ringkasan: "Tandai SPK produksi sudah selesai dan siap diambil pelanggan.",
    parameter_jalur: { id: "ID SPK produksi" },
  },
  {
    topik: "produksi_pengambilan",
    metode: "POST",
    jalur: "/api/produksi/pengambilan/[orderId]/sudah-diambil",
    ringkasan: "Catat bahwa pesanan siap ambil telah diserahkan kepada pelanggan.",
    parameter_jalur: { orderId: "ID pesanan produksi" },
    isi_opsional: {
      nama_pengambil: "Nama penerima barang",
      catatan: "Catatan penyerahan",
    },
  },
  {
    topik: "senin",
    metode: "POST",
    jalur: "/api/senin",
    ringkasan: "Jalankan aksi papan Senin.com (buat/ubah/atur status/komentar/centang/pilih/hapus kiriman atau buat ruang).",
    isi_wajib: {
      aksi: "buat | ubah | atur | komentar | centang | pilih | baca | hapus | ruang",
    },
    isi_opsional: {
      ruang: "ID ruang (wajib untuk aksi='buat')",
      id: "ID kiriman (wajib untuk ubah/atur/komentar/centang/pilih/baca/hapus)",
      judul: "Judul kiriman (maks 200 karakter)",
      isi: "Isi/komentar kiriman",
      status: "Belum Dimulai | Dikerjakan | Selesai | Menunggu (untuk aksi='atur')",
      prioritas: "normal | segera | mendesak",
      tenggat: "YYYY-MM-DD",
      daftar: "Array checklist teks",
      saluran: "whatsapp | email | datang_langsung | telepon | internal",
    },
  },
  {
    topik: "pesanan_pembelian",
    metode: "POST",
    jalur: "/api/pesanan-pembelian",
    ringkasan: "Buat Pesanan Pembelian (PO) baru ke vendor (khusus Admin/Manajer).",
    isi_wajib: {
      items: "Array minimal 1 item: { barang_id, jumlah, nama_satuan, faktor_konversi, harga_satuan, panjang?, lebar?, jumlah_roll? }",
    },
    isi_opsional: {
      vendor_id: "ID vendor dari cari_data",
      tanggal: "YYYY-MM-DD",
      expected_date: "Perkiraan tanggal tiba (YYYY-MM-DD)",
      status: "DRAFT | SENT (bawaan DRAFT)",
      catatan: "Catatan PO",
      kena_ppn: "boolean",
    },
  },
  {
    topik: "pesanan_pembelian",
    metode: "POST",
    jalur: "/api/pesanan-pembelian/[id]/terima",
    ringkasan: "Catat penerimaan barang dari PO (otomatis membuat catatan pembelian & menambah stok).",
    parameter_jalur: { id: "ID pesanan pembelian (PO)" },
    isi_wajib: {
      metode_pembayaran: "CASH | TRANSFER | NET30 | COD",
      items: "Array [{ purchase_order_item_id, qty }]",
    },
    isi_opsional: {
      nomor_faktur: "Nomor faktur/nota vendor",
      tanggal: "YYYY-MM-DD (periode harus terbuka)",
      jumlah_dibayar: "Nominal yang dibayarkan saat penerimaan",
      catatan: "Catatan penerimaan",
    },
  },
  {
    topik: "penawaran",
    metode: "POST",
    jalur: "/api/penawaran",
    ringkasan: "Buat penawaran harga (quotation) untuk pelanggan (khusus Admin/Manajer).",
    isi_wajib: {
      items: "Array minimal 1 item: { barang_id, jumlah, nama_satuan, faktor_konversi, harga_satuan, tipe_item?, vendor_subkontrak_id?, biaya_subkontrak? }",
    },
    isi_opsional: {
      pelanggan_id: "ID pelanggan",
      pelanggan_nama_snapshot: "Nama pelanggan jika belum terdaftar",
      tanggal: "YYYY-MM-DD",
      berlaku_sampai: "Tanggal masa berlaku (YYYY-MM-DD)",
      status: "DRAFT | SENT | ACCEPTED",
      catatan: "Catatan penawaran",
    },
  },
  {
    topik: "penawaran",
    metode: "POST",
    jalur: "/api/penawaran/[id]/konversi",
    ringkasan: "Konversi penawaran yang disetujui menjadi transaksi penjualan POS nyata.",
    parameter_jalur: { id: "ID penawaran" },
    isi_wajib: {
      metode_pembayaran: "CASH | TRANSFER | QRIS | DEBIT | DOWN_PAYMENT | NET30",
      jumlah_dibayar: "Nominal pembayaran pelanggan (>= 0)",
    },
    isi_opsional: {
      jumlah_kembalian: "Kembalian (bawaan 0)",
      tanggal: "YYYY-MM-DD (periode harus terbuka)",
      prioritas: "NORMAL | KILAT",
      catatan: "Catatan penjualan",
    },
  },
  {
    topik: "surat_jalan",
    metode: "POST",
    jalur: "/api/surat-jalan",
    ringkasan: "Buat surat jalan pengiriman barang (dari penjualan_id atau manual).",
    isi_wajib: {
      items: "Array minimal 1 item: { nama_barang, qty, satuan?, ukuran?, keterangan? }",
    },
    isi_opsional: {
      penjualan_id: "ID transaksi penjualan terkait (opsional)",
      pelanggan_nama: "Nama penerima/pelanggan",
      pelanggan_alamat: "Alamat tujuan kirim",
      pelanggan_telepon: "Telepon penerima",
      tanggal: "YYYY-MM-DD",
      nomor_kendaraan: "Plat nomor kendaraan pengirim",
      pengirim_nama: "Nama kurir/pengirim",
      catatan: "Catatan pengiriman",
    },
  },
  {
    topik: "surat_jalan",
    metode: "PATCH",
    jalur: "/api/surat-jalan/[id]",
    ringkasan: "Perbarui status surat jalan (DRAFT -> TERKIRIM -> DITERIMA atau BATAL).",
    parameter_jalur: { id: "ID surat jalan" },
    isi_wajib: {
      status: "DRAFT | TERKIRIM | DITERIMA | BATAL",
    },
    isi_opsional: {
      diterima_oleh: "Nama penerima barang (saat status DITERIMA)",
    },
  },
  {
    topik: "retur",
    metode: "POST",
    jalur: "/api/retur-penjualan",
    ringkasan: "Catat retur penjualan pelanggan beserta pengembalian stok dan penyesuaian piutang/kas.",
    isi_wajib: {
      sale_id: "ID transaksi penjualan",
      reason: "Alasan retur",
      items: "Array [{ item_penjualan_id, qty }]",
    },
    isi_opsional: {
      tanggal: "YYYY-MM-DD (periode harus terbuka)",
      catatan: "Catatan tambahan",
    },
  },
  {
    topik: "retur",
    metode: "POST",
    jalur: "/api/retur-pembelian",
    ringkasan: "Catat retur pembelian ke vendor beserta pengurangan stok dan penyesuaian hutang/kas.",
    isi_wajib: {
      purchase_id: "ID transaksi pembelian",
      reason: "Alasan retur",
      items: "Array [{ item_pembelian_id, qty }]",
    },
    isi_opsional: {
      tanggal: "YYYY-MM-DD (periode harus terbuka)",
      catatan: "Catatan tambahan",
    },
  },
  {
    topik: "opname_stok",
    metode: "POST",
    jalur: "/api/inventori/opname",
    ringkasan: "Mulai sesi draf opname stok fisik (khusus Admin/Manajer).",
    isi_opsional: {
      tanggal: "YYYY-MM-DD",
      catatan: "Catatan sesi opname",
      barang_ids: "Array ID barang pilihan (kosong = seluruh barang terlacak)",
    },
  },
  {
    topik: "opname_stok",
    metode: "PUT",
    jalur: "/api/inventori/opname/[id]",
    ringkasan: "Simpan hasil hitungan fisik pada sesi opname draf.",
    parameter_jalur: { id: "ID sesi opname stok" },
    isi_wajib: {
      items: "Array [{ stock_opname_item_id, counted_qty?, counted_linear_m?, catatan? }]",
    },
  },
  {
    topik: "opname_stok",
    metode: "POST",
    jalur: "/api/inventori/opname/[id]/posting",
    ringkasan: "Posting hasil opname stok ke buku mutasi inventori (memperbarui saldo stok).",
    parameter_jalur: { id: "ID sesi opname stok" },
  },
  {
    topik: "laporan_audit",
    metode: "GET",
    jalur: "/api/laporan",
    ringkasan: "Baca laporan akuntansi formal (laba rugi, arus kas, dan periode akuntansi) khusus Admin/Manajer.",
    kueri: {
      startDate: "Tanggal awal YYYY-MM-DD (bawaan awal bulan berjalan)",
      endDate: "Tanggal akhir YYYY-MM-DD (bawaan hari ini)",
      periodeId: "ID periode akuntansi (opsional)",
    },
  },
  {
    topik: "laporan_audit",
    metode: "GET",
    jalur: "/api/aktivitas",
    ringkasan: "Baca log audit aktivitas pengguna khusus Admin/Manajer.",
    kueri: {
      limit: "Jumlah baris maksimal (bawaan 100, maks 500)",
      from: "Tanggal awal YYYY-MM-DD",
      to: "Tanggal akhir YYYY-MM-DD",
    },
  },
];

export function panduanUntukPeran(
  role: string,
  saring?: { topik?: string; jalur?: string },
) {
  const diizinkan = operasiUntuk(role);
  const kunciIzin = new Set(
    diizinkan.map((o) => `${o.metode} ${o.jalur}`),
  );
  const jalurIzin = new Set(diizinkan.map((o) => o.jalur));

  const cariTopik = saring?.topik?.trim().toLowerCase();
  const cariJalur = saring?.jalur?.trim().toLowerCase();

  const alurKerja = ALUR_KERJA.filter(
    (a) =>
      jalurIzin.has(a.perlu_izin_jalur) &&
      (!cariTopik ||
        a.topik.toLowerCase().includes(cariTopik) ||
        a.judul.toLowerCase().includes(cariTopik)),
  ).map(({ topik, judul, langkah }) => ({ topik, judul, langkah }));

  const operasi = PANDUAN_OPERASI.filter((p) => {
    if (!kunciIzin.has(`${p.metode} ${p.jalur}`)) return false;
    if (
      cariTopik &&
      !p.topik.toLowerCase().includes(cariTopik) &&
      !p.ringkasan.toLowerCase().includes(cariTopik)
    ) {
      return false;
    }
    if (cariJalur && !p.jalur.toLowerCase().includes(cariJalur)) {
      return false;
    }
    return true;
  });

  const ringkasanPeran = {
    peran: role,
    total_operasi_terlihat: diizinkan.length,
    dapat_dibaca: diizinkan.filter((o) => o.mode === "baca").length,
    dapat_disiapkan_dengan_persetujuan: diizinkan.filter(
      (o) => o.mode === "tinjau",
    ).length,
    khusus_aplikasi_web: diizinkan.filter((o) => o.mode === "aplikasi").length,
  };

  return {
    ringkasan_peran: ringkasanPeran,
    aturan_bisnis: ATURAN_BISNIS_UMUM,
    alur_kerja: alurKerja,
    panduan_endpoint: operasi,
    catatan:
      "Untuk operasi lain di luar panduan_endpoint, periksa daftar_operasi lalu baca contoh struktur data dari endpoint GET terkait sebelum memanggil siapkan_perubahan.",
  };
}
