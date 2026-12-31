import { daftarKlien } from "@/lib/mcp/oauth";
import { tanpaCache } from "@/lib/mcp/alamat";

// Pendaftaran klien publik tanpa menyimpan data atau memberikan hak akses.
export async function POST(req: Request) {
  try {
    const teks = await req.text();
    if (teks.length > 24000) throw Error();
    const { redirect_uris, client_name } = JSON.parse(teks);
    return Response.json(
      {
        client_id: await daftarKlien(redirect_uris),
        client_id_issued_at: Math.floor(Date.now() / 1000),
        ...(typeof client_name === "string" && client_name.trim()
          ? { client_name: client_name.trim().slice(0, 120) }
          : {}),
        redirect_uris,
        token_endpoint_auth_method: "none",
        response_types: ["code"],
        grant_types: ["authorization_code", "refresh_token"],
      },
      { status: 201, headers: tanpaCache },
    );
  } catch {
    return Response.json(
      { error: "invalid_client_metadata" },
      { status: 400, headers: tanpaCache },
    );
  }
}
