import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const atribut = ["service", "gemiprint-senin"];
const alamat = "https://app.gemiprint.com/api/";
class Pesan extends Error {}

export async function jalankan(
  args,
  {
    alat = spawnSync,
    permintaan = fetch,
    token = process.env.GEMIPRINT_TOKEN,
    baca = () => readFileSync(0, "utf8"),
  } = {},
) {
  const perintah = args[0] ?? "kirim";
  if (
    args.length > 1 ||
    !["masuk", "keluar", "ruang", "kirim"].includes(perintah)
  )
    throw new Pesan(
      "Perintah yang tersedia adalah masuk, keluar, ruang, dan kirim.",
    );

  function lokal(nama, arg, input) {
    const hasil = alat(nama, arg, { input, encoding: "utf8", stdio: "pipe" });
    if (hasil.status !== 0)
      throw new Pesan(
        nama === "zenity"
          ? "Masuk dibatalkan atau Zenity tidak tersedia."
          : "Periksa penyimpanan rahasia Linux dan jalankan perintah masuk.",
      );
    return hasil.stdout?.replace(/\r?\n$/, "") ?? "";
  }

  async function api(jalur, data, sesi) {
    const respons = await permintaan(alamat + jalur, {
      redirect: "error",
      signal: AbortSignal.timeout(30000),
      method: data ? "POST" : "GET",
      headers: {
        ...(sesi ? { Authorization: "Bearer " + sesi } : {}),
        ...(data ? { "Content-Type": "application/json" } : {}),
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!respons.ok)
      throw new Pesan(
        respons.status === 401
          ? "Akses ditolak. Periksa akun atau masuk kembali."
          : "Permintaan ditolak (HTTP " + respons.status + ").",
      );
    return respons.json();
  }

  if (perintah === "masuk") {
    const [username, password] = lokal("zenity", [
      "--forms",
      "--title=gemiprint • Senin.com",
      "--add-entry=Nama pengguna",
      "--add-password=Kata sandi",
      "--separator=\x1f",
    ]).split("\x1f");
    if (!username?.trim() || !password)
      throw new Pesan("Lengkapi nama pengguna dan kata sandi.");
    const hasil = await api("auth/login", {
      username: username.trim(),
      password,
    });
    if (!hasil.success || typeof hasil.token !== "string" || !hasil.token)
      throw new Pesan("Gagal masuk.");
    lokal(
      "secret-tool",
      ["store", "--label=gemiprint Senin.com", ...atribut],
      hasil.token,
    );
    return { ok: true };
  }
  if (perintah === "keluar") {
    lokal("secret-tool", ["clear", ...atribut]);
    return { ok: true };
  }

  let data;
  if (perintah === "kirim") {
    try {
      data = JSON.parse(baca());
    } catch {
      throw new Pesan("Masukkan satu objek JSON yang valid.");
    }
    if (typeof data?.aksi !== "string" || !data.aksi.trim())
      throw new Pesan("Tentukan aksi.");
    if (
      data.aksi === "buat" &&
      (typeof data.ruang !== "string" || !data.ruang.trim())
    )
      throw new Pesan("Tentukan ID ruang tujuan.");
  }
  const sesi = token?.trim() || lokal("secret-tool", ["lookup", ...atribut]);
  if (!sesi) throw new Pesan("Masuk dahulu.");
  const hasil = await api("senin", data, sesi);
  if (perintah === "ruang")
    return hasil.ruang.map(({ id, nama }) => ({ id, nama }));
  if (hasil.ok !== true) throw new Pesan("Periksa hasilnya pada papan.");
  return { ok: true, ...(hasil.id ? { id: hasil.id } : {}) };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    console.log(JSON.stringify(await jalankan(process.argv.slice(2))));
  } catch (e) {
    console.error(
      e instanceof Pesan
        ? e.message
        : "Permintaan belum terkonfirmasi. Periksa papan sebelum mencoba lagi.",
    );
    process.exitCode = 1;
  }
}
