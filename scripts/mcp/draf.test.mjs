import test from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import { daftarDraf } from "./draf.mjs";

const alat = new Map();
daftarDraf({
  registerTool(nama, { inputSchema, annotations }, hitung) {
    assert.equal(annotations.readOnlyHint, true);
    const skema = z.object(inputSchema);
    alat.set(nama, async (data) => {
      const { content } = await hitung(skema.parse(data));
      const hasil = JSON.parse(content[0].text);
      assert.equal(hasil.tersimpan, false);
      return hasil;
    });
  },
});

const penerimaan = {
  vendor: "Cello",
  barang: "Flexi 360 gsm",
  panjang_m: 70,
  lebar_m: [1.5, 1, 0.5],
};

test("maklon menghitung selisih tanpa menganggap pembayaran lunas", async () => {
  const hasil = await alat.get("draf_penjualan_maklon")({
    pelanggan: "Rusman",
    produk: "Neon",
    vendor: "Budijaya Ads",
    kontak_person: "Dede",
    harga_jual: 3_000_000,
    biaya_maklon: 2_800_000,
  });
  assert.equal(hasil.selisih_kotor, 200_000);
  assert.match(hasil.konfirmasi.join(" "), /pembayaran/i);
  assert.equal(hasil.telepon, undefined);
});

test("kasbon menaikkan piutang karyawan dan mengurangi kas", async () => {
  const hasil = await alat.get("draf_kasbon")({
    karyawan: "Dwie",
    jumlah: 500_000,
  });
  assert.equal(hasil.perubahan_kas, -500_000);
  assert.equal(hasil.perubahan_piutang, 500_000);
  assert.match(hasil.konfirmasi.join(" "), /tanggal/i);
});

test("luas tiga rol dihitung sekali dan harga yang belum diketahui tetap kosong", async () => {
  const hasil = await alat.get("draf_penerimaan_rol")(penerimaan);
  assert.deepEqual(
    hasil.rol.map((r) => r.luas_m2),
    [105, 70, 35],
  );
  assert.equal(hasil.total_m2, 210);
  assert.equal(hasil.harga_total, undefined);
  assert.match(hasil.konfirmasi.join(" "), /harga/i);
});

test("lebar sama dihitung per rol dan luas desimal dijumlahkan tepat", async () => {
  const hasil = await alat.get("draf_penerimaan_rol")({
    ...penerimaan,
    panjang_m: 0.1,
    lebar_m: [0.1, 0.1, 0.1],
    harga_total: 20_000,
  });
  assert.equal(hasil.total_m2, 0.03);
  assert.doesNotMatch(hasil.konfirmasi.join(" "), /harga/i);
});

test("tolak nominal, nama, tanggal dan ukuran tidak valid", async () => {
  const kasbon = alat.get("draf_kasbon");
  for (const jumlah of [0, -1, 0.1, Infinity, NaN, "500rb", 2 ** 53]) {
    await assert.rejects(kasbon({ karyawan: "Dwie", jumlah }), z.ZodError);
  }
  await assert.rejects(kasbon({ karyawan: " ", jumlah: 1 }), z.ZodError);
  await assert.rejects(
    kasbon({ karyawan: "Dwie", jumlah: 1, tanggal: "2026-02-29" }),
    z.ZodError,
  );
  for (const lebar_m of [[], [0], [-1], [Infinity], [1e100], [0.0001]]) {
    await assert.rejects(
      alat.get("draf_penerimaan_rol")({ ...penerimaan, lebar_m }),
      z.ZodError,
    );
  }
});

test("hanya daftarkan draf sesuai hak akses klien jarak jauh", () => {
  const tersedia = [];
  daftarDraf(
    {
      registerTool(nama) {
        tersedia.push(nama);
      },
    },
    new Set(["draf_penjualan_maklon"]),
  );
  assert.deepEqual(tersedia, ["draf_penjualan_maklon"]);
});
