import { GET, POST } from "../route";
import { db } from "@/lib/db-unified";
import { validasiLampiran } from "@/lib/lampiran-senin";
import { unduhDrive, unggahDrive } from "@/lib/drive-senin";
import { ambilPapan } from "@/lib/services/senin-service";
jest.mock("@/lib/db-unified", () => ({
  db: { query: jest.fn(), queryOne: jest.fn() },
}));
jest.mock(
  "@/lib/drive-senin",
  () => ({ unggahDrive: jest.fn(), unduhDrive: jest.fn() }),
  { virtual: true },
);
jest.mock("@/lib/services/senin-service", () => ({ ambilPapan: jest.fn() }), {
  virtual: true,
});
jest.mock("@/lib/auth-guard-server", () => ({
  ...jest.requireActual("@/lib/auth-guard-error"),
  requireNotDemo: async (s: unknown) => s,
  requireSession: async () => ({ uid: "a", role: "user" }),
}));
const berkas = {
  id: crypto.randomUUID(),
  nama: "uji.html",
  ukuran: 3,
  jenis: "text/html",
};
const permintaan = () =>
  new Request(
    "https://contoh.id/api/senin/lampiran?id=" +
      berkas.id +
      "&kiriman=" +
      crypto.randomUUID(),
  );
it("menolak lampiran dari ruang yang tidak terlihat", async () => {
  (ambilPapan as jest.Mock).mockResolvedValue({ kiriman: [] });
  expect((await GET(permintaan())).status).toBe(404);
  expect(unduhDrive).not.toHaveBeenCalled();
});
it("memaksa unduh konten aktif dan menyembunyikan identitas Drive", async () => {
  (ambilPapan as jest.Mock).mockResolvedValue({
    kiriman: [{ lampiran: [], komentar: [{ lampiran: [berkas] }] }],
  });
  (db.queryOne as jest.Mock).mockResolvedValue({
    data: { ...berkas, id_drive: "rahasia" },
  });
  (unduhDrive as jest.Mock).mockResolvedValue(new Response("123"));
  const r = await GET(permintaan());
  expect(r.headers.get("Content-Disposition")).toMatch(/^attachment/);
  expect(await r.text()).toBe("123");
});
it("menolak berkas orang lain yang baru ditautkan dan perubahan atribut lama", async () => {
  (db.query as jest.Mock).mockResolvedValue({ data: [] });
  expect(await validasiLampiran("a", [berkas], [])).toBe(false);
  expect(await validasiLampiran("a", [berkas], [berkas])).toBe(true);
  expect(
    await validasiLampiran("a", [{ ...berkas, jenis: "image/png" }], [berkas]),
  ).toBe(false);
});
it("menolak unggahan terlalu besar sebelum menghubungi Drive", async () => {
  const body = new FormData();
  body.set("berkas", new File([new Uint8Array(4194305)], "tes"));
  expect(
    (await POST(new Request(permintaan(), { method: "POST", body }))).status,
  ).toBe(413);
  expect(unggahDrive).not.toHaveBeenCalled();
});
