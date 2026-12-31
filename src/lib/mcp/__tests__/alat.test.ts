import { daftarDraf } from "../../../../scripts/mcp/draf.mjs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { daftarAlat } from "../alat";
import { ambilPapan, catatAksi } from "@/lib/services/senin-service";
import { getMaterials } from "@/lib/services/materials-service";
import { listBusinessActors } from "@/lib/services/business-actor-service";
import { cekDuplikatOperasiTerbaru } from "../sekali";

// Alat draf diuji secara terpisah oleh pengujian stdio Node.js.
jest.mock("../../../../scripts/mcp/draf.mjs", () => ({
  daftarDraf: jest.fn(),
}));
jest.mock("@/lib/auth-guard-server", () => ({
  requireNotDemo: jest.fn(async (s: { role: string }) => {
    if (s.role === "demo") throw new Error("Akun demo ditolak");
    return s;
  }),
}));
jest.mock("../sekali", () => ({
  cekDuplikatOperasiTerbaru: jest.fn(async () => false),
  catatJejakOperasi: jest.fn(async () => undefined),
}));
jest.mock("@/lib/services/senin-service", () => ({
  ambilPapan: jest.fn(async () => ({
    ruang: [{ id: "umum", nama: "Umum", privat: false, anggota: ["rahasia"] }],
    kiriman: [
      { id: "1", ruang: "umum", judul: "Neon", isi: "rahasia" },
      { id: "2", ruang: "umum", arsip: true },
      { id: "3", ruang: "lain" },
    ],
  })),
  catatAksi: jest.fn(async () => "tugas-baru-1"),
}));
jest.mock("@/lib/services/vendors-service", () => ({
  getVendors: jest.fn(async () => [
    { id: "a", nama_perusahaan: "Budijaya Ads", telepon: "rahasia" },
  ]),
}));
jest.mock("@/lib/services/customers-service", () => ({
  getPelanggan: jest.fn(),
}));
jest.mock("@/lib/services/katalog-maklon-service", () => ({
  listKatalogMaklon: jest.fn(),
}));
jest.mock("@/lib/services/materials-service", () => ({
  getMaterials: jest.fn(async () => [
    {
      id: "a",
      nama: "Flexi",
      satuan_dasar: "m²",
      jumlah_stok: 210,
      lacak_inventori_status: 1,
      average_cost_per_base_unit: 100,
      roll_variants: [
        {
          id: "rol-1m",
          aktif_status: 1,
          lebar_m: 1,
          panjang_tersedia_m: 70,
          average_cost_per_m2: 100,
        },
      ],
    },
  ]),
}));
jest.mock("@/lib/services/production-service", () => ({
  getProductionOrders: jest.fn(async () => [
    {
      nomor_spk: "SPK-01",
      pelanggan_nama: "Rusman",
      status: "Menunggu",
      catatan: "rahasia",
    },
    {
      nomor_spk: "SPK-02",
      pelanggan_nama: "Rusman",
      penjualan_dibatalkan: true,
    },
  ]),
}));
jest.mock("@/lib/services/business-actor-service", () => ({
  listBusinessActors: jest.fn(async () => [
    { id: "1", display_name: "Dwie", role_code: "a", is_active: 1 },
    { id: "2", display_name: "Dwie", role_code: "b", is_active: 1 },
  ]),
  listActorRoles: jest.fn(async () => [
    { role_code: "a", role_group: "staff" },
    { role_code: "b", role_group: "owner" },
  ]),
}));
const tutup: Client[] = [];
afterEach(async () => {
  jest.clearAllMocks();
  await Promise.all(tutup.splice(0).map((k) => k.close()));
});
async function mulai(role: string) {
  const server = new McpServer({ name: "uji", version: "1" });
  daftarAlat(server, { uid: "u", role });
  const [a, b] = InMemoryTransport.createLinkedPair();
  const klien = new Client({ name: "uji", version: "1" });
  await server.connect(a);
  await klien.connect(b);
  tutup.push(klien);
  return async (name: string, masukan: Record<string, unknown> = {}) => {
    const hasil = await klien.callTool({ name, arguments: masukan });
    const pesan = (hasil.content as { text: string }[])[0].text;
    expect(pesan).not.toContain("rahasia");
    return hasil.isError ? null : JSON.parse(pesan);
  };
}

it("membatasi jenis pencarian sesuai peran dan menyaring pemilik", async () => {
  const staf = await mulai("staff"),
    admin = await mulai("admin");
  expect(await staf("cari_data", { jenis: "vendor", nama: "budi" })).toEqual([
    { id: "a", nama: "Budijaya Ads" },
  ]);
  expect(
    await staf("cari_data", { jenis: "karyawan", nama: "dwi" }),
  ).toBeNull();
  expect(listBusinessActors).not.toHaveBeenCalled();
  expect(await admin("cari_data", { jenis: "karyawan", nama: "dwi" })).toEqual([
    { id: "1", nama: "Dwie" },
  ]);
});
it("menyajikan ringkasan tanpa biaya dan catatan pribadi", async () => {
  const staf = await mulai("staff");
  const stok = await staf("periksa_stok", { nama: "flexi" });
  expect(stok[0].jumlah_stok).toBe(210);
  expect(stok[0].rol[0].id).toBe("rol-1m");
  expect(JSON.stringify(stok)).not.toContain("cost");
  const produksi = await staf("status_produksi", { pencarian: "Rusman" });
  expect(produksi).toHaveLength(1);
  expect(produksi[0].nomor_spk).toBe("SPK-01");
});
it("tidak mengirim galat layanan atau memuat stok untuk peran tanpa akses", async () => {
  const biasa = await mulai("user");
  expect(await biasa("periksa_stok", { nama: "Flexi" })).toBeNull();
  expect(getMaterials).not.toHaveBeenCalled();
  jest.mocked(getMaterials).mockRejectedValueOnce(new Error("rahasia"));
  const staf = await mulai("staff");
  expect(await staf("periksa_stok", { nama: "Flexi" })).toBeNull();
});
it("hanya menampilkan ruang akun sendiri dan langsung menyimpan tugas Senin.com", async () => {
  const staf = await mulai("staff");
  expect(await staf("daftar_ruang_senin")).toEqual([
    { id: "umum", nama: "Umum", privat: false },
  ]);
  expect(await staf("daftar_tugas_senin", { ruang: "umum" })).toHaveLength(1);
  const tugas = { ruang: "umum", judul: "Neon", isi: "Hubungi Dede" };
  expect(await staf("buat_tugas_senin", tugas)).toMatchObject({
    tersimpan: true,
    eksekusi: "langsung",
    id: "tugas-baru-1",
  });
  expect(catatAksi).toHaveBeenCalledWith(
    { uid: "u", role: "staff" },
    expect.objectContaining({ aksi: "buat", ...tugas }),
  );
  expect(ambilPapan).toHaveBeenCalledWith({ uid: "u", role: "staff" });

  // Cegah duplikat otomatis dalam jendela 10 menit.
  jest.mocked(cekDuplikatOperasiTerbaru).mockResolvedValueOnce(true);
  expect(await staf("buat_tugas_senin", tugas)).toBeNull();
});

it("mengikuti izin menu operator dan kasir", async () => {
  const operator = await mulai("operator");
  expect(await operator("periksa_stok", { nama: "Flexi" })).toBeNull();
  expect(
    await operator("cari_data", { jenis: "vendor", nama: "Budi" }),
  ).toBeNull();
  expect(
    await operator("status_produksi", { pencarian: "SPK-01" }),
  ).toHaveLength(1);
  const kasir = await mulai("kasir");
  expect(await kasir("periksa_stok", { nama: "Flexi" })).toHaveLength(1);
  expect(
    await kasir("cari_data", { jenis: "katalog", nama: "Neon" }),
  ).toBeNull();
});

it("tidak mendaftarkan alat bagi peran demo dan peran tidak dikenal", () => {
  for (const role of ["demo", "asing"]) {
    const server = new McpServer({ name: "uji", version: "1" });
    const catat = jest.spyOn(server, "registerTool");
    daftarAlat(server, { uid: "u", role });
    expect(catat).not.toHaveBeenCalled();
  }
});

it.each([
  ["user", []],
  ["operator", ["draf_penjualan_maklon"]],
  ["staff", ["draf_penjualan_maklon", "draf_penerimaan_rol"]],
  ["manager", ["draf_penjualan_maklon", "draf_penerimaan_rol", "draf_kasbon"]],
] as const)("membatasi draf untuk %s", async (role, izin) => {
  await mulai(role);
  expect(daftarDraf).toHaveBeenCalledWith(expect.anything(), new Set(izin));
});
