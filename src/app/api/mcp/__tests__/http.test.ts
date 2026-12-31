import {GET,POST} from "../route";
import {NextRequest} from "next/server";
import {bacaToken} from "@/lib/mcp/oauth";
import {getUser} from "@/lib/services/users-service";
import {GET as metadata} from "../../../.well-known/oauth-protected-resource/api/mcp/route";

jest.mock("@/lib/mcp/oauth",()=>({bacaToken:jest.fn()}));
jest.mock("@/lib/services/users-service",()=>({getUser:jest.fn()}));
jest.mock("@/lib/mcp/alat",()=>({daftarAlat:jest.fn()}));
jest.mock("@/lib/mcp/peralatan-api",()=>({daftarApi:(s:import("@modelcontextprotocol/sdk/server/mcp.js").McpServer)=>s.registerTool("uji",{inputSchema:{}},()=>({content:[]}))}));

function permintaan(header:Record<string,string>={}) {
return new NextRequest("https://app.gemiprint.com/api/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream",...header},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/list"})});
}
test("cookie dan identitas dari klien bukan token MCP",async()=>{
const hasil=await POST(permintaan({cookie:"gp_session=x","x-session-uid":"admin"}));
expect(hasil.status).toBe(401);
expect(hasil.headers.get("WWW-Authenticate")).toContain("/.well-known/oauth-protected-resource/api/mcp");
expect((await metadata().json()).resource).toBe("https://app.gemiprint.com/api/mcp");
expect((await GET(permintaan())).status).toBe(401);
});
test("tolak asal web asing",async()=>{
expect((await POST(permintaan({origin:"https://example.org"}))).status).toBe(403);
});
test("akun nonaktif dan demo ditolak",async()=>{
(bacaToken as jest.Mock).mockResolvedValue("u");
for(const user of [{role:"admin",aktif_status:0},{role:"demo",aktif_status:1}]){
(getUser as jest.Mock).mockResolvedValue(user);
expect((await POST(permintaan({authorization:"Bearer abc"}))).status).toBe(403);
}
});
test("permintaan alat berjalan dengan token khusus",async()=>{
(bacaToken as jest.Mock).mockResolvedValue("u");
(getUser as jest.Mock).mockResolvedValue({id:"u",role:"staff",aktif_status:1});
const hasil=await POST(permintaan({authorization:"Bearer abc"}));
expect(hasil.status).toBe(200);
expect(await hasil.json()).toMatchObject({result:{tools:[{name:"uji"}]}});
});
