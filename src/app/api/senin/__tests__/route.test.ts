import { GET, POST } from "../route";
import { AuthGuardError } from "@/lib/auth-guard-error";
import type { Papan } from "@/lib/senin";

let mockUid = "a";
let mockRoleOverride: string | null = null;
const mockLampiran = jest.fn();
const mockData: Record<string, Record<string, unknown>[]> = {};
jest.mock("@/lib/auth-guard-server", () => ({
  AuthGuardError: jest.requireActual("@/lib/auth-guard-error").AuthGuardError,
  requireSession: async () => {
    if (!mockUid) throw new AuthGuardError("Masuk dahulu", 401);
    return {
      uid: mockUid,
      role: mockRoleOverride ?? (mockUid === "c" ? "admin" : "user"),
    };
  },
  requireNotDemo: async (s: { uid: string; role: string }) => {
    if (s.role === "demo")
      throw new AuthGuardError(
        "Akun demo tidak dapat melakukan perubahan data",
        403,
      );
    return s;
  },
}));
jest.mock("@/lib/lampiran-senin", () => ({
  validasiLampiran: (...args: unknown[]) => mockLampiran(...args),
}));
jest.mock("@/lib/db-unified", () => ({
  db: {
    query: async (
      t: string,
      { where = {}, offset = 0, limit = 1000 } = {},
    ) => ({
      data: mockData[t]
        .filter((row) =>
          Object.entries(where).every(([k, v]) =>
            Array.isArray(v) ? v.includes(row[k]) : row[k] === v,
          ),
        )
        .slice(offset, offset + limit),
    }),
    insert: async (t: string, row: Record<string, unknown>) => {
      mockData[t].push({ ...row, urutan: mockData[t].length + 1 });
      return { data: row };
    },
  },
}));
beforeEach(() => {
  mockUid = "a";
  mockRoleOverride = null;
  mockLampiran.mockResolvedValue(true);
  mockData.profil = ["a", "b", "c"].map((id) => ({
    id,
    nama_pengguna: id,
    aktif_status: true,
    role: id === "c" ? "admin" : "user",
  }));
  mockData.senin_ruang = [];
  mockData.senin_aktivitas = [];
});
const url = "http://localhost/api/senin";
const kirim = async (data: unknown) =>
  (await POST(new Request(url, { method: "POST", body: JSON.stringify(data) })))
    .status;
const baca = async (): Promise<Papan> => (await GET(new Request(url))).json();
const buat = {
  aksi: "buat",
  ruang: "umum",
  judul: "Tes",
  isi: "",
  warna: "biru",
  tugas: [],
  tenggat: "",
  daftar: ["Pertama", "Kedua"],
  pilihan: ["A", "B"],
  bersama: false,
  lampiran: [],
};
it("menolak sesi kosong dan profil nonaktif", async () => {
  mockUid = "";
  expect(await kirim(buat)).toBe(401);
  mockUid = "b";
  mockData.profil[1].aktif_status = false;
  expect((await GET(new Request(url))).status).toBe(403);
});
it("merahasiakan ruang privat meski ID diketahui oleh admin di luar ruang", async () => {
  expect(
    await kirim({
      aksi: "ruang",
      nama: "Rahasia",
      privat: true,
      anggota: ["b"],
    }),
  ).toBe(200);
  const ruang = (await baca()).ruang[1].id;
  expect(await kirim({ ...buat, ruang })).toBe(200);
  mockUid = "b";
  const { id } = (await baca()).kiriman[0];
  mockUid = "c";
  expect((await baca()).kiriman).toHaveLength(0);
  expect(await kirim({ aksi: "komentar", id, isi: "Tes", lampiran: [] })).toBe(
    403,
  );
  expect(await kirim({ ...buat, ruang })).toBe(403);
});
it("membatasi penyuntingan dan menjaga hasil tindakan bersama", async () => {
  expect(await kirim(buat)).toBe(200);
  const { id } = (await baca()).kiriman[0];
  mockUid = "b";
  const ubah = { ...buat, aksi: "ubah", judul: "Diubah", id };
  expect(await kirim(ubah)).toBe(403);
  expect(await kirim({ aksi: "atur", id, bersama: true })).toBe(403);
  expect(await kirim({ aksi: "centang", id, indeks: 5, nilai: true })).toBe(
    422,
  );
  await Promise.all(
    [0, 1].map((indeks) => kirim({ aksi: "centang", id, indeks, nilai: true })),
  );
  expect(await kirim({ aksi: "pilih", id, indeks: 0 })).toBe(200);
  expect(
    await kirim({
      aksi: "komentar",
      id,
      isi: "Komentar",
      lampiran: [],
      uid: "a",
    }),
  ).toBe(200);
  mockUid = "a";
  expect(await (await GET(new Request(url + "?jumlah=1"))).json()).toEqual({
    jumlah: 1,
  });
  expect(await kirim({ aksi: "baca", id })).toBe(200);
  expect((await baca()).kiriman[0]).toMatchObject({
    baru: false,
    centang: { 0: { uid: "b" }, 1: { uid: "b" } },
    dipilih: { b: 0 },
    komentar: [{ uid: "b" }],
  });
  expect(await kirim({ aksi: "atur", id, bersama: true })).toBe(200);
  mockUid = "b";
  expect(await kirim(ubah)).toBe(200);
  expect((await baca()).kiriman[0]).toMatchObject({
    judul: "Diubah",
    bersama: true,
    pembuat: "a",
  });
});
it("menolak lampiran asing dan kiriman kosong", async () => {
  mockLampiran.mockResolvedValue(false);
  expect(
    await kirim({
      ...buat,
      lampiran: [{ id: "x", jenis: "image/png", ukuran: 3, nama: "x.png" }],
    }),
  ).toBe(403);
  expect(await kirim({ ...buat, judul: " ", pilihan: [], daftar: [] })).toBe(
    422,
  );
});

it("mengunci arsip sampai dipulihkan dan menghapusnya dari penanda baru", async () => {
  await kirim(buat);
  const { id } = (await baca()).kiriman[0];
  expect(await kirim({ aksi: "atur", id, arsip: true })).toBe(200);
  mockUid = "b";
  expect(
    await kirim({ aksi: "komentar", id, isi: "Komentar", lampiran: [] }),
  ).toBe(403);
  expect(await (await GET(new Request(url + "?jumlah=1"))).json()).toEqual({
    jumlah: 0,
  });
  mockUid = "c";
  expect(await kirim({ aksi: "atur", id, arsip: false })).toBe(200);
  expect(
    await kirim({ aksi: "komentar", id, isi: "Komentar", lampiran: [] }),
  ).toBe(200);
});

it("membaca lebih dari satu halaman tanpa kehilangan komentar", async () => {
  await kirim(buat);
  const { id } = (await baca()).kiriman[0];
  const baris = mockData.senin_aktivitas[0];
  for (let i = 0; i < 505; i++)
    mockData.senin_aktivitas.push({
      ...baris,
      id: String(i),
      aksi: "komentar",
      muatan_json: JSON.stringify({
        aksi: "komentar",
        id,
        isi: String(i),
        lampiran: [],
      }),
    });
  expect((await baca()).kiriman[0].komentar).toHaveLength(505);
});

it("menerima catatan singkat lewat API dengan tujuan eksplisit dan mengembalikan ID", async () => {
  const aksi = { aksi: "buat", isi: "Periksa tinta" };
  expect(await kirim(aksi)).toBe(422);
  const res = await POST(
    new Request(url, {
      method: "POST",
      body: JSON.stringify({
        ...aksi,
        ruang: "umum",
        pembuat: "b",
        semat: true,
      }),
    }),
  );
  expect(res.status).toBe(200);
  const { id } = await res.json();
  expect(id).toEqual(expect.any(String));
  expect((await baca()).kiriman[0]).toMatchObject({
    id,
    ruang: "umum",
    isi: aksi.isi,
    pembuat: "a",
    bersama: false,
    semat: false,
    daftar: [],
    lampiran: [],
  });
});

it("menyimpan riwayat lampiran lintas buat, ubah, dan komentar termasuk sidik SHA-256", async () => {
  const sidik1 = "1".repeat(64);
  const sidik2 = "2".repeat(64);
  const sidik3 = "3".repeat(64);
  const v1 = {
    id: "l1",
    nama: "desain.pdf",
    jenis: "application/pdf",
    ukuran: 1000,
    sidik: sidik1,
  };
  const v2 = {
    id: "l2",
    nama: "desain.pdf",
    jenis: "application/pdf",
    ukuran: 1500,
    sidik: sidik2,
  };
  const v3 = {
    id: "l3",
    nama: "desain.pdf",
    jenis: "application/pdf",
    ukuran: 1800,
    sidik: sidik3,
  };

  expect(await kirim({ ...buat, lampiran: [v1] })).toBe(200);
  const { id } = (await baca()).kiriman[0];
  expect(await kirim({ ...buat, aksi: "ubah", id, lampiran: [v2] })).toBe(200);
  mockUid = "b";
  expect(
    await kirim({
      aksi: "komentar",
      id,
      isi: "Revisi final",
      lampiran: [v3],
    }),
  ).toBe(200);

  const kiriman = (await baca()).kiriman[0];
  expect(kiriman.riwayatLampiran).toHaveLength(3);
  expect(kiriman.riwayatLampiran?.map((r) => [r.id, r.sumber, r.oleh])).toEqual(
    [
      ["l1", "postingan", "a"],
      ["l2", "postingan", "a"],
      ["l3", "komentar", "b"],
    ],
  );
  expect(kiriman.riwayatLampiran?.[0].sidik).toBe(sidik1);
});

it("mendukung warna kartu hex kustom serta penghapusan postingan hanya oleh pembuat atau admin", async () => {
  expect(await kirim({ ...buat, warna: "#10b981" })).toBe(200);
  expect(await kirim({ ...buat, warna: "#zzz" })).toBe(422);
  const { id } = (await baca()).kiriman[0];
  expect((await baca()).kiriman[0].warna).toBe("#10b981");

  // Pengguna lain tidak boleh menghapus.
  mockUid = "b";
  expect(await kirim({ aksi: "hapus", id })).toBe(403);
  expect(await (await GET(new Request(url + "?jumlah=1"))).json()).toEqual({
    jumlah: 1,
  });

  // Pembuat (atau admin) dapat menghapus dan penanda baru ikut hilang.
  mockUid = "a";
  expect(await kirim({ aksi: "hapus", id })).toBe(200);
  expect((await baca()).kiriman).toHaveLength(0);
  mockUid = "b";
  expect(await (await GET(new Request(url + "?jumlah=1"))).json()).toEqual({
    jumlah: 0,
  });
});

it("menyimpan saluran, prioritas, dan kontak saat buat maupun ubah serta menolak nilai tidak valid", async () => {
  expect(
    await kirim({ ...buat, saluran: "telegram" }),
  ).toBe(422);
  expect(
    await kirim({ ...buat, prioritas: "super" }),
  ).toBe(422);
  expect(
    await kirim({ ...buat, kontakNama: "x".repeat(121) }),
  ).toBe(422);

  expect(
    await kirim({
      ...buat,
      saluran: "whatsapp",
      prioritas: "mendesak",
      kontakNama: "Budi",
      kontakInfo: "08123456789",
      tugas: ["a", "a"],
    }),
  ).toBe(200);

  const pertama = (await baca()).kiriman[0];
  expect(pertama).toMatchObject({
    saluran: "whatsapp",
    prioritas: "mendesak",
    kontakNama: "Budi",
    kontakInfo: "08123456789",
    tugas: ["a"],
  });
  expect("jejak" in pertama).toBe(false);

  expect(
    await kirim({
      ...buat,
      aksi: "ubah",
      id: pertama.id,
      saluran: "email",
      prioritas: "segera",
      kontakNama: "Budi Santoso",
      kontakInfo: "budi@contoh.id",
    }),
  ).toBe(200);

  const diperbarui = (await baca()).kiriman[0];
  expect(diperbarui).toMatchObject({
    saluran: "email",
    prioritas: "segera",
    kontakNama: "Budi Santoso",
    kontakInfo: "budi@contoh.id",
  });

  // Menyunting tanpa menyertakan saluran/prioritas/kontak mempertahankan nilai sebelumnya.
  expect(
    await kirim({
      ...buat,
      aksi: "ubah",
      id: pertama.id,
      judul: "Judul Tanpa Ubah Kontak",
    }),
  ).toBe(200);
  expect((await baca()).kiriman[0]).toMatchObject({
    judul: "Judul Tanpa Ubah Kontak",
    saluran: "email",
    prioritas: "segera",
    kontakNama: "Budi Santoso",
    kontakInfo: "budi@contoh.id",
  });

  // Menyertakan nilai kosong secara eksplisit membersihkan saluran/kontak dan mereset prioritas.
  expect(
    await kirim({
      ...buat,
      aksi: "ubah",
      id: pertama.id,
      saluran: "",
      prioritas: "normal",
      kontakNama: "",
      kontakInfo: "",
    }),
  ).toBe(200);
  expect((await baca()).kiriman[0]).toMatchObject({
    saluran: "",
    prioritas: "normal",
    kontakNama: "",
    kontakInfo: "",
  });
});

it("mengisi nilai bawaan aman untuk data lama tanpa field baru dan menyertakan namaPengguna", async () => {
  mockData.senin_aktivitas.push({
    id: "lama-1",
    ruang_id: "umum",
    kiriman_id: "lama-1",
    dibuat_oleh: "a",
    dibuat_pada: "2026-12-01T08:00:00.000Z",
    aksi: "buat",
    urutan: 1,
    muatan_json: JSON.stringify(buat),
  });
  mockData.senin_aktivitas.push({
    id: "lama-2",
    ruang_id: "umum",
    kiriman_id: "lama-1",
    dibuat_oleh: "a",
    dibuat_pada: "2026-12-01T09:00:00.000Z",
    aksi: "ubah",
    urutan: 2,
    muatan_json: JSON.stringify({
      ...buat,
      aksi: "ubah",
      id: "lama-1",
      judul: "Judul Lama Diubah",
    }),
  });

  const papanBaca = await baca();
  expect(papanBaca.pengguna[0]).toMatchObject({ id: "a", namaPengguna: "a" });
  const kiriman = papanBaca.kiriman[0];
  expect(kiriman).toMatchObject({
    id: "lama-1",
    judul: "Judul Lama Diubah",
    saluran: "",
    prioritas: "normal",
    kontakNama: "",
    kontakInfo: "",
  });
});

it("mengizinkan anggota ruang non-pembuat mengklaim tugas dan mengubah status/prioritas/saluran", async () => {
  expect(await kirim(buat)).toBe(200);
  const { id } = (await baca()).kiriman[0];

  mockUid = "b";
  // Tetap menolak perubahan pengaturan pengelola.
  expect(await kirim({ aksi: "atur", id, arsip: true })).toBe(403);
  expect(await kirim({ aksi: "atur", id, semat: true })).toBe(403);
  expect(await kirim({ aksi: "atur", id, bersama: true })).toBe(403);
  // Menolak atur kosong.
  expect(await kirim({ aksi: "atur", id })).toBe(422);

  // Anggota aktif dapat mengambil tugas + mengubah status sekaligus.
  expect(
    await kirim({
      aksi: "atur",
      id,
      tugas: ["b", "b"],
      status: "Dikerjakan",
    }),
  ).toBe(200);
  // Anggota aktif dapat mengubah prioritas dan saluran.
  expect(
    await kirim({
      aksi: "atur",
      id,
      prioritas: "mendesak",
      saluran: "whatsapp",
    }),
  ).toBe(200);

  const kiriman = (await baca()).kiriman[0];
  expect(kiriman).toMatchObject({
    tugas: ["b"],
    status: "Dikerjakan",
    prioritas: "mendesak",
    saluran: "whatsapp",
  });

  // Anggota aktif dapat menghapus label saluran dan mengosongkan penanggung jawab.
  expect(await kirim({ aksi: "atur", id, saluran: "", tugas: [] })).toBe(200);
  const setelahBersih = (await baca()).kiriman[0];
  expect(setelahBersih).toMatchObject({ saluran: "", tugas: [] });

  // Pembuat dapat menyematkan, melepas sematan, mengarsipkan, dan memulihkan.
  mockUid = "a";
  expect(await kirim({ aksi: "atur", id, semat: true })).toBe(200);
  expect((await baca()).kiriman[0].semat).toBe(true);
  expect(await kirim({ aksi: "atur", id, semat: false })).toBe(200);
  expect((await baca()).kiriman[0].semat).toBe(false);
  expect(await kirim({ aksi: "atur", id, arsip: true })).toBe(200);
  expect((await baca()).kiriman[0].arsip).toBe(true);
  expect(await kirim({ aksi: "atur", id, arsip: false })).toBe(200);
  expect((await baca()).kiriman[0].arsip).toBe(false);
});

it("mengizinkan anggota ruang mengunggah versi baru lampiran bernama berbeda beserta catatan dan menolak grup tidak dikenal", async () => {
  const v1 = {
    id: "l1",
    nama: "spanduk.pdf",
    jenis: "application/pdf",
    ukuran: 1000,
    sidik: "1".repeat(64),
  };
  const v2 = {
    id: "l2",
    nama: "spanduk-revisi-final.pdf",
    jenis: "application/pdf",
    ukuran: 1400,
    sidik: "2".repeat(64),
  };

  expect(await kirim({ ...buat, lampiran: [v1] })).toBe(200);
  const { id } = (await baca()).kiriman[0];

  // Grup versi yang tidak ada di postingan ditolak 422.
  mockUid = "b";
  expect(
    await kirim({
      aksi: "versi_lampiran",
      id,
      grupVersi: "tidak-ada.pdf",
      lampiran: v2,
    }),
  ).toBe(422);

  // Anggota aktif (non-pembuat) dapat mengunggah versi baru untuk grup yang ada.
  expect(
    await kirim({
      aksi: "versi_lampiran",
      id,
      grupVersi: "spanduk.pdf",
      lampiran: v2,
      catatan: "Revisi ukuran jadi 3x1m",
    }),
  ).toBe(200);

  const kiriman = (await baca()).kiriman[0];
  expect(kiriman.lampiran[0]).toMatchObject({
    id: "l2",
    nama: "spanduk-revisi-final.pdf",
    grupVersi: "spanduk.pdf",
    catatanVersi: "Revisi ukuran jadi 3x1m",
  });
  expect(kiriman.riwayatLampiran).toHaveLength(2);
  expect(kiriman.riwayatLampiran?.[1]).toMatchObject({
    id: "l2",
    sumber: "versi",
    oleh: "b",
    grupVersi: "spanduk.pdf",
    catatanVersi: "Revisi ukuran jadi 3x1m",
  });
});

it("menolak penugasan lewat atur ke pengguna nonaktif atau anggota di luar ruang privat", async () => {
  // Buat ruang privat hanya beranggotakan a dan b (c tidak termasuk).
  expect(
    await kirim({
      aksi: "ruang",
      nama: "Khusus",
      privat: true,
      anggota: ["b"],
    }),
  ).toBe(200);
  const ruangPrivat = (await baca()).ruang[1].id;
  expect(await kirim({ ...buat, ruang: ruangPrivat })).toBe(200);
  const { id } = (await baca()).kiriman[0];

  // Anggota c berada di luar ruang privat -> ditolak 403.
  mockUid = "b";
  expect(await kirim({ aksi: "atur", id, tugas: ["c"] })).toBe(403);

  // Pengguna tidak dikenal / nonaktif -> ditolak 403.
  expect(await kirim({ aksi: "atur", id, tugas: ["tidak-ada"] })).toBe(403);
  mockData.profil[0].aktif_status = false;
  expect(await kirim({ aksi: "atur", id, tugas: ["a"] })).toBe(403);
});

it("mengizinkan akun demo membaca papan Senin.com secara hanya-baca dan menolak semua mutasi", async () => {
  mockData.profil.push({
    id: "demo-usr-viewer",
    nama_pengguna: "demo.pengunjung",
    nama_lengkap: "Pengunjung Mode Demo",
    aktif_status: true,
    role: "demo",
  });
  expect(await kirim({ ...buat, judul: "Order Simulasi Demo" })).toBe(200);
  const jumlahAwal = mockData.senin_aktivitas.length;

  // Simulasikan akun demo yang uid sesinya dari public.profil (berbeda dari demo-usr-viewer).
  mockUid = "public-demo-session-uid";
  mockRoleOverride = "demo";

  const papanDemo = await baca();
  expect(papanDemo.hanyaBaca).toBe(true);
  expect(papanDemo.admin).toBe(false);
  expect(papanDemo.uid).toBe("demo-usr-viewer");
  expect(papanDemo.kiriman).toHaveLength(1);
  expect(papanDemo.kiriman[0].judul).toBe("Order Simulasi Demo");
  expect(await (await GET(new Request(url + "?jumlah=1"))).json()).toEqual({
    jumlah: 1,
  });

  // Semua aksi tulis tetap ditolak 403 tanpa menyentuh tabel aktivitas.
  expect(await kirim(buat)).toBe(403);
  expect(await kirim({ aksi: "baca", id: papanDemo.kiriman[0].id })).toBe(403);
  expect(mockData.senin_aktivitas).toHaveLength(jumlahAwal);
});
