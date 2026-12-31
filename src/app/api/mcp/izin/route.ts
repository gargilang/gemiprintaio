import {requireSession,requireNotDemo,AuthGuardError} from "@/lib/auth-guard-server";
import {periksaPermintaan,buatKode} from "@/lib/mcp/oauth";
import { asal, asalFormulirSah, tanpaCache } from "@/lib/mcp/alamat";

const aman=(s:string)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function halaman(isi:string,status=200){
 return new Response(`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hubungkan gemiprint</title>
 <style>:root{color-scheme:light dark}body{font:17px/1.5 system-ui;max-width:32rem;margin:8vh auto;padding:1.4rem}h1{font-size:1.6rem}code{display:block;padding:1rem;background:#64748b22;overflow-wrap:anywhere;border-radius:10px}button,a{color:white;background:#4338ca;font:inherit;font-weight:600;text-decoration:none;padding:.7rem 1rem;border:0;border-radius:.7rem;cursor:pointer}form{display:flex;justify-content:flex-end;gap:.8rem;margin-top:2rem}button[value=tidak]{background:#475569}</style><main><strong>gemiprint</strong>${isi}</main></html>`,{status,headers:{...tanpaCache,"Referrer-Policy":"same-origin","Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'","X-Frame-Options":"DENY"}});
}
async function proses(req:Request){
 const p=new URL(req.url).searchParams;
 try{
 await periksaPermintaan(p);
 const sesi=await requireNotDemo(await requireSession());
 const tujuan=new URL(p.get("redirect_uri")!);
 if(req.method==="GET")return halaman(`<h1>Izinkan aplikasi AI?</h1><p>Akun <b>${aman(sesi.nama_pengguna||sesi.uid)}</b> akan tetap terhubung di perangkat ini sampai Anda keluar atau akun dinonaktifkan. Periksa alamat penerima kode akses berikut.</p><code>${aman(tujuan.href)}</code><p>Aplikasi dapat membaca dan menyalin data usaha sesuai peran Anda, termasuk ruang privat yang bisa Anda akses. Untuk mengubah data, Anda harus membuka tautan dan menyetujui rincian di gemiprint.</p><p>Batalkan jika Anda tidak memulai sambungan ini atau tidak mengenali penerimanya.</p><form method="post"><button name="izin" value="tidak">Batalkan</button><button name="izin" value="ya">Izinkan akses</button></form>`);
 if(!asalFormulirSah(req))return halaman("Asal permintaan tidak valid.",403);
 const data=await req.formData();
 if(data.get("izin")==="ya")tujuan.searchParams.set("code",await buatKode(p,sesi.uid));
 else tujuan.searchParams.set("error","access_denied");
 if(p.has("state"))tujuan.searchParams.set("state",p.get("state")!);
 tujuan.searchParams.set("iss",asal);
 return new Response(null,{status:303,headers:{...tanpaCache,Location:tujuan.href}});
 }catch(e){
 if(e instanceof AuthGuardError&&e.status===401&&req.method==="GET"){
 const ulang=aman("/api/mcp/izin?"+p.toString());
 return halaman(`<h1>Masuk ke gemiprint</h1><p>Masuk di tab baru, lalu kembali ke sini untuk memeriksa izin aplikasi AI.</p><p><a href="/auth/login" target="_blank" rel="noopener noreferrer">Masuk</a> <a href="${ulang}">Lanjutkan</a></p>`);
 }
 return halaman("Permintaan tidak valid atau akun tidak diizinkan.",e instanceof AuthGuardError?e.status:400);
 }
}
export const GET=proses;
export const POST=proses;
