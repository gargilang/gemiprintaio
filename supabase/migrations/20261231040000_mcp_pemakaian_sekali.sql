-- Tabel khusus sisi server untuk mencegah pemakaian ulang kode OAuth dan tautan persetujuan MCP.
-- Hanya boleh diakses oleh service_role (tidak ada akses untuk anon atau authenticated).

CREATE TABLE IF NOT EXISTS public.mcp_pemakaian_sekali (
  sidik TEXT PRIMARY KEY,
  jenis TEXT NOT NULL,
  dipakai_pada TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mcp_pemakaian_sekali_dipakai_pada
  ON public.mcp_pemakaian_sekali (dipakai_pada DESC);

ALTER TABLE public.mcp_pemakaian_sekali ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.mcp_pemakaian_sekali FROM PUBLIC;
REVOKE ALL ON TABLE public.mcp_pemakaian_sekali FROM anon;
REVOKE ALL ON TABLE public.mcp_pemakaian_sekali FROM authenticated;
GRANT ALL ON TABLE public.mcp_pemakaian_sekali TO service_role;
