import {tukarKode} from "@/lib/mcp/oauth";
import {tanpaCache} from "@/lib/mcp/alamat";
export async function POST(req:Request){
try{
const teks=await req.text();
if(teks.length>16000)throw Error();
const access_token=await tukarKode(new URLSearchParams(teks));
return Response.json({access_token,token_type:"Bearer",expires_in:86400,scope:"gemiprint"},{headers:tanpaCache});
}catch{return Response.json({error:"invalid_grant"},{status:400,headers:tanpaCache});}
}
