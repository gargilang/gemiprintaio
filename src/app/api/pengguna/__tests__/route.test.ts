import { NextRequest } from "next/server";
import { GET, POST } from "../route";
import { PUT, DELETE } from "../[id]/route";
import { AuthGuardError } from "@/lib/auth-guard-error";

let mockSession: { uid: string; role: string } | null = {
  uid: "u-admin",
  role: "admin",
};

const mockGetUsers = jest.fn();
const mockGetUser = jest.fn();
const mockCreateUser = jest.fn();
const mockPatchProfil = jest.fn();
const mockDeleteProfil = jest.fn();

jest.mock("@/lib/auth-guard-server", () => ({
  AuthGuardError: jest.requireActual("@/lib/auth-guard-error").AuthGuardError,
  requireSession: async () => {
    if (!mockSession) throw new AuthGuardError("Unauthorized", 401);
    return mockSession;
  },
  requireAdmin: async () => {
    if (!mockSession) throw new AuthGuardError("Unauthorized", 401);
    if (mockSession.role !== "admin") throw new AuthGuardError("Forbidden", 403);
    return mockSession;
  },
  requireAdminOrSelf: async (targetId: string) => {
    if (!mockSession) throw new AuthGuardError("Unauthorized", 401);
    if (mockSession.role === "admin" || mockSession.uid === targetId) {
      return mockSession;
    }
    throw new AuthGuardError("Forbidden", 403);
  },
  requireNotDemo: async (s: { uid: string; role: string }) => {
    if (s.role === "demo") throw new AuthGuardError("Demo ditolak", 403);
    return s;
  },
}));

jest.mock("@/lib/services/users-service", () => ({
  getUsers: () => mockGetUsers(),
  getUser: (id: string) => mockGetUser(id),
  createUser: (data: unknown) => mockCreateUser(data),
  patchProfil: (id: string, body: unknown) => mockPatchProfil(id, body),
  deleteProfil: (id: string, nama?: string) => mockDeleteProfil(id, nama),
}));

jest.mock("@/lib/audit", () => ({
  logAudit: jest.fn().mockResolvedValue(undefined),
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockSession = { uid: "u-admin", role: "admin" };
});

describe("API /api/pengguna & /api/pengguna/[id]", () => {
  it("mengembalikan semua pengguna untuk admin dan hanya akun sendiri untuk peran selain admin", async () => {
    mockGetUsers.mockResolvedValue([
      { id: "u-admin", nama_pengguna: "admin", role: "admin" },
      { id: "u-op", nama_pengguna: "budi", role: "operator" },
    ]);
    const resAdmin = await GET();
    expect(resAdmin.status).toBe(200);
    expect((await resAdmin.json()).users).toHaveLength(2);

    mockSession = { uid: "u-mgr", role: "manager" };
    mockGetUser.mockResolvedValue({
      id: "u-mgr",
      nama_pengguna: "rani",
      role: "manager",
    });
    const resMgr = await GET();
    expect(resMgr.status).toBe(200);
    expect(await resMgr.json()).toEqual({
      users: [{ id: "u-mgr", nama_pengguna: "rani", role: "manager" }],
    });
    expect(mockGetUser).toHaveBeenCalledWith("u-mgr");
  });

  it("melarang selain admin menambah atau menghapus pengguna", async () => {
    mockSession = { uid: "u-mgr", role: "manager" };
    const rPost = await POST(
      new NextRequest("https://app.gemiprint.com/api/pengguna", {
        method: "POST",
        body: JSON.stringify({
          nama_pengguna: "baru",
          password: "secret",
          role: "user",
        }),
      }),
    );
    expect(rPost.status).toBe(403);

    const rDel = await DELETE(
      new NextRequest("https://app.gemiprint.com/api/pengguna/u-op", {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: "u-op" }) },
    );
    expect(rDel.status).toBe(403);
  });

  it("mengizinkan selain admin mengubah nama/sandi sendiri sambil membuang upaya perubahan role/status", async () => {
    mockSession = { uid: "u-op", role: "operator" };

    // Mencoba mengubah akun orang lain -> ditolak 403
    const rLain = await PUT(
      new NextRequest("https://app.gemiprint.com/api/pengguna/u-admin", {
        method: "PUT",
        body: JSON.stringify({ nama_lengkap: "Hacked" }),
      }),
      { params: Promise.resolve({ id: "u-admin" }) },
    );
    expect(rLain.status).toBe(403);

    // Mengubah akun sendiri dengan percobaan eskalasi role -> role & aktif_status dibuang
    mockPatchProfil.mockResolvedValue({
      id: "u-op",
      nama_pengguna: "budi",
      nama_lengkap: "Budi Baru",
      role: "operator",
      aktif_status: 1,
    });
    const rSendiri = await PUT(
      new NextRequest("https://app.gemiprint.com/api/pengguna/u-op", {
        method: "PUT",
        body: JSON.stringify({
          nama_lengkap: "Budi Baru",
          email: "budi@gemiprint.com",
          password: "sandibaru",
          role: "admin",
          aktif_status: 0,
        }),
      }),
      { params: Promise.resolve({ id: "u-op" }) },
    );
    expect(rSendiri.status).toBe(200);
    expect(mockPatchProfil).toHaveBeenCalledWith("u-op", {
      nama_lengkap: "Budi Baru",
      email: "budi@gemiprint.com",
      password: "sandibaru",
    });
  });
});
