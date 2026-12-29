"use client";

export interface SessionUser {
  id: string;
  nama_pengguna: string;
  email?: string | null;
  nama_lengkap?: string | null;
  role: string;
  aktif_status: number;
}

const SESSION_USER_KEY = "gp_session_user";
const SESSION_USER_TIMESTAMP_KEY = "gp_session_user_ts";
const SESSION_CACHE_TTL_MS = 5 * 60 * 1000;

const ACCOUNT_LOCAL_STORAGE_KEYS = [
  "user",
  "gemiprint_notification_log",
  "offline_queue",
  "gp_offline_queue",
  "sync.last.success.at",
  "rollSizes",
];

let inflightFetch: Promise<SessionUser | null> | null = null;

function readCachedUser(): { user: SessionUser; ageMs: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_USER_KEY);
    const tsRaw = sessionStorage.getItem(SESSION_USER_TIMESTAMP_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw) as SessionUser;
    if (!user?.id) return null;
    const ts = tsRaw ? Number(tsRaw) : 0;
    return { user, ageMs: ts ? Date.now() - ts : Number.POSITIVE_INFINITY };
  } catch {
    return null;
  }
}

function clearAccountLocalStorage(): void {
  if (typeof window === "undefined") return;
  try {
    for (const key of ACCOUNT_LOCAL_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    /* abaikan */
  }
}

async function syncSwrScope(user: SessionUser | null): Promise<void> {
  try {
    const { setSwrCacheScope, clearSwrCache } = await import("./swr-provider");
    if (!user) {
      clearSwrCache();
    } else {
      setSwrCacheScope({ id: user.id, role: user.role });
    }
  } catch {
    /* abaikan */
  }
}

function writeCachedUser(user: SessionUser | null): void {
  if (typeof window === "undefined") return;
  const previous = readCachedUser()?.user ?? null;
  const switchedAccount =
    !!previous &&
    (!user || previous.id !== user.id || previous.role !== user.role);

  try {
    if (!user) {
      sessionStorage.removeItem(SESSION_USER_KEY);
      sessionStorage.removeItem(SESSION_USER_TIMESTAMP_KEY);
      clearAccountLocalStorage();
    } else {
      if (switchedAccount) {
        clearAccountLocalStorage();
      }
      sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
      sessionStorage.setItem(SESSION_USER_TIMESTAMP_KEY, String(Date.now()));
    }
  } catch {
    /* abaikan */
  }

  void syncSwrScope(user);
}

/**
 * Siapkan cache klien untuk akun yang baru masuk.
 * Membersihkan cache akun/dataset sebelumnya agar data produksi tidak pernah
 * sempat tampil pada sesi demo (maupun sebaliknya).
 */
export async function resetClientCacheForLogin(
  user: SessionUser,
): Promise<void> {
  if (typeof window === "undefined") return;
  clearAccountLocalStorage();
  try {
    sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
    sessionStorage.setItem(SESSION_USER_TIMESTAMP_KEY, String(Date.now()));
  } catch {
    /* abaikan */
  }
  try {
    const { clearSwrCache, setSwrCacheScope } = await import("./swr-provider");
    clearSwrCache();
    setSwrCacheScope({ id: user.id, role: user.role });
  } catch {
    /* abaikan */
  }
}

/**
 * Baca sinkron pengguna sesi dari cache (untuk paint awal tanpa spinner).
 */
export function getCachedSessionUser(): SessionUser | null {
  return readCachedUser()?.user ?? null;
}

async function fetchSessionUserFromNetwork(
  opts: { refresh?: boolean } = {},
): Promise<SessionUser | null> {
  const url = opts.refresh ? "/api/auth/me?refresh=1" : "/api/auth/me";
  try {
    const res = await fetch(url, {
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) {
      writeCachedUser(null);
      return null;
    }
    const data = await res.json();
    const user = (data?.user ?? null) as SessionUser | null;
    writeCachedUser(user);
    return user;
  } catch {
    return null;
  }
}

/**
 * Ambil pengguna sesi saat ini.
 */
export async function fetchSessionUser(
  opts: { refresh?: boolean } = {},
): Promise<SessionUser | null> {
  if (!opts.refresh) {
    const cached = readCachedUser();
    if (cached && cached.ageMs < SESSION_CACHE_TTL_MS) {
      return cached.user;
    }
  }

  if (inflightFetch) return inflightFetch;

  inflightFetch = fetchSessionUserFromNetwork(opts).finally(() => {
    inflightFetch = null;
  });

  return inflightFetch;
}

export async function logoutSession(): Promise<void> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  } catch {
    /* abaikan */
  }
  try {
    sessionStorage.removeItem(SESSION_USER_KEY);
    sessionStorage.removeItem(SESSION_USER_TIMESTAMP_KEY);
  } catch {
    /* abaikan */
  }
  clearAccountLocalStorage();
  try {
    const { clearSwrCache } = await import("./swr-provider");
    clearSwrCache();
  } catch {
    /* abaikan */
  }
}
