import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { AuthGuardError } from "./auth-guard-error";
import {
  DEMO_READONLY_MESSAGE,
  DEMO_UNSUPPORTED_MESSAGE,
} from "./dataset-context";

const BLOCKED_TABLE_MUTATIONS = new Set([
  "insert",
  "update",
  "upsert",
  "delete",
]);

function wrapDemoQueryBuilder<T extends object>(builder: T): T {
  return new Proxy(builder, {
    get(target, prop, receiver) {
      if (typeof prop === "string" && BLOCKED_TABLE_MUTATIONS.has(prop)) {
        return () => {
          throw new AuthGuardError(DEMO_READONLY_MESSAGE, 403);
        };
      }
      const value = Reflect.get(target, prop, receiver);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

/**
 * Bungkus klien Supabase skema `demo` dengan penjaga hanya-baca di tingkat aplikasi.
 * Lapisan ini menjadi pertahanan berlapis di samping `GRANT`/`REVOKE` PostgreSQL:
 * - Menolak `.insert()`, `.update()`, `.upsert()`, `.delete()`.
 * - Menolak `.rpc(...)` agar fungsi SQL skema `public` tidak pernah terpanggil oleh demo.
 * - Menolak perpindahan ke skema selain `"demo"`.
 * - Menolak akses `.storage` asli.
 */
export function createReadOnlyDemoClient(
  client: SupabaseClient<any, any, any>,
): SupabaseClient<any, any, any> {
  return new Proxy(client, {
    get(target, prop, receiver) {
      if (prop === "from") {
        return (relation: string) => {
          const qb = target.from(relation);
          return wrapDemoQueryBuilder(qb as unknown as object);
        };
      }

      if (prop === "schema") {
        return (schemaName: string) => {
          if (schemaName !== "demo") {
            throw new AuthGuardError(DEMO_UNSUPPORTED_MESSAGE, 403);
          }
          return receiver;
        };
      }

      if (prop === "rpc") {
        return () => {
          throw new AuthGuardError(DEMO_READONLY_MESSAGE, 403);
        };
      }

      if (prop === "storage") {
        throw new AuthGuardError(DEMO_UNSUPPORTED_MESSAGE, 403);
      }

      const value = Reflect.get(target, prop, receiver);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}
