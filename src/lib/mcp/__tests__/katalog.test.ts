import { existsSync, readdirSync, readFileSync } from "node:fs";
import { bolehLangsung, operasiUntuk } from "../katalog";

test("setiap metode API usaha memiliki aturan unik dan halaman aplikasi yang tersedia", () => {
  const daftar = operasiUntuk("admin");
  const nyata = readdirSync("src/app/api", {
    recursive: true,
    encoding: "utf8",
  })
    .filter(
      (s) =>
        /(^|\/)route\.ts$/.test(s) &&
        !/^(mcp\/|senin\/persetujuan-mcp\/|oauth\/)/.test(s),
    )
    .flatMap((s) => {
      const isi = readFileSync("src/app/api/" + s, "utf8");
      const jalur = ("/api/" + s).replace(/\/route\.ts$/, "");
      return Array.from(
        isi.matchAll(
          /export\s+(?:async\s+function|const)\s+(GET|POST|PUT|DELETE|PATCH|OPTIONS|HEAD)\b/g,
        ),
        (m) => m[1] + " " + jalur,
      );
    });
  expect(nyata).toHaveLength(177);
  expect(daftar.map((a) => a.metode + " " + a.jalur).sort()).toEqual(
    nyata.sort(),
  );
  for (const { halaman, keterangan } of daftar) {
    expect(existsSync("src/app" + halaman + "/page.tsx")).toBe(true);
    expect(keterangan.trim()).not.toBe("");
  }
});

function mode(role: string, metode: string, jalur: string) {
  return operasiUntuk(role).find(
    (a) => a.metode === metode && a.jalur === jalur,
  )?.mode;
}

test.each(["admin", "manager"])(
  "pengelola %s boleh membaca dan meninjau keuangan, kasbon, serta karyawan",
  (role) => {
    expect(mode(role, "GET", "/api/keuangan/cash-book")).toBe("baca");
    expect(mode(role, "POST", "/api/keuangan/cash-book")).toBe("tinjau");
    expect(mode(role, "GET", "/api/keuangan/config")).toBe("baca");
    expect(mode(role, "POST", "/api/keuangan/config/manage")).toBe("tinjau");
    expect(mode(role, "GET", "/api/penggajian/pinjaman")).toBe("baca");
    expect(mode(role, "POST", "/api/penggajian/pinjaman")).toBe("tinjau");
    expect(mode(role, "GET", "/api/business-actors")).toBe("baca");
    expect(mode(role, "POST", "/api/business-actors")).toBe("tinjau");
    expect(mode(role, "PATCH", "/api/finishing-options/manage")).toBe("tinjau");
  },
);

test("peran mengikuti menu serta izin API", () => {
  for (const role of ["staff", "operator", "kasir", "user"]) {
    expect(
      operasiUntuk(role).some((a) =>
        /^\/api\/(cashbook|keuangan|penggajian|business-actors|actor-roles|evaluate)/.test(
          a.jalur,
        ),
      ),
    ).toBe(false);
    expect(mode(role, "GET", "/api/senin")).toBe("baca");
    expect(mode(role, "GET", "/api/auth/me")).toBe("baca");
    expect(mode(role, "GET", "/api/pengaturan/toko")).toBe("baca");
    expect(mode(role, "POST", "/api/pembelian")).toBeUndefined();
    expect(mode(role, "GET", "/api/senin/drive")).toBeUndefined();
  }
  expect(mode("staff", "GET", "/api/pembelian")).toBe("baca");
  expect(mode("staff", "POST", "/api/inventori/konversi-rol")).toBe("tinjau");
  expect(mode("kasir", "POST", "/api/barang")).toBe("tinjau");
  expect(mode("kasir", "POST", "/api/inventori/konversi-rol")).toBe("tinjau");
  expect(
    mode("kasir", "POST", "/api/produksi/[id]/siap-diambil"),
  ).toBeUndefined();
  expect(mode("operator", "POST", "/api/produksi/[id]/siap-diambil")).toBe(
    "tinjau",
  );
  expect(mode("operator", "GET", "/api/barang")).toBeUndefined();
  expect(mode("operator", "POST", "/api/inventori/konversi-rol")).toBeUndefined();
  expect(mode("user", "GET", "/api/pos/sales")).toBeUndefined();
  for (const role of ["", "demo", "asing"])
    expect(operasiUntuk(role)).toEqual([]);
});

test("jalur sensitif dan kredensial tetap terbatas di aplikasi web", () => {
  const daftarAdmin = operasiUntuk("admin");
  const hitung = {
    baca: daftarAdmin.filter((a) => a.mode === "baca").length,
    tinjau: daftarAdmin.filter((a) => a.mode === "tinjau").length,
    aplikasi: daftarAdmin.filter((a) => a.mode === "aplikasi").length,
  };
  expect(hitung).toEqual({ baca: 58, tinjau: 93, aplikasi: 26 });

  for (const a of daftarAdmin) {
    if (
      /^\/api\/(auth\/(login|logout|register)|sync|passwords|cashbook\/delete-all|senin\/(drive|lampiran))/.test(
        a.jalur,
      )
    ) {
      expect(a.mode).toBe("aplikasi");
    }
    if (a.jalur === "/api/pengguna" && a.metode === "POST") {
      expect(a.mode).toBe("aplikasi");
    }
    if (a.jalur === "/api/pengguna/[id]") {
      expect(a.mode).toBe("aplikasi");
    }
    if (a.jalur === "/api/cashbook-formula" && a.metode === "POST") {
      expect(a.mode).toBe("aplikasi");
    }
    if (a.mode === "baca") expect(a.metode).toBe("GET");
    if (a.mode === "tinjau") expect(a.metode).not.toBe("GET");
  }
});

test("matriks jumlah operasi yang dapat dijalankan MCP per peran", () => {
  const ringkas = (role: string) => {
    const d = operasiUntuk(role);
    return {
      baca: d.filter((a) => a.mode === "baca").length,
      tinjau: d.filter((a) => a.mode === "tinjau").length,
      aplikasi: d.filter((a) => a.mode === "aplikasi").length,
    };
  };
  expect({
    admin: ringkas("admin"),
    manager: ringkas("manager"),
    staff: ringkas("staff"),
    kasir: ringkas("kasir"),
    operator: ringkas("operator"),
    user: ringkas("user"),
    demo: ringkas("demo"),
  }).toEqual({
    admin: { baca: 58, tinjau: 93, aplikasi: 26 },
    manager: { baca: 58, tinjau: 93, aplikasi: 22 },
    staff: { baca: 41, tinjau: 27, aplikasi: 20 },
    kasir: { baca: 34, tinjau: 25, aplikasi: 20 },
    operator: { baca: 19, tinjau: 10, aplikasi: 20 },
    user: { baca: 10, tinjau: 2, aplikasi: 20 },
    demo: { baca: 0, tinjau: 0, aplikasi: 0 },
  });
});

test("persetujuan bertingkat memisahkan aksi langsung, uang/stok, dan hapus", () => {
  // Tier 1: langsung tersimpan
  expect(bolehLangsung("POST", "/api/pelanggan", { nama: "Budi" })).toBe(true);
  expect(bolehLangsung("PUT", "/api/vendors", { nama_perusahaan: "Cello" })).toBe(true);
  expect(bolehLangsung("POST", "/api/senin", { aksi: "buat", judul: "Cek" })).toBe(true);
  expect(bolehLangsung("PATCH", "/api/surat-jalan/[id]", { status: "TERKIRIM" })).toBe(true);
  expect(bolehLangsung("PATCH", "/api/produksi/[id]", { status: "DIPROSES" })).toBe(true);
  expect(bolehLangsung("POST", "/api/pesanan-pembelian", { status: "DRAFT" })).toBe(true);
  expect(bolehLangsung("POST", "/api/penawaran", {})).toBe(true);
  expect(bolehLangsung("POST", "/api/inventori/opname", {})).toBe(true);

  // Tier 2: uang, stok, non-draf wajib tautan persetujuan
  expect(bolehLangsung("POST", "/api/pos/sales", {})).toBe(false);
  expect(bolehLangsung("POST", "/api/pembelian", {})).toBe(false);
  expect(bolehLangsung("POST", "/api/keuangan/cash-book", {})).toBe(false);
  expect(bolehLangsung("POST", "/api/penggajian/pinjaman", {})).toBe(false);
  expect(bolehLangsung("POST", "/api/inventori/konversi-rol", {})).toBe(false);
  expect(bolehLangsung("POST", "/api/pesanan-pembelian", { status: "SENT" })).toBe(false);
  expect(bolehLangsung("POST", "/api/pesanan-pembelian/[id]/terima", {})).toBe(false);
  expect(bolehLangsung("POST", "/api/penawaran/[id]/konversi", {})).toBe(false);
  expect(bolehLangsung("POST", "/api/inventori/opname/[id]/posting", {})).toBe(false);

  // Tier 3: semua DELETE, hapus Senin.com, dan retur wajib tautan persetujuan
  expect(bolehLangsung("DELETE", "/api/pelanggan", {})).toBe(false);
  expect(bolehLangsung("DELETE", "/api/surat-jalan/[id]", {})).toBe(false);
  expect(bolehLangsung("POST", "/api/senin", { aksi: "hapus", id: "1" })).toBe(false);
  expect(bolehLangsung("POST", "/api/retur-penjualan", {})).toBe(false);
  expect(bolehLangsung("POST", "/api/retur-pembelian", {})).toBe(false);
});
