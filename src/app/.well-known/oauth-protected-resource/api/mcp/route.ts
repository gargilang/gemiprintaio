import { asal, sumber } from "@/lib/mcp/alamat";

const headerMetadata = {
  "Cache-Control": "public, max-age=300",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

export function GET() {
  return Response.json(
    {
      resource: sumber,
      authorization_servers: [asal],
      scopes_supported: ["gemiprint"],
      bearer_methods_supported: ["header"],
    },
    { headers: headerMetadata },
  );
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: headerMetadata });
}
