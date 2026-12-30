import assert from "node:assert/strict";
import test from "node:test";
import { jalankan } from "./senin.mjs";

const larang = () => assert.fail("Panggilan tak terduga");
const dasar = { alat: larang, permintaan: larang, baca: larang, token: "" };

test("kirim hanya ke Senin.com dengan ID ruang eksplisit", async () => {
  const data = { aksi: "buat", ruang: "umum", isi: "Contoh" };
  const hasil = await jalankan(["kirim"], {
    ...dasar,
    token: "sesi",
    baca: () => JSON.stringify(data),
    permintaan: async (url, opsi) => {
      assert.equal(url, "https://app.gemiprint.com/api/senin");
      assert.equal(opsi.redirect, "error");
      assert.equal(opsi.headers.Authorization, "Bearer sesi");
      assert.deepEqual(JSON.parse(opsi.body), data);
      return Response.json({ ok: true, id: "id-1" });
    },
  });
  assert.deepEqual(hasil, { ok: true, id: "id-1" });
  await assert.rejects(
    jalankan([], { ...dasar, baca: () => '{"aksi":"buat"}' }),
    /ruang/,
  );
  await assert.rejects(jalankan(["masuk", "kata-sandi"], dasar), /Perintah/);
});

test("masuk menyimpan hanya token melalui masukan standar", async () => {
  const hasil = await jalankan(["masuk"], {
    ...dasar,
    alat: (nama, args, opsi) => {
      if (nama === "zenity") return { status: 0, stdout: "akun\x1f a|b \n" };
      assert.equal(nama, "secret-tool");
      assert.equal(args[0], "store");
      assert.equal(opsi.input, "sesi");
      assert.ok(!args.join().includes("sesi"));
      return { status: 0 };
    },
    permintaan: async (url, opsi) => {
      assert.equal(url, "https://app.gemiprint.com/api/auth/login");
      assert.equal(opsi.redirect, "error");
      assert.deepEqual(JSON.parse(opsi.body), {
        username: "akun",
        password: " a|b ",
      });
      return Response.json({ success: true, token: "sesi" });
    },
  });
  assert.deepEqual(hasil, { ok: true });
});

test("ruang hanya menampilkan id dan nama, keluar menghapus token lokal", async () => {
  const opsi = {
    ...dasar,
    alat: (nama, args) => {
      assert.equal(nama, "secret-tool");
      assert.deepEqual(args.slice(1), ["service", "gemiprint-senin"]);
      return { status: 0, stdout: "sesi\n" };
    },
    permintaan: async (_url, opsi) => {
      assert.equal(opsi.headers.Authorization, "Bearer sesi");
      return Response.json({
        ruang: [{ id: "a", nama: "A", anggota: ["x"] }],
        kiriman: ["privat"],
      });
    },
  };
  assert.deepEqual(await jalankan(["ruang"], opsi), [{ id: "a", nama: "A" }]);
  assert.deepEqual(
    await jalankan(["keluar"], { ...opsi, permintaan: larang }),
    { ok: true },
  );
});
