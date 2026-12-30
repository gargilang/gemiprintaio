import "server-only";

import { getSession, type SessionPayload } from "./session";
import { AuthGuardError } from "./auth-guard-error";

export { AuthGuardError };

const PESAN_BELUM_MASUK =
  "Sesi berakhir atau belum masuk. Silakan masuk kembali.";
const PESAN_TIDAK_BERIZIN =
  "Kamu tidak memiliki izin untuk melakukan tindakan ini.";

export async function requireSession(): Promise<SessionPayload> {
  const s = await getSession();
  if (!s?.uid) {
    throw new AuthGuardError(PESAN_BELUM_MASUK, 401);
  }
  return s;
}

export async function requireAdmin(): Promise<SessionPayload> {
  const s = await requireSession();
  if (s.role !== "admin") {
    throw new AuthGuardError(PESAN_TIDAK_BERIZIN, 403);
  }
  return s;
}

export async function requireAdminOrSelf(
  targetUserId: string,
): Promise<SessionPayload> {
  const s = await requireSession();
  if (s.uid === targetUserId || s.role === "admin") return s;
  throw new AuthGuardError(PESAN_TIDAK_BERIZIN, 403);
}

export async function requireAdminOrManager(): Promise<SessionPayload> {
  const s = await requireSession();
  if (s.role !== "admin" && s.role !== "manager") {
    throw new AuthGuardError(PESAN_TIDAK_BERIZIN, 403);
  }
  return s;
}

/**
 * Guard khusus pembacaan (read-only) untuk halaman/data level admin/manager
 * yang juga boleh ditinjau oleh akun `demo` memakai dataset fiktif `demo.*`.
 * Jangan pernah dipakai untuk endpoint atau aksi mutasi.
 */
export async function requireAdminManagerOrDemo(): Promise<SessionPayload> {
  const s = await requireSession();
  if (s.role !== "admin" && s.role !== "manager" && s.role !== "demo") {
    throw new AuthGuardError(PESAN_TIDAK_BERIZIN, 403);
  }
  return s;
}

/**
 * Blokir pengguna dengan role "demo" dari melakukan mutasi.
 * Panggil ini di route POST/PUT/PATCH/DELETE setelah requireSession().
 */
export async function requireNotDemo(
  s?: SessionPayload,
): Promise<SessionPayload> {
  const session = s ?? (await requireSession());
  if (session.role === "demo") {
    throw new AuthGuardError(
      "Akun demo tidak dapat melakukan perubahan data",
      403,
    );
  }
  return session;
}

export async function requireProductionInventoryRole(): Promise<SessionPayload> {
  const s = await requireSession();
  if (
    s.role !== "admin" &&
    s.role !== "manager" &&
    s.role !== "staff" &&
    s.role !== "operator"
  ) {
    throw new AuthGuardError(PESAN_TIDAK_BERIZIN, 403);
  }
  return s;
}

export async function requireOperationalRole(): Promise<SessionPayload> {
  const s = await requireSession();
  if (
    s.role !== "admin" &&
    s.role !== "manager" &&
    s.role !== "staff" &&
    s.role !== "kasir" &&
    s.role !== "operator"
  ) {
    throw new AuthGuardError(PESAN_TIDAK_BERIZIN, 403);
  }
  return s;
}

/**
 * Guard khusus pembacaan (read-only) operasional yang juga mengizinkan akun `demo`
 * membaca dataset fiktif `demo.*`. Jangan dipakai untuk endpoint mutasi.
 */
export async function requireOperationalOrDemo(): Promise<SessionPayload> {
  const s = await requireSession();
  if (
    s.role !== "admin" &&
    s.role !== "manager" &&
    s.role !== "staff" &&
    s.role !== "kasir" &&
    s.role !== "operator" &&
    s.role !== "demo"
  ) {
    throw new AuthGuardError(PESAN_TIDAK_BERIZIN, 403);
  }
  return s;
}

/**
 * Role yang boleh mengelola Data Barang dan mutasi stok di halaman /barang
 * (admin, manager, staff, dan kasir). Role demo, operator, dan user tetap ditolak.
 */
export async function requireBarangManagementRole(): Promise<SessionPayload> {
  const s = await requireSession();
  if (
    s.role !== "admin" &&
    s.role !== "manager" &&
    s.role !== "staff" &&
    s.role !== "kasir"
  ) {
    throw new AuthGuardError(PESAN_TIDAK_BERIZIN, 403);
  }
  return s;
}

export async function requireAdminManagerOrSelf(
  targetUserId: string,
): Promise<SessionPayload> {
  const s = await requireSession();
  if (s.uid === targetUserId) return s;
  if (s.role === "admin" || s.role === "manager") return s;
  throw new AuthGuardError(PESAN_TIDAK_BERIZIN, 403);
}
