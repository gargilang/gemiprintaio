import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

jest.mock("jose", () => ({
  jwtVerify: async (token: string) => {
    if (token !== "sesi-uji") throw new Error("Sesi tidak sah");
    return { payload: { uid: "pengguna-uji", role: "ADMIN" } };
  },
}));

function permintaan(jalur: string, headers: Record<string, string> = {}) {
  return new NextRequest("https://app.gemiprint.com" + jalur, {
    headers: { host: "app.gemiprint.com", "user-agent": "iPhone", ...headers },
  });
}

describe("Akses web dari ponsel", () => {
  beforeAll(() => {
    jest.replaceProperty(process, "env", { ...process.env, SESSION_SECRET: "x".repeat(32) });
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  it("membuka halaman masuk tanpa pengalihan", async () => {
    const hasil = await proxy(permintaan("/auth/login"));
    expect(hasil.headers.get("x-middleware-next")).toBe("1");
  });

  it("mengarahkan pengunjung tanpa sesi ke halaman masuk web", async () => {
    const hasil = await proxy(permintaan("/beranda"));
    expect(hasil.headers.get("location")).toBe("https://app.gemiprint.com/auth/login");
  });

  it("meneruskan sesi web yang sah ke halaman tujuan", async () => {
    const hasil = await proxy(permintaan("/beranda", { cookie: "gp_session=sesi-uji" }));
    expect(hasil.headers.get("x-middleware-request-x-session-uid")).toBe("pengguna-uji");
  });

  it("tetap mengizinkan CORS Flutter dan meminta autentikasi API", async () => {
    const origin = "https://m.gemiprint.com";
    const hasil = await proxy(permintaan("/api/pelanggan", { origin }));
    expect(hasil.status).toBe(401);
    expect(hasil.headers.get("access-control-allow-origin")).toBe(origin);
  });
});
