import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";
import { AuthGuardError } from "./auth-guard-error";

export type DatasetMode = "public" | "demo";

export const DEMO_READONLY_MESSAGE =
  "Akun demo hanya dapat membaca data simulasi dan tidak dapat melakukan perubahan data";

export const DEMO_UNSUPPORTED_MESSAGE =
  "Jalur akses ini belum didukung pada mode demo";

const datasetStorage = new AsyncLocalStorage<DatasetMode>();

/**
 * Jalankan callback dalam konteks dataset tertentu yang terisolasi per eksekusi async.
 * Aman untuk permintaan bersamaan (tidak memodifikasi state global bersama).
 */
export function runWithDataset<T>(dataset: DatasetMode, fn: () => T): T {
  return datasetStorage.run(dataset, fn);
}

/**
 * Baca konteks dataset eksplisit jika pemanggil berada di dalam `runWithDataset(...)`.
 */
export function getExplicitDatasetContext(): DatasetMode | undefined {
  return datasetStorage.getStore();
}

/**
 * Pemeriksaan sinkron khusus untuk konteks `runWithDataset` yang eksplisit.
 */
export function isDemoDatasetSync(): boolean {
  return datasetStorage.getStore() === "demo";
}

function isOutsideRequestScopeError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return (
    msg.includes("outside a request scope") ||
    msg.includes("was called outside") ||
    msg.includes("DYNAMIC_SERVER_USAGE")
  );
}

/**
 * Tentukan dataset aktif untuk permintaan saat ini secara terpusat di server.
 *
 * Sumber kebenaran:
 * 1. Konteks eksplisit `runWithDataset(...)` (autentikasi, pengujian, skrip server).
 * 2. Sesi JWT terverifikasi melalui `getSession()` (cookie httpOnly / Bearer).
 *
 * Tidak pernah mempercayai header peran (seperti `x-session-role`), parameter URL,
 * atau isi body dari klien sebagai dasar pemilihan dataset.
 */
export async function resolveRequestDataset(): Promise<DatasetMode> {
  const explicit = datasetStorage.getStore();
  if (explicit) return explicit;

  try {
    // Impor dinamis menghindari siklus impor antara dataset-context <-> session/db.
    const { getSession } = await import("./session");
    const session = await getSession();
    if (session?.role === "demo") {
      return "demo";
    }
    return "public";
  } catch (err) {
    if (isOutsideRequestScopeError(err)) {
      return "public";
    }
    console.warn(
      "[dataset-context] Gagal memverifikasi sesi saat menentukan dataset:",
      err instanceof Error ? err.message : err,
    );
    // Gagal aman: jangan lempar ke fallback yang tidak terkendali.
    // Endpoint mutasi dan sensitif tetap dilindungi oleh auth guard.
    return "public";
  }
}

/**
 * Pastikan permintaan saat ini bukan mode demo sebelum menjalankan mutasi.
 */
export async function assertNotDemoDataset(): Promise<DatasetMode> {
  const dataset = await resolveRequestDataset();
  if (dataset === "demo") {
    throw new AuthGuardError(DEMO_READONLY_MESSAGE, 403);
  }
  return dataset;
}
