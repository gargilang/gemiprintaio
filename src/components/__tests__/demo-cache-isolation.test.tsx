import {
  clearSwrCache,
  getCacheScopeForUser,
  getPersistKeyForScope,
  setSwrCacheScope,
} from "@/lib/swr-provider";

describe("Isolasi cache klien antar dataset dan pergantian akun", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    clearSwrCache();
  });

  it("memisahkan kunci cache berdasarkan dataset dan ID pengguna", () => {
    const adminScope = getCacheScopeForUser({ id: "u-admin", role: "admin" });
    const demoScope = getCacheScopeForUser({ id: "u-demo", role: "demo" });
    const anonScope = getCacheScopeForUser(null);

    expect(adminScope).toBe("public:u-admin");
    expect(demoScope).toBe("demo:u-demo");
    expect(anonScope).toBe("anon");
    expect(getPersistKeyForScope(adminScope)).toBe("gp_swr_cache_v2:public:u-admin");
    expect(getPersistKeyForScope(demoScope)).toBe("gp_swr_cache_v2:demo:u-demo");
    expect(getPersistKeyForScope(anonScope)).toBeNull();
  });

  it("menghapus cache lama dan cache akun produksi saat beralih ke akun demo", () => {
    localStorage.setItem(
      "gp_swr_cache_v1",
      JSON.stringify([["pelanggan", { data: [{ nama: "Data Asli Lama" }] }]]),
    );
    localStorage.setItem(
      "gp_swr_cache_v2:public:u-admin",
      JSON.stringify([["pelanggan", { data: [{ nama: "Data Asli Admin" }] }]]),
    );

    const scope = setSwrCacheScope({ id: "u-demo", role: "demo" });
    expect(scope).toBe("demo:u-demo");
    expect(localStorage.getItem("gp_swr_cache_v1")).toBeNull();
    expect(localStorage.getItem("gp_swr_cache_v2:public:u-admin")).toBeNull();
  });

  it("clearSwrCache menghapus seluruh kunci cache SWR", () => {
    localStorage.setItem("gp_swr_cache_v1", "[]");
    localStorage.setItem("gp_swr_cache_v2:demo:u-demo", "[]");
    localStorage.setItem("gp_swr_cache_v2:public:u-admin", "[]");

    clearSwrCache();
    expect(localStorage.getItem("gp_swr_cache_v1")).toBeNull();
    expect(localStorage.getItem("gp_swr_cache_v2:demo:u-demo")).toBeNull();
    expect(localStorage.getItem("gp_swr_cache_v2:public:u-admin")).toBeNull();
  });
});
