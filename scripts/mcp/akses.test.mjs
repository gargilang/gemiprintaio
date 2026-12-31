import test from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import { daftarAkses } from "./akses.mjs";

const tugas = { ruang: "umum", judul: "Neon", isi: "Hubungi <Dede>" };
const papan = {
  ruang: [{ id: "umum", nama: "Umum", privat: false, anggota: ["rahasia"] }],
  kiriman: [
    { ...tugas, ruang: "lain" },
    { ...tugas, arsip: true },
    ...Array.from({ length: 30 }, (_, i) => ({
      ...tugas,
      id: String(i),
      status: "Menunggu",
      tenggat: "",
      prioritas: "normal",
    })),
  ],
};

function simulasi(data = papan, status = 1) {
  const alat = {},
    jaringan = [],
    dialog = [];
  daftarAkses(
    {
      registerTool(nama, opsi, jalankan) {
        alat[nama] = (masukan = {}) =>
          jalankan(z.object(opsi.inputSchema).parse(masukan));
      },
    },
    {
      token: "sesi",
      alat(nama, arg) {
        dialog.push({ nama, arg });
        return { status };
      },
      async permintaan(url, opsi) {
        jaringan.push({ url, ...opsi });
        if (data instanceof Error) throw data;
        return Response.json(
          opsi.method === "POST" ? { ok: true, id: "baru" } : data,
        );
      },
    },
  );
  return { alat, jaringan, dialog };
}
const nilai = (hasil) => JSON.parse(hasil.content[0].text);

test("hanya menampilkan data ruang dan ringkasan kiriman aktif sesuai ruang", async () => {
  const { alat } = simulasi();
  assert.deepEqual(nilai(await alat.daftar_ruang_senin()), [
    { id: "umum", nama: "Umum", privat: false },
  ]);
  const hasil = nilai(await alat.daftar_tugas_senin({ ruang: "umum" }));
  assert.equal(hasil.length, 20);
  assert.equal(hasil[0].id, "0");
  for (const baris of hasil) {
    assert.equal(baris.status, "Menunggu");
    assert.equal(baris.isi, undefined);
  }
});

test("pencarian membatasi hasil ke sepuluh nama dan ID", async () => {
  for (const jenis of ["vendor", "barang", "pelanggan"]) {
    const { alat, jaringan } = simulasi({
      [jenis]: [
        { id: "lain", nama: "Dede", nama_perusahaan: "Dede" },
        ...Array(15).fill({
          id: "1",
          [jenis === "vendor" ? "nama_perusahaan" : "nama"]: "Budijaya",
          telepon: "rahasia",
        }),
      ],
    });
    const hasil = nilai(await alat.cari_data({ jenis, nama: "budi" }));
    assert.deepEqual(hasil, Array(10).fill({ id: "1", nama: "Budijaya" }));
    assert.equal(
      jaringan[0].url,
      "https://app.gemiprint.com/api/" +
        (jenis === "vendor" ? "vendors" : jenis),
    );
    assert.throws(() => alat.cari_data({ jenis: "passwords", nama: "cari" }));
  }
});

test("pembatalan, dialog gagal, dan ruang tak dikenal tidak mengirim apa pun", async () => {
  for (const status of [1, null]) {
    const { alat, jaringan, dialog } = simulasi(papan, status);
    assert.ok((await alat.buat_tugas_senin(tugas)).isError);
    assert.ok(
      (await alat.buat_tugas_senin({ ...tugas, ruang: "lain" })).isError,
    );
    assert.equal(dialog.length, 1);
    assert.ok(jaringan.every((r) => r.method === "GET"));
  }
});

test("hanya kirim isi yang disetujui melalui dialog lokal tanpa markah", async () => {
  const { alat, jaringan, dialog } = simulasi(papan, 0);
  const hasil = await alat.buat_tugas_senin({ ...tugas, aksi: "hapus" });
  assert.deepEqual(nilai(hasil), { ok: true, id: "baru" });
  assert.equal(dialog[0].nama, "zenity");
  assert.ok(dialog[0].arg.includes("--no-markup"));
  assert.ok(dialog[0].arg.includes("--default-cancel"));
  const teks = dialog[0].arg.find((a) => a.startsWith("--text="));
  for (const s of ["Umum", ...Object.values(tugas)])
    assert.ok(teks.includes(s));
  assert.equal(jaringan.length, 2);
  assert.deepEqual(JSON.parse(jaringan[1].body), { aksi: "buat", ...tugas });
  for (const r of jaringan) {
    assert.equal(r.url, "https://app.gemiprint.com/api/senin");
    assert.equal(r.headers.Authorization, "Bearer sesi");
    assert.equal(r.redirect, "error");
  }
});

test("tolak manipulasi tampilan dan lindungi galat internal", async () => {
  const { alat } = simulasi(new Error("rahasia"));
  for (const isi of ["x\u202eabc", "x\\nabc", "x\nabc"])
    assert.throws(() => alat.buat_tugas_senin({ ...tugas, isi }));
  const hasil = await alat.daftar_ruang_senin();
  assert.ok(hasil.isError);
  assert.doesNotMatch(JSON.stringify(hasil), /rahasia/);
});

test("sesi kosong ditolak sebelum mengakses jaringan", async () => {
  let panggil;
  daftarAkses(
    {
      registerTool(nama, _, aksi) {
        if (nama === "daftar_ruang_senin") panggil = aksi;
      },
    },
    {
      token: "",
      alat: () => ({ status: 0, stdout: "\n" }),
      permintaan: async () => {
        throw new Error("Jaringan tidak boleh dipakai");
      },
    },
  );
  const hasil = await panggil({});
  assert.ok(hasil.isError);
  assert.match(hasil.content[0].text, /senin.mjs masuk/);
});

test("akun demo tidak membuka dialog penerbitan", async () => {
  const { alat, dialog, jaringan } = simulasi({ ...papan, hanyaBaca: true }, 0);
  assert.ok((await alat.buat_tugas_senin(tugas)).isError);
  assert.equal(dialog.length, 0);
  assert.equal(jaringan.length, 1);
});

test("pencarian katalog tidak menyertakan biaya", async () => {
  const { alat } = simulasi({
    katalog: [{ id: "1", nama_produk: "Neon", biaya: 50 }],
  });
  assert.deepEqual(
    nilai(await alat.cari_data({ jenis: "katalog", nama: "neo" })),
    [{ id: "1", nama: "Neon" }],
  );
});

test("pencarian karyawan dibatasi untuk pengelola, tanpa pemilik atau data gaji", async () => {
  const data = {
    user: { role: "staff" },
    roles: [
      { role_code: "X", role_group: "staff" },
      { role_code: "Y", role_group: "owner" },
    ],
    actors: [
      { id: "1", display_name: "Dwie", role_code: "X", is_active: 1, gaji: 50 },
      { id: "2", display_name: "Dwie", role_code: "Y", is_active: 1 },
    ],
  };
  const { alat, jaringan } = simulasi(data);
  const cari = () => alat.cari_data({ jenis: "karyawan", nama: "dwi" });
  assert.ok((await cari()).isError);
  assert.equal(jaringan.length, 1);
  data.user.role = "manager";
  assert.deepEqual(nilai(await cari()), [{ id: "1", nama: "Dwie" }]);
});

test("pembatalan klien saat dialog mencegah pengiriman", async () => {
  const kontrol = new AbortController();
  let kirim,
    terkirim = false;
  daftarAkses(
    {
      registerTool(n, _, fn) {
        if (n === "buat_tugas_senin") kirim = fn;
      },
    },
    {
      token: "sesi",
      alat: async () => {
        kontrol.abort();
        return { status: 0 };
      },
      permintaan: async (_, opsi) => {
        if (opsi.method === "POST") terkirim = true;
        return Response.json(papan);
      },
    },
  );
  assert.ok((await kirim(tugas, { signal: kontrol.signal })).isError);
  assert.equal(terkirim, false);
});
