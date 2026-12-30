CREATE TABLE IF NOT EXISTS public.senin_koneksi (
  id text PRIMARY KEY, token_rahasia text NOT NULL,
  dibuat_oleh text NOT NULL, dibuat_pada text NOT NULL, diperbarui_pada text NOT NULL,
  updated_at_server text, updated_by_device text, change_version integer DEFAULT 1,
  is_deleted integer DEFAULT 0, client_mutation_id text
);
CREATE TABLE IF NOT EXISTS public.senin_lampiran (
  id text PRIMARY KEY, id_drive text NOT NULL, nama text NOT NULL, jenis text NOT NULL, ukuran integer NOT NULL,
  dibuat_oleh text NOT NULL, dibuat_pada text NOT NULL, diperbarui_pada text NOT NULL,
  updated_at_server text, updated_by_device text, change_version integer DEFAULT 1,
  is_deleted integer DEFAULT 0, client_mutation_id text
);
ALTER TABLE public.senin_koneksi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.senin_lampiran ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.senin_koneksi, public.senin_lampiran FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.senin_koneksi, public.senin_lampiran TO service_role;
