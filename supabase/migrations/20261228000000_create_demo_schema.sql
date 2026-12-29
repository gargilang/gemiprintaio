-- Migrasi tambahan yang aman: buat skema `demo` terpisah dari `public`
-- untuk akun dengan peran `demo` (hanya baca, data fiktif).
--
-- Prinsip keamanan:
-- 1. Skema dan data `public` tidak disentuh, tidak dipindahkan, dan tidak diubah.
-- 2. Peran `anon`, `authenticated`, dan `PUBLIC` tidak memiliki akses apa pun ke `demo`.
-- 3. `service_role` hanya diberi `USAGE` dan `SELECT` pada tabel di skema `demo`
--    (read-only yang ditegakkan langsung oleh PostgreSQL).
-- 4. Fungsi sinkronisasi struktur `demo.sync_demo_schema_structure()` hanya dapat
--    dijalankan oleh pemilik database (`postgres`) saat migrasi/pemeliharaan.
--
-- Catatan PostgREST:
-- Pastikan skema `demo` ditambahkan ke daftar Exposed Schemas Supabase
-- (lokal: supabase/config.toml -> [api].schemas = ["public", "graphql_public", "demo"];
-- cloud: Dashboard Supabase -> Settings -> Data API -> Exposed schemas -> tambahkan `demo`).

CREATE SCHEMA IF NOT EXISTS demo;

REVOKE ALL ON SCHEMA demo FROM PUBLIC;
REVOKE ALL ON SCHEMA demo FROM anon;
REVOKE ALL ON SCHEMA demo FROM authenticated;
REVOKE ALL ON SCHEMA demo FROM service_role;

GRANT USAGE ON SCHEMA demo TO service_role;

-- Pastikan objek baru di skema `demo` mewarisi pembatasan hanya-baca.
ALTER DEFAULT PRIVILEGES IN SCHEMA demo
  REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA demo
  REVOKE ALL ON SEQUENCES FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA demo
  REVOKE ALL ON FUNCTIONS FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA demo
  GRANT SELECT ON TABLES TO service_role;

-- Helper pemeliharaan: selaraskan struktur tabel dan kolom dari `public` ke `demo`
-- tanpa pernah menyalin atau memodifikasi data di kedua skema.
CREATE OR REPLACE FUNCTION demo.sync_demo_schema_structure()
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog, public, demo
AS $$
DECLARE
  r_table record;
  r_col record;
  v_col_type text;
  v_col_default text;
BEGIN
  FOR r_table IN
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename NOT LIKE 'pg_%'
    ORDER BY tablename
  LOOP
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS demo.%I (LIKE public.%I INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES)',
      r_table.tablename,
      r_table.tablename
    );

    -- Tambahkan kolom baru yang ditambahkan ke tabel `public` di migrasi berikutnya.
    FOR r_col IN
      SELECT
        a.attname AS column_name,
        pg_catalog.format_type(a.atttypid, a.atttypmod) AS data_type,
        pg_get_expr(ad.adbin, ad.adrelid) AS column_default
      FROM pg_attribute a
      JOIN pg_class c ON c.oid = a.attrelid
      JOIN pg_namespace n ON n.oid = c.relnamespace
      LEFT JOIN pg_attrdef ad ON ad.adrelid = a.attrelid AND ad.adnum = a.attnum
      WHERE n.nspname = 'public'
        AND c.relname = r_table.tablename
        AND a.attnum > 0
        AND NOT a.attisdropped
        AND NOT EXISTS (
          SELECT 1
          FROM pg_attribute da
          JOIN pg_class dc ON dc.oid = da.attrelid
          JOIN pg_namespace dn ON dn.oid = dc.relnamespace
          WHERE dn.nspname = 'demo'
            AND dc.relname = r_table.tablename
            AND da.attname = a.attname
            AND NOT da.attisdropped
        )
      ORDER BY a.attnum
    LOOP
      v_col_type := r_col.data_type;
      v_col_default := r_col.column_default;
      IF v_col_default IS NOT NULL THEN
        EXECUTE format(
          'ALTER TABLE demo.%I ADD COLUMN IF NOT EXISTS %I %s DEFAULT %s',
          r_table.tablename,
          r_col.column_name,
          v_col_type,
          v_col_default
        );
      ELSE
        EXECUTE format(
          'ALTER TABLE demo.%I ADD COLUMN IF NOT EXISTS %I %s',
          r_table.tablename,
          r_col.column_name,
          v_col_type
        );
      END IF;
    END LOOP;

    -- Aktifkan RLS sebagai pertahanan berlapis (tanpa policy untuk anon/authenticated).
    EXECUTE format('ALTER TABLE demo.%I ENABLE ROW LEVEL SECURITY', r_table.tablename);

    -- Tegakkan izin hanya-baca di PostgreSQL.
    EXECUTE format(
      'REVOKE ALL ON TABLE demo.%I FROM PUBLIC, anon, authenticated, service_role',
      r_table.tablename
    );
    EXECUTE format(
      'GRANT SELECT ON TABLE demo.%I TO service_role',
      r_table.tablename
    );
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION demo.sync_demo_schema_structure() FROM PUBLIC, anon, authenticated, service_role;

-- Terapkan penyelarasan awal untuk seluruh tabel bisnis di `public`.
SELECT demo.sync_demo_schema_structure();
