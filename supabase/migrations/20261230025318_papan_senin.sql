-- Keanggotaan diperiksa oleh server. Data privat tidak masuk sinkronisasi umum.
CREATE TABLE IF NOT EXISTS public.senin_ruang (
  id text PRIMARY KEY,
  nama text NOT NULL,
  privat boolean NOT NULL,
  anggota_json text NOT NULL,
  dibuat_oleh text NOT NULL,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diperbarui_pada timestamptz DEFAULT now(),
  sync_status text DEFAULT 'pending',
  last_synced_at timestamptz,
  sync_version integer DEFAULT 1,
  updated_at_server timestamptz,
  updated_by_device text,
  change_version integer DEFAULT 1,
  is_deleted boolean NOT NULL DEFAULT false,
  deleted_at timestamptz,
  client_mutation_id text
);

-- Satu baris per tindakan agar komentar dan centang serentak tidak saling menimpa.
CREATE TABLE IF NOT EXISTS public.senin_aktivitas (
  id text PRIMARY KEY,
  urutan bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  ruang_id text NOT NULL,
  kiriman_id text NOT NULL,
  aksi text NOT NULL,
  muatan_json text NOT NULL,
  dibuat_oleh text NOT NULL,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diperbarui_pada timestamptz DEFAULT now(),
  sync_status text DEFAULT 'pending',
  last_synced_at timestamptz,
  sync_version integer DEFAULT 1,
  updated_at_server timestamptz,
  updated_by_device text,
  change_version integer DEFAULT 1,
  is_deleted boolean NOT NULL DEFAULT false,
  deleted_at timestamptz,
  client_mutation_id text
);
CREATE INDEX IF NOT EXISTS senin_aktivitas_ruang ON public.senin_aktivitas(ruang_id, urutan);
CREATE INDEX IF NOT EXISTS senin_aktivitas_kiriman ON public.senin_aktivitas(kiriman_id, urutan);

ALTER TABLE public.senin_ruang ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.senin_aktivitas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.senin_ruang, public.senin_aktivitas FROM anon, authenticated, PUBLIC;
GRANT SELECT, INSERT, UPDATE ON public.senin_ruang, public.senin_aktivitas TO service_role;
