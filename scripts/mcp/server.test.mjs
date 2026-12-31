import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

test("klien MCP menemukan alat terbatas dan menghitung draf tanpa sesi", async (t) => {
  const klien = new Client({ name: "uji-gemiprint", version: "1.0.0" });
  t.after(() => klien.close());
  await klien.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [fileURLToPath(new URL("./server.mjs", import.meta.url))],
    }),
  );
  const hasil = await klien.callTool({
    name: "draf_kasbon",
    arguments: { karyawan: "Dwie", jumlah: 500000 },
  });
  assert.equal(JSON.parse(hasil.content[0].text).perubahan_kas, -500000);
  const salah = await klien.callTool({
    name: "draf_kasbon",
    arguments: { karyawan: "Dwie", jumlah: -1 },
  });
  assert.equal(salah.isError, true);
  const { tools } = await klien.listTools();
  assert.deepEqual(tools.map((a) => a.name).sort(), [
    "buat_tugas_senin",
    "cari_data",
    "daftar_ruang_senin",
    "daftar_tugas_senin",
    "draf_kasbon",
    "draf_penerimaan_rol",
    "draf_penjualan_maklon",
  ]);
  assert.deepEqual(
    tools.filter((a) => !a.annotations?.readOnlyHint).map((a) => a.name),
    ["buat_tugas_senin"],
  );
});
