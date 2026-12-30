import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

import {
  assertNotDemoDataset,
  DEMO_READONLY_MESSAGE,
  DEMO_UNSUPPORTED_MESSAGE,
  resolveRequestDataset,
  runWithDataset,
} from "../dataset-context";
import { createReadOnlyDemoClient } from "../supabase-demo-guard";
import { AuthGuardError } from "../auth-guard-error";

// Mock session agar pengujian pemilihan dataset tidak butuh runtime Next.js cookies().
const mockGetSession = jest.fn();
jest.mock("../session", () => ({
  getSession: () => mockGetSession(),
}));

const mockQueryOne = jest.fn();
const mockSupabaseAdminInsert = jest.fn().mockResolvedValue({ error: null });
jest.mock("../supabase-admin", () => ({
  getSupabaseAdmin: () => ({
    from: () => ({
      insert: mockSupabaseAdminInsert,
    }),
  }),
}));

describe("Pemilihan dataset server & isolasi permintaan bersamaan", () => {
  beforeEach(() => {
    mockGetSession.mockReset();
    mockSupabaseAdminInsert.mockClear();
  });

  it("memilih skema demo hanya untuk peran demo dari sesi terverifikasi", async () => {
    mockGetSession.mockResolvedValue({ uid: "u-demo", role: "demo" });
    await expect(resolveRequestDataset()).resolves.toBe("demo");

    for (const role of ["admin", "manager", "staff", "kasir", "operator", "user"]) {
      mockGetSession.mockResolvedValue({ uid: `u-${role}`, role });
      await expect(resolveRequestDataset()).resolves.toBe("public");
    }
  });

  it("mengisolasi permintaan demo dan public yang berjalan bersamaan", async () => {
    const results = await Promise.all(
      Array.from({ length: 12 }, (_, i) => {
        const expected = i % 2 === 0 ? "demo" : "public";
        return runWithDataset(expected, async () => {
          await new Promise((r) => setTimeout(r, (12 - i) * 2));
          const resolved = await resolveRequestDataset();
          await new Promise((r) => setTimeout(r, 3));
          const resolvedAgain = await resolveRequestDataset();
          return { expected, resolved, resolvedAgain };
        });
      }),
    );

    for (const r of results) {
      expect(r.resolved).toBe(r.expected);
      expect(r.resolvedAgain).toBe(r.expected);
    }
  });

  it("menolak mutasi melalui assertNotDemoDataset saat mode demo", async () => {
    await expect(
      runWithDataset("demo", () => assertNotDemoDataset()),
    ).rejects.toMatchObject({
      name: "AuthGuardError",
      status: 403,
      message: DEMO_READONLY_MESSAGE,
    });

    await expect(
      runWithDataset("public", () => assertNotDemoDataset()),
    ).resolves.toBe("public");
  });
});

describe("Penjaga klien Supabase mode demo (hanya baca)", () => {
  function makeFakeClient() {
    const calls: string[] = [];
    const client = {
      from: (table: string) => {
        calls.push(`from:${table}`);
        return {
          select: (cols = "*") => {
            calls.push(`select:${table}:${cols}`);
            return Promise.resolve({ data: [{ id: "demo-1" }], error: null });
          },
          insert: () => {
            calls.push(`insert:${table}`);
            return Promise.resolve({ data: null, error: null });
          },
          update: () => {
            calls.push(`update:${table}`);
            return Promise.resolve({ data: null, error: null });
          },
          upsert: () => {
            calls.push(`upsert:${table}`);
            return Promise.resolve({ data: null, error: null });
          },
          delete: () => {
            calls.push(`delete:${table}`);
            return Promise.resolve({ data: null, error: null });
          },
        };
      },
      schema: (name: string) => {
        calls.push(`schema:${name}`);
        return client;
      },
      rpc: (fn: string) => {
        calls.push(`rpc:${fn}`);
        return Promise.resolve({ data: null, error: null });
      },
      storage: { from: () => ({}) },
    };
    return { client, calls };
  }

  it("mengizinkan select pada skema demo dan memblokir semua mutasi, rpc, storage, serta skema lain", async () => {
    const { client, calls } = makeFakeClient();
    const guarded = createReadOnlyDemoClient(client as any);

    const readRes = await guarded.from("barang").select("id,nama");
    expect(readRes.data).toEqual([{ id: "demo-1" }]);
    expect(guarded.schema("demo")).toBe(guarded);

    expect(() => guarded.from("barang").insert({ id: "x" })).toThrow(AuthGuardError);
    expect(() => guarded.from("barang").update({ nama: "x" })).toThrow(AuthGuardError);
    expect(() => guarded.from("barang").upsert({ id: "x" })).toThrow(AuthGuardError);
    expect(() => guarded.from("barang").delete()).toThrow(AuthGuardError);
    expect(() => guarded.rpc("create_sale_with_inventory", {})).toThrow(AuthGuardError);
    expect(() => guarded.schema("public")).toThrow(
      new AuthGuardError(DEMO_UNSUPPORTED_MESSAGE, 403),
    );
    expect(() => guarded.storage).toThrow(AuthGuardError);

    expect(calls.filter((c) => !c.startsWith("from:"))).toEqual([
      "select:barang:id,nama",
    ]);
  });
});

describe("Penutupan jalur alternatif & kebocoran privasi mode demo", () => {
  it("db.insert/update/delete/queryRaw/executeRaw menolak mode demo tanpa menyentuh SQLite", async () => {
    const { db } = await import("../db-unified");
    await runWithDataset("demo", async () => {
      const ins = await db.insert("barang", { nama: "Tes" });
      expect(ins.data).toBeNull();
      expect(ins.error).toBeInstanceOf(AuthGuardError);
      expect((ins.error as AuthGuardError).status).toBe(403);

      const upd = await db.update("barang", "demo-1", { nama: "Ubah" });
      expect(upd.data).toBeNull();
      expect((upd.error as AuthGuardError).status).toBe(403);

      const del = await db.delete("barang", "demo-1");
      expect(del.data).toBeNull();
      expect((del.error as AuthGuardError).status).toBe(403);

      await expect(db.queryRaw("SELECT 1")).rejects.toMatchObject({ status: 403 });
      await expect(db.executeRaw("DELETE FROM barang")).rejects.toMatchObject({
        status: 403,
      });
    });
  });

  it("getShopSettings pada mode demo tidak pernah membocorkan rekening asli saat fallback", async () => {
    const { db } = await import("../db-unified");
    const spy = jest.spyOn(db, "queryOne").mockImplementation(async () => {
      mockQueryOne();
      return { data: null, error: null };
    });

    const { getShopSettings } = await import("../services/shop-settings-service");
    const demoSettings = await runWithDataset("demo", () => getShopSettings());
    expect(demoSettings.bank_nomor).not.toBe("6881276507");
    expect(demoSettings.nama_toko).toContain("Simulasi");
    expect(demoSettings.bank_atas_nama).not.toContain("Grafika Estetika Media Internusa");
    spy.mockRestore();
  });

  it("logAudit tidak menulis aktivitas demo ke public.audit_log", async () => {
    const { logAudit } = await import("../audit");
    await runWithDataset("demo", () =>
      logAudit({ userId: "demo-1", action: "test_action" }),
    );
    expect(mockSupabaseAdminInsert).not.toHaveBeenCalled();

    await runWithDataset("public", () =>
      logAudit({ userId: "admin-1", action: "test_action" }),
    );
    expect(mockSupabaseAdminInsert).toHaveBeenCalledTimes(1);
  });

  it("getSyncStatus pada mode demo tidak memeriksa koneksi atau antrean produksi", async () => {
    const { getSyncStatus } = await import("../services/sync-operations-service");
    const status = await runWithDataset("demo", () => getSyncStatus());
    expect(status.cloudBackup).toBe("disconnected");
    expect(status.pendingChanges).toBe(0);
    expect(status.lastSyncAt).toBeNull();
  });

  it("GET /api/passwords/[id] menolak akun demo dengan status 403", async () => {
    mockGetSession.mockResolvedValue({ uid: "u-demo", role: "demo" });
    const route = await import("../../app/api/passwords/[id]/route");
    const res = await route.GET(
      new Request("http://localhost/api/passwords/demo-cred-1") as any,
      { params: Promise.resolve({ id: "demo-cred-1" }) },
    );
    expect(res.status).toBe(403);
  });

  it("GET /api/passwords tidak pernah mengizinkan dekripsi password untuk akun demo", async () => {
    mockGetSession.mockResolvedValue({ uid: "u-demo", role: "demo" });
    const creds = await import("../services/credentials-service");
    const spy = jest.spyOn(creds, "listCredentials").mockResolvedValue([
      {
        id: "demo-cred-1",
        pemilik_id: "demo-usr-admin",
        nama_layanan: "Portal Contoh",
        nama_pengguna_akun: "contoh@ciptagrafika.example",
        catatan: "Simulasi",
        privat_status: false,
        dapat_melihat_password: true,
      },
    ]);
    const route = await import("../../app/api/passwords/route");
    const res = await route.GET();
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.kredensial[0].dapat_melihat_password).toBe(false);
    spy.mockRestore();
  });
});

describe("Konsistensi & keamanan dataset demo fiktif", () => {
  function loadSeedModule() {
    const filePath = path.resolve(
      __dirname,
      "../../../scripts/seed-demo-dataset.mjs",
    );
    const source = fs
      .readFileSync(filePath, "utf8")
      .replace(/^#!.*\n/, "")
      .replace(/import\s+fs\s+from\s+"node:fs";/, 'const fs = require("node:fs");')
      .replace(/import\s+path\s+from\s+"node:path";/, 'const path = require("node:path");')
      .replace(/import\s+\{\s*fileURLToPath\s*\}\s+from\s+"node:url";/, 'const { fileURLToPath } = require("node:url");')
      .replace(/import\.meta\.url/g, '"file://" + __filename')
      .replace(/export\s+const\s+/g, "const ")
      .replace(/export\s+function\s+/g, "function ");
    const mod: { exports: Record<string, any> } = { exports: {} };
    const fn = vm.runInNewContext(
      `(function(require, module, exports, __filename){${source}\nmodule.exports = { buildDemoDataset, buildDemoSeedSql, DEMO_SCHEMA };})`,
      { console, process, URL },
    );
    fn(require, mod, mod.exports, filePath);
    return mod.exports;
  }

  it("konsisten antara stok barang, buku besar inventory, piutang/hutang, dan buku kas", () => {
    const { buildDemoDataset, buildDemoSeedSql } = loadSeedModule();
    const ds1 = buildDemoDataset();
    const ds2 = buildDemoDataset();
    expect(ds1).toEqual(ds2); // deterministik

    // Stok tiap barang terlacak sama persis dengan jumlah qty_delta di inventory_movements.
    for (const b of ds1.barang) {
      if (!b.lacak_inventori_status) continue;
      const sumDelta = ds1.inventory_movements
        .filter((m: any) => m.barang_id === b.id)
        .reduce((acc: number, m: any) => acc + Number(m.qty_delta), 0);
      expect(Number(b.jumlah_stok)).toBeCloseTo(sumDelta, 4);
    }

    // Saldo berjalan buku kas sesuai akumulasi debit - kredit.
    let expectedSaldo = 0;
    for (const k of ds1.keuangan) {
      if (k.status_transaksi !== "VOIDED") {
        expectedSaldo += Number(k.debit) - Number(k.kredit);
      }
      expect(Number(k.saldo)).toBe(expectedSaldo);
    }

    // Piutang & hutang konsisten dengan pelunasan.
    for (const p of ds1.piutang_penjualan) {
      const paid = ds1.pelunasan_piutang
        .filter((x: any) => x.id_piutang === p.id)
        .reduce((s: number, x: any) => s + Number(x.jumlah_bayar), 0);
      expect(Number(p.jumlah_terbayar)).toBe(paid);
      expect(Number(p.sisa_piutang)).toBe(Number(p.jumlah_piutang) - paid);
    }
    for (const h of ds1.hutang_pembelian) {
      const paid = ds1.pelunasan_hutang
        .filter((x: any) => x.id_hutang === h.id)
        .reduce((s: number, x: any) => s + Number(x.jumlah_bayar), 0);
      expect(Number(h.jumlah_terbayar)).toBe(paid);
      expect(Number(h.sisa_hutang)).toBe(Number(h.jumlah_hutang) - paid);
    }

    // Profil demo tidak pernah berisi hash password valid untuk login.
    for (const u of ds1.profil) {
      expect(u.password_hash).toBe("!DEMO_DISPLAY_ONLY!");
    }

    // Dataset Senin.com demo memiliki 10-15 postingan variatif, hanya teks tanpa lampiran.
    expect(ds1.senin_ruang.length).toBeGreaterThanOrEqual(3);
    const kirimanBuat = ds1.senin_aktivitas.filter((a: any) => a.aksi === "buat");
    expect(kirimanBuat.length).toBeGreaterThanOrEqual(10);
    expect(kirimanBuat.length).toBeLessThanOrEqual(15);
    for (const akt of ds1.senin_aktivitas) {
      const muatan = JSON.parse(akt.muatan_json);
      if (Array.isArray(muatan.lampiran)) {
        expect(muatan.lampiran).toHaveLength(0);
      }
    }

    // SQL hanya menargetkan skema `demo` dan bebas dari data perusahaan asli.
    const sql = buildDemoSeedSql(ds1, "demo");
    expect(sql).not.toContain("6881276507");
    expect(sql).not.toContain("Grafika Estetika Media Internusa");
    expect(sql).not.toMatch(/INSERT\s+INTO\s+"?public"?\./i);
    expect(sql).not.toMatch(/DELETE\s+FROM\s+"?public"?\./i);

    // Pengaman menolak target selain `demo`.
    expect(() => buildDemoSeedSql(ds1, "public")).toThrow(/demo/i);
  });
});
