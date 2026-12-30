import { db } from "@/lib/db-unified";
import { NextRequest } from "next/server";
import { requireSession } from "@/lib/auth-guard-server";
import { bacaKoneksi, simpanKoneksi } from "@/lib/koneksi-senin";
import { unggahDrive, unduhDrive, periksaDrive } from "@/lib/drive-senin";
import { GET, POST } from "../route";

jest.mock("@/lib/db-unified", () => ({ db: { queryOne: jest.fn() } }));
jest.mock("@/lib/auth-guard-server", () => ({
  requireSession: jest.fn(),
  AuthGuardError: jest.requireActual("@/lib/auth-guard-error").AuthGuardError,
}));
jest.mock(
  "@/lib/koneksi-senin",
  () => ({
    bacaKoneksi: jest.fn(),
    simpanKoneksi: jest.fn(),
  }),
  { virtual: true },
);

const asal = "https://app.gemiprint.com";
const alamat = asal + "/api/senin/drive";
const mulai = () =>
  POST(new NextRequest(alamat, { method: "POST", headers: { origin: asal } }));
const asli = global.fetch;
const kirim = jest.fn();

beforeEach(() => {
  jest.resetAllMocks();
  jest
    .mocked(db.queryOne)
    .mockResolvedValue({
      data: { role: "admin", aktif_status: true },
      error: null,
    });
  global.fetch = kirim;
  process.env.GOOGLE_CLIENT_ID = "aplikasi";
  process.env.GOOGLE_CLIENT_SECRET = "rahasia";
  jest.mocked(requireSession).mockResolvedValue({ uid: "satu", role: "admin" });
  jest.mocked(bacaKoneksi).mockResolvedValue("tersimpan");
});

afterEach(() => {
  global.fetch = asli;
  delete process.env.GOOGLE_CLIENT_ID;
  delete process.env.GOOGLE_CLIENT_SECRET;
});

test("hanya admin dapat mengaitkan Drive", async () => {
  jest
    .mocked(requireSession)
    .mockResolvedValue({ uid: "dua", role: "manager" });
  expect((await mulai()).status).toBe(403);
  expect((await GET(new NextRequest(alamat))).status).toBe(403);
  expect(kirim).not.toHaveBeenCalled();
});

test("tolak permintaan lintas situs dan respons tanpa penanda asal", async () => {
  expect(
    (
      await POST(
        new NextRequest(alamat, {
          method: "POST",
          headers: { origin: "https://lain.test" },
        }),
      )
    ).status,
  ).toBe(403);
  expect(
    (await GET(new NextRequest(alamat + "?code=abc&state=palsu"))).status,
  ).toBe(400);
  expect(kirim).not.toHaveBeenCalled();
});

test("izin hanya drive.file dan token disimpan atas nama admin yang memulai", async () => {
  const awal = await mulai();
  const url = new URL(awal.headers.get("location")!);
  expect(url.origin).toBe("https://accounts.google.com");
  expect(url.searchParams.get("scope")).toBe(
    "https://www.googleapis.com/auth/drive.file",
  );
  expect(url.searchParams.get("access_type")).toBe("offline");
  expect(url.searchParams.get("redirect_uri")).toBe(alamat);
  const cookie = awal.headers.get("set-cookie")!.split(";")[0];
  const balasan = () =>
    GET(
      new NextRequest(
        alamat + "?code=abc&state=" + url.searchParams.get("state"),
        { headers: { cookie } },
      ),
    );
  jest
    .mocked(requireSession)
    .mockResolvedValueOnce({ uid: "lain", role: "admin" });
  expect((await balasan()).status).toBe(400);
  kirim.mockResolvedValueOnce(
    Response.json({ refresh_token: "baru", access_token: "akses" }),
  );
  const selesai = await balasan();
  expect(selesai.headers.get("location")).toContain(
    "/senin/penyimpanan?hasil=berhasil",
  );
  expect(simpanKoneksi).toHaveBeenCalledWith("baru", "satu");
});

test("berkas diunggah ke folder privat tanpa izin publik", async () => {
  kirim
    .mockResolvedValueOnce(Response.json({ access_token: "akses" }))
    .mockResolvedValueOnce(Response.json({ files: [] }))
    .mockResolvedValueOnce(Response.json({ id: "folder", shared: false }))
    .mockResolvedValueOnce(Response.json({ id: "berkas", shared: false }));
  const id = await unggahDrive(
    new File(["contoh"], "cetak.pdf", { type: "application/pdf" }),
  );
  expect(id).toBe("berkas");
  const [url, opsi] = kirim.mock.calls[3];
  expect(url).toContain("uploadType=multipart");
  expect(await opsi.body.text()).toContain('"parents":["folder"]');
  expect(kirim).toHaveBeenCalledTimes(4);
});

test("tolak pengunggahan ke folder yang telah dibagikan", async () => {
  kirim
    .mockResolvedValueOnce(Response.json({ access_token: "akses" }))
    .mockResolvedValueOnce(
      Response.json({ files: [{ id: "folder", shared: true }] }),
    );
  await expect(unggahDrive(new File(["tes"], "a"))).rejects.toThrow();
  expect(kirim).toHaveBeenCalledTimes(2);
});

test("unduh memakai token akses dan isi asli", async () => {
  kirim
    .mockResolvedValueOnce(Response.json({ access_token: "akses" }))
    .mockResolvedValueOnce(new Response("isi"));
  expect(await (await unduhDrive("abc")).text()).toBe("isi");
  expect(kirim.mock.calls[1][0]).toBe(
    "https://www.googleapis.com/drive/v3/files/abc?alt=media",
  );
  expect(kirim.mock.calls[1][1].headers.Authorization).toBe("Bearer akses");
});

test("tanpa koneksi tidak menghubungi Google", async () => {
  jest.mocked(bacaKoneksi).mockResolvedValue(null);
  await expect(unduhDrive("abc")).rejects.toThrow(/belum terhubung/);
  expect(kirim).not.toHaveBeenCalled();
});

test("uji koneksi hanya menampilkan identitas dan kuota", async () => {
  kirim
    .mockResolvedValueOnce(Response.json({ access_token: "akses" }))
    .mockResolvedValueOnce(
      Response.json({
        user: { emailAddress: "contoh@example.com", permissionId: "privat" },
        storageQuota: { usage: "200", limit: "500" },
      }),
    );
  expect(await periksaDrive()).toEqual({
    akun: "contoh@example.com",
    terpakai: 200,
    batas: 500,
  });
});

test("sesi lama milik admin nonaktif tidak bisa mengaitkan akun", async () => {
  jest
    .mocked(db.queryOne)
    .mockResolvedValue({
      data: { role: "admin", aktif_status: false },
      error: null,
    });
  expect((await mulai()).status).toBe(403);
});
