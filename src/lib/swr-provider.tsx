"use client";

import { ReactNode, useEffect, useMemo } from "react";
import { SWRConfig, useSWRConfig } from "swr";

const LEGACY_PERSIST_KEY = "gp_swr_cache_v1";
const PERSIST_PREFIX = "gp_swr_cache_v2:";
const SESSION_USER_KEY = "gp_session_user";
const SCOPE_EVENT = "gp:cache-scope-changed";
const PERSIST_DEBOUNCE_MS = 800;
const MAX_PERSIST_BYTES = 4 * 1024 * 1024; // ~4 MB batas aman localStorage

type CacheValue = { data?: unknown; error?: unknown };

export type CacheScopeUser = {
  id: string;
  role: string;
};

export function getCacheScopeForUser(user: CacheScopeUser | null): string {
  if (!user?.id) return "anon";
  const dataset = user.role === "demo" ? "demo" : "public";
  return `${dataset}:${user.id}`;
}

export function getPersistKeyForScope(scope: string): string | null {
  if (!scope || scope === "anon") return null;
  return `${PERSIST_PREFIX}${scope}`;
}

function readScopeFromSessionStorage(): string {
  if (typeof window === "undefined") return "anon";
  try {
    const raw = sessionStorage.getItem(SESSION_USER_KEY);
    if (!raw) return "anon";
    const parsed = JSON.parse(raw) as Partial<CacheScopeUser>;
    if (!parsed?.id || !parsed?.role) return "anon";
    return getCacheScopeForUser({ id: parsed.id, role: parsed.role });
  } catch {
    return "anon";
  }
}

function removeLegacyAndOtherScopeKeys(activePersistKey: string | null): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(LEGACY_PERSIST_KEY);
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key.startsWith(PERSIST_PREFIX) && key !== activePersistKey) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      localStorage.removeItem(key);
    }
  } catch {
    /* abaikan error penyimpanan */
  }
}

const mapsByScope = new Map<string, Map<string, CacheValue>>();
let activeScope = "anon";
let persistTimer: number | null = null;

function schedulePersist(scope: string, map: Map<string, CacheValue>): void {
  if (typeof window === "undefined") return;
  const persistKey = getPersistKeyForScope(scope);
  if (!persistKey) return;
  if (persistTimer) window.clearTimeout(persistTimer);
  persistTimer = window.setTimeout(() => {
    try {
      // Jangan tulis kembali bila scope sudah berubah sebelum timer selesai.
      if (activeScope !== scope) return;
      const entries: Array<[string, CacheValue]> = [];
      for (const [key, value] of map) {
        if (!value || typeof value !== "object") continue;
        if (value.error) continue;
        if (typeof value.data === "undefined") continue;
        entries.push([key, { data: value.data }]);
      }
      let serialized = JSON.stringify(entries);
      if (serialized.length > MAX_PERSIST_BYTES) {
        const trimmed = entries.slice(
          Math.max(0, entries.length - Math.floor(entries.length / 2)),
        );
        serialized = JSON.stringify(trimmed);
      }
      localStorage.setItem(persistKey, serialized);
    } catch {
      /* kuota penuh atau gagal serialisasi: abaikan */
    }
  }, PERSIST_DEBOUNCE_MS);
}

function loadScopeMap(scope: string): Map<string, CacheValue> {
  if (typeof window === "undefined") {
    return new Map<string, CacheValue>();
  }

  const persistKey = getPersistKeyForScope(scope);
  removeLegacyAndOtherScopeKeys(persistKey);

  const map = new Map<string, CacheValue>();
  if (persistKey) {
    try {
      const raw = localStorage.getItem(persistKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<[string, CacheValue]>;
        if (Array.isArray(parsed)) {
          for (const [k, v] of parsed) {
            map.set(k, v);
          }
        }
      }
    } catch {
      /* cache rusak; abaikan */
    }
  }
  return map;
}

function getActiveMap(): Map<string, CacheValue> {
  if (typeof window !== "undefined") {
    const storedScope = readScopeFromSessionStorage();
    if (storedScope !== activeScope && storedScope !== "anon") {
      mapsByScope.clear();
      activeScope = storedScope;
    }
  }
  let map = mapsByScope.get(activeScope);
  if (!map) {
    map = loadScopeMap(activeScope);
    mapsByScope.set(activeScope, map);
  }
  return map;
}

/**
 * Buat Map adaptor stabil yang selalu mendelegasikan operasi ke Map milik
 * dataset/akun aktif saat ini. Dengan cara ini, pergantian scope tidak pernah
 * memicu unmount/remount seluruh pohon React di bawah SWRConfig.
 */
function createScopedCacheAdapter(): Map<string, CacheValue> {
  const adapter = {
    get(key: string) {
      return getActiveMap().get(key);
    },
    set(key: string, value: CacheValue) {
      const scope = activeScope;
      const map = getActiveMap();
      map.set(key, value);
      schedulePersist(scope, map);
      return adapter as unknown as Map<string, CacheValue>;
    },
    delete(key: string) {
      const scope = activeScope;
      const map = getActiveMap();
      const deleted = map.delete(key);
      if (deleted) schedulePersist(scope, map);
      return deleted;
    },
    clear() {
      const scope = activeScope;
      const map = getActiveMap();
      map.clear();
      schedulePersist(scope, map);
    },
    has(key: string) {
      return getActiveMap().has(key);
    },
    keys() {
      return getActiveMap().keys();
    },
    values() {
      return getActiveMap().values();
    },
    entries() {
      return getActiveMap().entries();
    },
    forEach(
      callbackfn: (
        value: CacheValue,
        key: string,
        map: Map<string, CacheValue>,
      ) => void,
      thisArg?: unknown,
    ) {
      getActiveMap().forEach(callbackfn, thisArg);
    },
    get size() {
      return getActiveMap().size;
    },
    [Symbol.iterator]() {
      return getActiveMap().entries();
    },
  };
  return adapter as unknown as Map<string, CacheValue>;
}

/**
 * Bersihkan seluruh cache SWR persisten (kunci lama dan seluruh scope).
 * Dipanggil saat keluar atau saat berganti akun/dataset.
 */
export function clearSwrCache(): void {
  if (typeof window === "undefined") return;
  if (persistTimer) {
    window.clearTimeout(persistTimer);
    persistTimer = null;
  }
  try {
    removeLegacyAndOtherScopeKeys(null);
  } catch {
    /* abaikan */
  }
  mapsByScope.clear();
  activeScope = "anon";
  window.dispatchEvent(
    new CustomEvent(SCOPE_EVENT, { detail: { scope: "anon" } }),
  );
}

/**
 * Ganti scope cache SWR aktif ketika akun masuk atau berubah.
 * Jika scope berbeda dari sebelumnya, seluruh cache akun lama dibersihkan.
 */
export function setSwrCacheScope(user: CacheScopeUser | null): string {
  const nextScope = getCacheScopeForUser(user);
  if (typeof window === "undefined") return nextScope;

  if (nextScope !== activeScope) {
    if (persistTimer) {
      window.clearTimeout(persistTimer);
      persistTimer = null;
    }
    mapsByScope.clear();
    removeLegacyAndOtherScopeKeys(getPersistKeyForScope(nextScope));
    activeScope = nextScope;
    window.dispatchEvent(
      new CustomEvent(SCOPE_EVENT, { detail: { scope: nextScope } }),
    );
  }
  return nextScope;
}

function SwrScopeRevalidator() {
  const { mutate } = useSWRConfig();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScopeChange = () => {
      // Validasi ulang tanpa unmount pohon komponen agar navigasi tidak batal.
      void mutate(() => true, undefined, { revalidate: true });
    };
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === LEGACY_PERSIST_KEY ||
        (event.key &&
          event.key.startsWith(PERSIST_PREFIX) &&
          event.newValue === null)
      ) {
        mapsByScope.clear();
        void mutate(() => true, undefined, { revalidate: true });
      }
    };
    window.addEventListener(SCOPE_EVENT, onScopeChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SCOPE_EVENT, onScopeChange);
      window.removeEventListener("storage", onStorage);
    };
  }, [mutate]);

  return null;
}

export function SwrProvider({ children }: { children: ReactNode }) {
  const provider = useMemo(() => () => createScopedCacheAdapter(), []);

  return (
    <SWRConfig
      value={{
        provider,
        revalidateOnFocus: true,
        revalidateOnReconnect: true,
        revalidateIfStale: true,
        dedupingInterval: 10_000,
        focusThrottleInterval: 30_000,
        keepPreviousData: true,
        errorRetryCount: 2,
        errorRetryInterval: 3_000,
        shouldRetryOnError: (err: unknown) => {
          const status = (err as { status?: number } | null)?.status;
          if (status === 401 || status === 403) return false;
          return true;
        },
      }}
    >
      <SwrScopeRevalidator />
      {children}
    </SWRConfig>
  );
}
