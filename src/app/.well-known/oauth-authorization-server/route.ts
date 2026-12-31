import { asal, sumber } from "@/lib/mcp/alamat";

const headerMetadata = {
  "Cache-Control": "public, max-age=300",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

export function GET() {
  return Response.json(
    {
      issuer: asal,
      authorization_endpoint: sumber + "/izin",
      token_endpoint: sumber + "/token",
      registration_endpoint: sumber + "/daftar",
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      token_endpoint_auth_methods_supported: ["none"],
      code_challenge_methods_supported: ["S256"],
      scopes_supported: ["gemiprint"],
    },
    { headers: headerMetadata },
  );
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: headerMetadata });
}
