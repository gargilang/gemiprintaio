import { GET, POST } from "../route";
import { tautanTugas, tautanOperasi } from "@/lib/mcp/tugas";
import { AuthGuardError } from "@/lib/auth-guard-error";

// Muat jose asli dari Node.js 22 untuk menguji JWE pada proyek Jest CommonJS.
jest.mock("jose", () =>
  process.getBuiltinModule("node:module").createRequire(__filename)("jose"),
);
jest.mock("@/lib/auth-guard-server", () => ({
  AuthGuardError: jest.requireActual("@/lib/auth-guard-error").AuthGuardError,
  requireSession: () => masuk(),
  requireNotDemo: (s: typeof sesi) => {
    if (s.role === "demo") throw new AuthGuardError("Demo", 403);
    return s;
  },
}));
jest.mock("@/lib/mcp/sekali", () => ({
  pakaiSekali: (...args: unknown[]) => sekali(...args),
  cekDuplikatOperasiTerbaru: (...args: unknown[]) => cekDuplikat(...args),
  catatJejakOperasi: (...args: unknown[]) => catatJejak(...args),
}));
jest.mock("@/lib/services/senin-service", () => ({
  ambilPapan: () => ({ ruang: [ruang] }),
  catatAksi: (...args: unknown[]) => catat(...args),
}));

const sesi = { uid: "akun-123", role: "staff" };
const ruang = { id: "xyz", nama: "<Toko>", privat: true };
const draf = { ruang: "xyz", judul: "Neon", isi: "<script>alert(1)</script>" };
const masuk = jest.fn();
const sekali = jest.fn();
const cekDuplikat = jest.fn();
const catatJejak = jest.fn();
const catat = jest.fn();
const awal = process.env.SESSION_SECRET;
beforeEach(() => {
  jest.resetAllMocks();
  process.env.SESSION_SECRET = "x".repeat(48);
  masuk.mockResolvedValue(sesi);
  sekali.mockResolvedValue(true);
  cekDuplikat.mockResolvedValue(false);
  catatJejak.mockResolvedValue(undefined);
  catat.mockResolvedValue("id-kiriman");
});
afterAll(() => {
  if (awal === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = awal;
});

function kirim(tautan: string, asal = "https://app.gemiprint.com") {
  const url = new URL(tautan);
  return POST(
    new Request(url.origin + url.pathname, {
      method: "POST",
      headers: { Origin: asal },
      body: new URLSearchParams({
        kode: url.searchParams.get("kode")!,
        aksi: "terbitkan",
        isi: "Diubah",
      }),
    }),
  );
}

it("tautan terenkripsi hanya menampilkan pratinjau dengan markah aman", async () => {
  const tautan = await tautanTugas(sesi, draf);
  expect(tautan).not.toMatch(/Neon|script|akun-123/);
  const hasil = await GET(new Request(tautan));
  expect(hasil.status).toBe(200);
  expect(hasil.headers.get("cache-control")).toContain("no-store");
  expect(hasil.headers.get("referrer-policy")).toBe("no-referrer");
  const html = await hasil.text();
  expect(html).toContain("&lt;Toko&gt;");
  expect(html).toContain("Privat");
  expect(html).toContain("&lt;script&gt;");
  expect(html).not.toContain("<script>");
  expect(catat).not.toHaveBeenCalled();
  expect(sekali).not.toHaveBeenCalled();
});

it("hanya menerbitkan sekali dan memakai isi dari tautan", async () => {
  const tautan = await tautanTugas(sesi, draf);
  sekali.mockResolvedValueOnce(true).mockResolvedValue(false);
  expect((await kirim(tautan)).status).toBe(303);
  expect((await kirim(tautan)).status).toBe(409);
  expect(catat).toHaveBeenCalledTimes(1);
  expect(catat).toHaveBeenCalledWith(
    sesi,
    expect.objectContaining({ ...draf, aksi: "buat" }),
  );
  expect(sekali.mock.calls[0]).toEqual(sekali.mock.calls[1]);
});

it("menolak akun lain, akun demo, sesi habis, dan asal lain", async () => {
  const tautan = await tautanTugas(sesi, draf);
  expect((await kirim(tautan, "https://lain.invalid")).status).toBe(403);
  masuk.mockResolvedValue({ ...sesi, uid: "lain" });
  expect((await GET(new Request(tautan))).status).toBe(403);
  expect((await kirim(tautan)).status).toBe(403);
  masuk.mockResolvedValue({ ...sesi, role: "demo" });
  expect((await kirim(tautan)).status).toBe(403);
  masuk.mockRejectedValue(new AuthGuardError("Masuk", 401));
  expect((await kirim(tautan)).status).toBe(401);
  expect(sekali).not.toHaveBeenCalled();
  expect(catat).not.toHaveBeenCalled();
});

it("menolak tautan rusak atau kedaluwarsa sebelum memakai izin", async () => {
  const tautan = await tautanTugas(sesi, draf);
  expect((await kirim(tautan + "rusak")).status).toBe(400);
  jest.useFakeTimers();
  try {
    jest.advanceTimersByTime(601000);
    expect((await kirim(tautan)).status).toBe(400);
  } finally {
    jest.useRealTimers();
  }
  expect(sekali).not.toHaveBeenCalled();
  expect(catat).not.toHaveBeenCalled();
});

jest.mock("@/lib/mcp/operasi", () => ({
  siapkanOperasi: (...args: unknown[]) => siapkan(...args),
}));
jest.mock("@/lib/services/users-service", () => ({ getUser: () => profil() }));
jest.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "sesi-internal" }) }),
}));
const siapkan = jest.fn();
const profil = jest.fn();
const operasi = {
  jalur: "/api/barang",
  metode: "POST",
  parameter: {},
  kueri: {},
  isi: { nama: "<Baru>" },
};
const url = "https://app.gemiprint.com/api/barang";
const asli = global.fetch;
beforeEach(() => {
  siapkan.mockReturnValue({ url, keterangan: "Tambah barang" });
  profil.mockReturnValue({ id: sesi.uid, aktif_status: true, role: sesi.role });
  global.fetch = jest
    .fn()
    .mockResolvedValue(Response.json({ rahasia: "tersembunyi" }));
});
afterEach(() => {
  global.fetch = asli;
});

it("memperlihatkan perubahan dan hanya mengirim JSON yang ditinjau", async () => {
  const tautan = await tautanOperasi(sesi, operasi);
  const html = await (await GET(new Request(tautan))).text();
  expect(html).toContain("Tambah barang");
  expect(html).toContain("&lt;Baru&gt;");
  expect(html).toContain("/api/barang");
  expect(tautan).not.toContain("sesi-internal");
  expect(global.fetch).not.toHaveBeenCalled();
  const hasil = await kirim(tautan);
  expect(hasil.status).toBe(200);
  expect(await hasil.text()).not.toContain("tersembunyi");
  expect(global.fetch).toHaveBeenCalledWith(
    url,
    expect.objectContaining({
      method: "POST",
      redirect: "error",
      body: JSON.stringify(operasi.isi),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer sesi-internal",
      },
    }),
  );
  expect(siapkan.mock.calls.at(-1)).toEqual(["staff", operasi, "tinjau"]);
});

it("menolak perubahan peran, URL tak tepercaya dan data terlalu panjang", async () => {
  const tautan = await tautanOperasi(sesi, operasi);
  profil.mockReturnValueOnce({
    id: sesi.uid,
    aktif_status: true,
    role: "manager",
  });
  expect((await kirim(tautan)).status).toBe(403);
  await expect(
    tautanOperasi(sesi, { ...operasi, isi: { nama: "a".repeat(7000) } }),
  ).rejects.toThrow();
  siapkan.mockReturnValue({
    url: "https://lain.invalid/api/barang",
    keterangan: "Keliru",
  });
  await expect(tautanOperasi(sesi, operasi)).rejects.toThrow();
  expect(sekali).not.toHaveBeenCalled();
  expect(global.fetch).not.toHaveBeenCalled();
});

it("meninjau jalur komponen lama dan menolak pengulangan perubahan API", async () => {
  siapkan.mockReturnValue({
    url: "https://app.gemiprint.com/api",
    keterangan: "Komponen barang",
  });
  const tautan = await tautanOperasi(sesi, {
    ...operasi,
    jalur: "/api",
    metode: "DELETE",
  });
  expect(await (await GET(new Request(tautan))).text()).toContain("Hapus");
  sekali.mockResolvedValue(false);
  expect((await kirim(tautan)).status).toBe(409);
  expect(sekali).toHaveBeenCalledWith("operasi", expect.any(String));
  expect(global.fetch).not.toHaveBeenCalled();
});

it("menolak persetujuan Senin.com jika akun dinonaktifkan atau perannya berubah", async () => {
  const tautan = await tautanTugas(sesi, draf);
  profil.mockReturnValueOnce({
    id: sesi.uid,
    aktif_status: false,
    role: sesi.role,
  });
  expect((await kirim(tautan)).status).toBe(403);
  masuk.mockResolvedValue({ ...sesi, role: "admin" });
  profil.mockReturnValue({ id: sesi.uid, aktif_status: true, role: "admin" });
  expect((await kirim(tautan)).status).toBe(403);
  expect(sekali).not.toHaveBeenCalled();
  expect(catat).not.toHaveBeenCalled();
});

it("mengirim DELETE tanpa isi untuk penghapusan berdasarkan URL", async () => {
  const tautan = await tautanOperasi(sesi, {
    ...operasi,
    metode: "DELETE",
    isi: {},
  });
  expect((await kirim(tautan)).status).toBe(200);
  expect(jest.mocked(global.fetch).mock.calls[0][1]?.body).toBeUndefined();
});

it("memperingatkan kemungkinan transaksi ganda dan mewajibkan konfirmasi ulang", async () => {
  const tautan = await tautanOperasi(sesi, {
    ...operasi,
    isi: { nama: "Flexi", total_jumlah: 3000000 },
  });
  cekDuplikat.mockResolvedValue(true);
  const html = await (await GET(new Request(tautan))).text();
  expect(html).toContain("Peringatan kemungkinan transaksi ganda");
  expect(html).toContain("Rp3.000.000");

  // Tanpa centang konfirmasi_ganda ditolak 409 sebelum memakai jti.
  expect((await kirim(tautan)).status).toBe(409);
  expect(sekali).not.toHaveBeenCalled();
  expect(global.fetch).not.toHaveBeenCalled();

  // Dengan konfirmasi_ganda=ya diperbolehkan jalan.
  const urlObj = new URL(tautan);
  const res = await POST(
    new Request(urlObj.origin + urlObj.pathname, {
      method: "POST",
      headers: { Origin: "https://app.gemiprint.com" },
      body: new URLSearchParams({
        kode: urlObj.searchParams.get("kode")!,
        aksi: "terbitkan",
        konfirmasi_ganda: "ya",
      }),
    }),
  );
  expect(res.status).toBe(200);
  expect(catatJejak).toHaveBeenCalledTimes(1);
});

it("menerima Origin: null dari Firefox/Zen hanya bila Sec-Fetch-Site same-origin", async () => {
  const tautan = await tautanTugas(sesi, draf);
  const urlObj = new URL(tautan);
  const body = new URLSearchParams({
    kode: urlObj.searchParams.get("kode")!,
    aksi: "terbitkan",
  });

  // Origin: null tanpa Sec-Fetch-Site: same-origin wajib ditolak.
  const ditolak = await POST(
    new Request(urlObj.origin + urlObj.pathname, {
      method: "POST",
      headers: { Origin: "null", "Sec-Fetch-Site": "cross-site" },
      body,
    }),
  );
  expect(ditolak.status).toBe(403);

  // Origin: null dengan Sec-Fetch-Site: same-origin (perilaku Firefox/Zen) diterima.
  const diterima = await POST(
    new Request(urlObj.origin + urlObj.pathname, {
      method: "POST",
      headers: { Origin: "null", "Sec-Fetch-Site": "same-origin" },
      body,
    }),
  );
  expect(diterima.status).toBe(303);
});
