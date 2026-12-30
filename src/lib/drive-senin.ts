import "server-only";
import { db } from "@/lib/db-unified";
import { randomUUID } from "node:crypto";
import { bacaKoneksi } from "@/lib/koneksi-senin";

const berkasDrive = "https://www.googleapis.com/drive/v3/files";
const folderDrive = "application/vnd.google-apps.folder";
const penanda = "senin";
const izin = "https://www.googleapis.com/auth/drive.file";

export async function adminAktif(sesi: { uid: string; role: string }) {
  if (sesi.role !== "admin") return false;
  const { data, error } = await db.queryOne<{
    aktif_status: number | boolean;
    role: string;
  }>("profil", { where: { id: sesi.uid }, select: "aktif_status,role" });
  return !error && data?.role === "admin" && !!data.aktif_status;
}

export function siapDrive() {
  return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function alamatIzin(kembali: string, state: string, tantangan: string) {
  if (!siapDrive()) throw new Error("Konfigurasi Google Drive belum lengkap.");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: kembali,
    response_type: "code",
    scope: izin,
    access_type: "offline",
    prompt: "consent select_account",
    state,
    code_challenge: tantangan,
    code_challenge_method: "S256",
  }).toString();
  return url;
}

async function tukarToken(parameter: Record<string, string>) {
  if (!siapDrive()) throw new Error("Konfigurasi Google Drive belum lengkap.");
  const respons = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      ...parameter,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!respons.ok)
    throw new Error(
      "Gagal mengakses Google Drive. Minta admin memeriksa koneksi.",
    );
  const hasil: {
    refresh_token?: string;
    access_token?: string;
    scope?: string;
  } = await respons.json();
  if (
    !hasil.access_token ||
    (hasil.scope && !hasil.scope.split(" ").includes(izin))
  )
    throw new Error("Izin Google Drive tidak tersedia.");
  return hasil;
}

export async function tukarKode(
  code: string,
  kembali: string,
  pemeriksa: string,
) {
  const token = await tukarToken({
    grant_type: "authorization_code",
    code,
    redirect_uri: kembali,
    code_verifier: pemeriksa,
  });
  if (!token.refresh_token)
    throw new Error("Izin akses berkelanjutan belum diberikan.");
  return token.refresh_token;
}

async function otorisasi(tersimpan?: string) {
  const token = tersimpan ?? (await bacaKoneksi());
  if (!token)
    throw new Error(
      "Google Drive belum terhubung. Minta admin menghubungkannya di Senin.com.",
    );
  const akses = await tukarToken({
    grant_type: "refresh_token",
    refresh_token: token,
  });
  return { Authorization: "Bearer " + akses.access_token };
}

async function kirim(url: string, opsi: RequestInit) {
  const respons = await fetch(url, {
    ...opsi,
    cache: "no-store",
    signal: AbortSignal.timeout(30000),
  });
  if (!respons.ok)
    throw new Error(
      "Berkas Google Drive tidak dapat diakses. Periksa koneksi dan kapasitas penyimpanan.",
    );
  return respons;
}

type BerkasDrive = { id: string; shared: boolean };

// Gunakan penanda privat aplikasi agar nama folder yang sama tidak tertukar.
async function folderPrivat(headers: { Authorization: string }) {
  const parameter = new URLSearchParams({
    q: `trashed = false and mimeType = '${folderDrive}' and 'me' in owners and appProperties has { key='gemiprint' and value='${penanda}' }`,
    fields: "files(id,shared)",
    spaces: "drive",
    pageSize: "1",
  });
  const daftar = await kirim(berkasDrive + "?" + parameter, { headers });
  const { files }: { files: BerkasDrive[] } = await daftar.json();
  let folder = files[0];
  if (!folder) {
    const buat = await kirim(berkasDrive + "?fields=id,shared", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Gemiprint AIO - Senin.com",
        mimeType: folderDrive,
        appProperties: { gemiprint: penanda },
      }),
    });
    folder = await buat.json();
  }
  if (!folder.id || folder.shared !== false)
    throw new Error(
      "Pastikan folder Senin.com di Google Drive bersifat pribadi.",
    );
  return folder.id;
}

export async function unggahDrive(berkas: File): Promise<string> {
  const headers = await otorisasi();
  const folder = await folderPrivat(headers);
  const batas = randomUUID();
  const jenis = /^[\w.+-]+\/[\w.+-]+$/.test(berkas.type)
    ? berkas.type
    : "application/octet-stream";
  const isi = new Blob([
    `--${batas}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n`,
    JSON.stringify({ name: berkas.name, parents: [folder] }),
    `\r\n--${batas}\r\nContent-Type: ${jenis}\r\n\r\n`,
    berkas,
    `\r\n--${batas}--\r\n`,
  ]);
  const respons = await kirim(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,shared",
    {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "multipart/related; boundary=" + batas,
      },
      body: isi,
    },
  );
  const hasil: BerkasDrive = await respons.json();
  if (!hasil.id || hasil.shared !== false)
    throw new Error("Gagal memastikan privasi lampiran.");
  return hasil.id;
}

export async function unduhDrive(id: string): Promise<Response> {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("ID berkas tidak valid.");
  return kirim(berkasDrive + "/" + id + "?alt=media", {
    headers: await otorisasi(),
  });
}

export async function periksaDrive() {
  const token = await bacaKoneksi();
  if (!token) return null;
  const respons = await kirim(
    "https://www.googleapis.com/drive/v3/about?fields=user(emailAddress),storageQuota(usage,limit)",
    { headers: await otorisasi(token) },
  );
  const { user, storageQuota } = await respons.json();
  return {
    akun: String(user?.emailAddress ?? "Akun Google"),
    terpakai: Number(storageQuota?.usage ?? 0),
    batas: Number(storageQuota?.limit ?? 0),
  };
}
