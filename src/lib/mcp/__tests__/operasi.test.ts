import { siapkanOperasi } from "../operasi";

const data = {
  jalur: "/api/keuangan/cash-book",
  metode: "POST",
  parameter: {},
  kueri: {},
  isi: { kredit: 500000 },
};

test("staf tidak boleh menyiapkan catatan manual", () => {
  for (const role of ["staff", "operator", "kasir", "user", "demo", "asing"]) {
    expect(() => siapkanOperasi(role, data, "tinjau")).toThrow();
  }
  for (const role of ["admin", "manager"]) {
    expect(siapkanOperasi(role, data, "tinjau").url).toBe(
      "https://app.gemiprint.com/api/keuangan/cash-book",
    );
  }
});

test("tolak operasi tak dikenal, identitas palsu, metode salah dan penyisipan jalur", () => {
  for (const ubah of [
    { jalur: "//contoh.com" },
    { isi: { dibuat_oleh: "lain" } },
    { metode: "TRACE" },
    { jalur: "/api/barang/[id]", metode: "DELETE", parameter: { id: "../pengguna" } },
    { jalur: "/api/passwords" },
  ]) {
    expect(() => siapkanOperasi("admin", { ...data, ...ubah }, "tinjau")).toThrow();
  }
  expect(() => siapkanOperasi("admin", data, "baca")).toThrow();
});

test("tolak parameter jalur dinamis yang menabrak rute statis", () => {
  expect(() =>
    siapkanOperasi(
      "admin",
      {
        jalur: "/api/pembelian/[id]",
        metode: "GET",
        parameter: { id: "debts" },
        kueri: {},
        isi: {},
      },
      "baca",
    ),
  ).toThrow();

  expect(() =>
    siapkanOperasi(
      "admin",
      {
        jalur: "/api/master/categories/[id]",
        metode: "PUT",
        parameter: { id: "reorder" },
        kueri: {},
        isi: {},
      },
      "tinjau",
    ),
  ).toThrow();

  // ID biasa yang tidak menabrak rute statis tetap diterima.
  expect(
    siapkanOperasi(
      "admin",
      {
        jalur: "/api/pembelian/[id]",
        metode: "GET",
        parameter: { id: "pb-123" },
        kueri: {},
        isi: {},
      },
      "baca",
    ).url,
  ).toBe("https://app.gemiprint.com/api/pembelian/pb-123");
});
