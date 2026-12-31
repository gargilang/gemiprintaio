import { segarkanToken, tukarKode } from "@/lib/mcp/oauth";
import { tanpaCache } from "@/lib/mcp/alamat";

export async function POST(req: Request) {
  try {
    const teks = await req.text();
    if (teks.length > 16000) throw Error();
    const params = new URLSearchParams(teks);
    const grantType = params.get("grant_type");
    const hasil =
      grantType === "refresh_token"
        ? await segarkanToken(params)
        : await tukarKode(params);
    return Response.json(
      {
        ...hasil,
        token_type: "Bearer",
        scope: "gemiprint",
      },
      { headers: tanpaCache },
    );
  } catch {
    return Response.json(
      { error: "invalid_grant" },
      { status: 400, headers: tanpaCache },
    );
  }
}
