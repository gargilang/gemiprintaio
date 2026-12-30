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

async function kirim(url: string, opsi: RequestInit, batasMs = 30000) {
  const respons = await fetch(url, {
    ...opsi,
    cache: "no-store",
    signal: AbortSignal.timeout(batasMs),
  });
  if (!respons.ok)
    throw new Error(
      "Berkas Google Drive tidak dapat diakses. Periksa koneksi dan kapasitas penyimpanan.",
    );
  return respons;
}

type BerkasDrive = {
  id: string;
  shared: boolean;
  name?: string;
  mimeType?: string;
  size?: string;
  parents?: string[];
  trashed?: boolean;
  sha256Checksum?: string;
  appProperties?: Record<string, string>;
};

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

/** Membuat URL sesi unggah bertahap (Resumable Upload) langsung ke Google Drive hingga 100 MB. */
export async function buatSesiUnggahDrive({
  nama,
  jenis,
  ukuran,
  asal,
  uid,
}: {
  nama: string;
  jenis: string;
  ukuran: number;
  asal: string;
  uid: string;
}): Promise<{ urlUnggah: string }> {
  const headers = await otorisasi();
  const folder = await folderPrivat(headers);
  const mimeAman = /^[\w.+-]+\/[\w.+-]+$/.test(jenis)
    ? jenis
    : "application/octet-stream";

  const respons = await kirim(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,shared",
    {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": mimeAman,
        "X-Upload-Content-Length": String(ukuran),
        Origin: asal,
      },
      body: JSON.stringify({
        name: nama,
        parents: [folder],
        appProperties: { gemiprint: penanda, pengunggah: uid },
      }),
    },
  );

  const lokasi = respons.headers.get("location");
  if (
    !lokasi ||
    !lokasi.startsWith("https://www.googleapis.com/upload/drive/v3/files")
  ) {
    throw new Error("Gagal membuat sesi unggah Google Drive.");
  }
  return { urlUnggah: lokasi };
}

/**
 * Memverifikasi berkas yang baru selesai diunggah langsung ke Google Drive:
 * harus berada di folder privat Senin.com, tidak dibagikan, milik pengunggah, dan <= 100 MB.
 */
export async function verifikasiBerkasDrive(
  idDrive: string,
  uid: string,
  maksUkuran = 100 * 1024 * 1024,
): Promise<{
  id_drive: string;
  nama: string;
  jenis: string;
  ukuran: number;
  sidik?: string;
}> {
  if (!/^[A-Za-z0-9_-]+$/.test(idDrive)) {
    throw new Error("ID berkas tidak valid.");
  }
  const headers = await otorisasi();
  const folder = await folderPrivat(headers);
  const parameter = new URLSearchParams({
    fields:
      "id,name,mimeType,size,shared,parents,trashed,sha256Checksum,appProperties",
  });
  const respons = await kirim(`${berkasDrive}/${idDrive}?${parameter}`, {
    headers,
  });
  const berkas: BerkasDrive = await respons.json();
  const ukuran = Number(berkas.size ?? 0);

  if (
    berkas.id !== idDrive ||
    berkas.trashed === true ||
    berkas.shared !== false ||
    !berkas.parents?.includes(folder) ||
    berkas.appProperties?.gemiprint !== penanda ||
    berkas.appProperties?.pengunggah !== uid ||
    !Number.isFinite(ukuran) ||
    ukuran <= 0 ||
    ukuran > maksUkuran
  ) {
    throw new Error("Gagal memastikan keabsahan atau privasi lampiran.");
  }

  const sidik =
    typeof berkas.sha256Checksum === "string" &&
    /^[a-f0-9]{64}$/i.test(berkas.sha256Checksum)
      ? berkas.sha256Checksum.toLowerCase()
      : undefined;

  return {
    id_drive: berkas.id,
    nama: (berkas.name || "lampiran").trim().slice(0, 255),
    jenis: berkas.mimeType || "application/octet-stream",
    ukuran,
    ...(sidik ? { sidik } : {}),
  };
}

export async function unduhDrive(id: string): Promise<Response> {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("ID berkas tidak valid.");
  return kirim(
    berkasDrive + "/" + id + "?alt=media",
    {
      headers: await otorisasi(),
    },
    120000,
  );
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
