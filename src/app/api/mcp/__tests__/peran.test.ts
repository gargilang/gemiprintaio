import {daftarApi} from "@/lib/mcp/peralatan-api";
import {tautanOperasi} from "@/lib/mcp/tugas";
import {cekDuplikatOperasiTerbaru,catatJejakOperasi} from "@/lib/mcp/sekali";
import type {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
jest.mock("@/lib/mcp/tugas",()=>({tautanOperasi:jest.fn().mockResolvedValue("https://app.gemiprint.com/tautan")}));
jest.mock("@/lib/mcp/sekali",()=>({cekDuplikatOperasiTerbaru:jest.fn().mockResolvedValue(false),catatJejakOperasi:jest.fn().mockResolvedValue(undefined)}));
jest.mock("@/lib/session",()=>({createSessionWithUser:jest.fn().mockResolvedValue("sesi")}));
function alat(role:string){
const aksi:Record<string,(arg:Record<string,unknown>)=>Promise<{isError:boolean;content:{text:string}[]}>>={};
daftarApi({registerTool(nama:string,_:unknown,fn:typeof aksi[string]){aksi[nama]=fn}} as unknown as McpServer,{uid:"test",role});
return aksi;
}
beforeEach(()=>{
 jest.clearAllMocks();
 jest.mocked(cekDuplikatOperasiTerbaru).mockResolvedValue(false);
 jest.mocked(catatJejakOperasi).mockResolvedValue(undefined);
});
test("staf tidak bisa menyusun transaksi manual meski mengetahui alamat API",async()=>{
 const staf=alat("staff");
 expect(JSON.parse((await staf.daftar_operasi({cari:"/api/keuangan"})).content[0].text)).toEqual([]);
 const panduan=JSON.parse((await staf.panduan_operasi({})).content[0].text);
 expect(panduan.alur_kerja.map((a:{topik:string})=>a.topik)).not.toContain("buku_kas_manual");
 expect((await staf.siapkan_perubahan({metode:"POST",jalur:"/api/keuangan/cash-book"})).isError).toBe(true);
 expect(tautanOperasi).not.toHaveBeenCalled();
});
test.each(["admin","manager"])("peran %s hanya mendapat tautan persetujuan untuk transaksi keuangan",async(role)=>{
 const hasil=await alat(role).siapkan_perubahan({metode:"POST",jalur:"/api/keuangan/cash-book",isi:{kredit:500000}});
 expect(JSON.parse(hasil.content[0].text)).toMatchObject({tersimpan:false,eksekusi:"tinjau"});
});
test("operasi harian berisiko rendah langsung tersimpan, DELETE dan hapus Senin wajib tautan",async()=>{
 const tiruan=jest.spyOn(global,"fetch").mockResolvedValue(Response.json({id:"cust-1",nama:"Budi"},{status:201}));
 try{
  const staf=alat("staff");
  const langsung=await staf.siapkan_perubahan({metode:"POST",jalur:"/api/pelanggan",isi:{nama:"Budi"}});
  expect(langsung.isError).toBe(false);
  expect(JSON.parse(langsung.content[0].text)).toMatchObject({tersimpan:true,eksekusi:"langsung"});
  expect(tiruan).toHaveBeenCalledTimes(1);
  expect(catatJejakOperasi).toHaveBeenCalledTimes(1);
  expect(tautanOperasi).not.toHaveBeenCalled();

  // DELETE selalu wajib tautan persetujuan.
  const hapusPelanggan=await staf.siapkan_perubahan({metode:"DELETE",jalur:"/api/pelanggan",isi:{id:"cust-1"}});
  expect(JSON.parse(hapusPelanggan.content[0].text)).toMatchObject({tersimpan:false,eksekusi:"tinjau"});
  expect(tautanOperasi).toHaveBeenCalledTimes(1);

  // POST /api/senin aksi 'hapus' wajib tautan persetujuan.
  const hapusSenin=await staf.siapkan_perubahan({metode:"POST",jalur:"/api/senin",isi:{aksi:"hapus",id:"k-1"}});
  expect(JSON.parse(hapusSenin.content[0].text)).toMatchObject({tersimpan:false,eksekusi:"tinjau"});
  expect(tautanOperasi).toHaveBeenCalledTimes(2);
 }finally{tiruan.mockRestore();}
});
test("tidak membuka tujuan di luar katalog atau mengembalikan rahasia",async()=>{
 const tiruan=jest.spyOn(global,"fetch").mockResolvedValue(Response.json({password:"rahasia",barang:[{nama:"Kertas",access_token:"rahasia"}]}));
 try{
 const admin=alat("admin");
 expect((await admin.baca_api({jalur:"/api/passwords"})).isError).toBe(true);
 expect(tiruan).not.toHaveBeenCalled();
 const hasil=await admin.baca_api({jalur:"/api/barang"});
 expect(hasil.content[0].text).toContain("Kertas");
 expect(hasil.content[0].text).not.toContain("rahasia");
 } finally{tiruan.mockRestore();}
});
