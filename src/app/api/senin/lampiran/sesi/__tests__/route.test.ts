import { NextRequest } from "next/server";
import { POST, PUT } from "../route";
import { AuthGuardError } from "@/lib/auth-guard-error";

let mockUid = "u1";
let mockRole = "user";
const mockBuatSesi = jest.fn();
const mockVerifikasi = jest.fn();
const mockInsert = jest.fn();
let mockProfil: Record<string, unknown> | null = {
  aktif_status: true,
  role: "user",
};

jest.mock("@/lib/auth-guard-server", () => ({
  AuthGuardError: jest.requireActual("@/lib/auth-guard-error").AuthGuardError,
  requireSession: async () => {
    if (!mockUid) throw new AuthGuardError("Masuk dahulu", 401);
    return { uid: mockUid, role: mockRole };
  },
  requireNotDemo: async (s: { uid: string; role: string }) => {
    if (s.role === "demo") throw new AuthGuardError("Demo ditolak", 403);
    return s;
  },
}));

jest.mock("@/lib/drive-senin", () => ({
  buatSesiUnggahDrive: (...args: unknown[]) => mockBuatSesi(...args),
  verifikasiBerkasDrive: (...args: unknown[]) => mockVerifikasi(...args),
}));

jest.mock("@/lib/db-unified", () => ({
  db: {
    queryOne: async () => ({ data: mockProfil, error: null }),
    insert: (...args: unknown[]) => mockInsert(...args),
  },
}));

beforeEach(() => {
  mockUid = "u1";
  mockRole = "user";
  mockProfil = { aktif_status: true, role: "user" };
  mockBuatSesi.mockReset();
  mockVerifikasi.mockReset();
  mockInsert.mockReset().mockResolvedValue({ error: null });
});

describe("API /api/senin/lampiran/sesi", () => {
  it("menolak permintaan tanpa sesi, asal berbeda, atau ukuran melebihi 100 MB", async () => {
    mockUid = "";
    const r401 = await POST(
      new NextRequest("https://app.gemiprint.com/api/senin/lampiran/sesi", {
        method: "POST",
        headers: { origin: "https://app.gemiprint.com" },
        body: JSON.stringify({ nama: "a.pdf", jenis: "application/pdf", ukuran: 1000 }),
      }),
    );
    expect(r401.status).toBe(401);

    mockUid = "u1";
    const rOrigin = await POST(
      new NextRequest("https://app.gemiprint.com/api/senin/lampiran/sesi", {
        method: "POST",
        headers: { origin: "https://evil.example" },
        body: JSON.stringify({ nama: "a.pdf", jenis: "application/pdf", ukuran: 1000 }),
      }),
    );
    expect(rOrigin.status).toBe(403);

    const r413 = await POST(
      new NextRequest("https://app.gemiprint.com/api/senin/lampiran/sesi", {
        method: "POST",
        headers: { origin: "https://app.gemiprint.com" },
        body: JSON.stringify({
          nama: "raksasa.pdf",
          jenis: "application/pdf",
          ukuran: 101 * 1024 * 1024,
        }),
      }),
    );
    expect(r413.status).toBe(413);
  });

  it("membuat sesi unggah bertahap dan memverifikasi berkas selesai dengan sidik SHA-256", async () => {
    mockBuatSesi.mockResolvedValue({
      urlUnggah: "https://www.googleapis.com/upload/drive/v3/files?upload_id=abc",
    });
    const rMulai = await POST(
      new NextRequest("https://app.gemiprint.com/api/senin/lampiran/sesi", {
        method: "POST",
        headers: { origin: "https://app.gemiprint.com" },
        body: JSON.stringify({
          nama: "katalog.pdf",
          jenis: "application/pdf",
          ukuran: 25 * 1024 * 1024,
        }),
      }),
    );
    expect(rMulai.status).toBe(200);
    expect(await rMulai.json()).toEqual({
      urlUnggah: "https://www.googleapis.com/upload/drive/v3/files?upload_id=abc",
    });
    expect(mockBuatSesi).toHaveBeenCalledWith({
      nama: "katalog.pdf",
      jenis: "application/pdf",
      ukuran: 25 * 1024 * 1024,
      asal: "https://app.gemiprint.com",
      uid: "u1",
    });

    const sidik = "f".repeat(64);
    mockVerifikasi.mockResolvedValue({
      id_drive: "drv_123",
      nama: "katalog.pdf",
      jenis: "application/pdf",
      ukuran: 25 * 1024 * 1024,
      sidik,
    });
    const rSelesai = await PUT(
      new NextRequest("https://app.gemiprint.com/api/senin/lampiran/sesi", {
        method: "PUT",
        body: JSON.stringify({
          id_drive: "drv_123",
          nama: "katalog.pdf",
          jenis: "application/pdf",
        }),
      }),
    );
    expect(rSelesai.status).toBe(201);
    const badan = await rSelesai.json();
    expect(badan).toMatchObject({
      nama: "katalog.pdf",
      jenis: "application/pdf",
      ukuran: 25 * 1024 * 1024,
      sidik,
    });
    expect(mockInsert).toHaveBeenCalledTimes(1);
  });
});
