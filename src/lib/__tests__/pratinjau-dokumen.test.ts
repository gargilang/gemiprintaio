import JSZip from "jszip";
import * as XLSX from "xlsx";
import {
  bisaPratinjauDokumen,
  deteksiKategoriPratinjau,
  uraiDocx,
  uraiPptx,
  uraiTeks,
  uraiXlsx,
} from "@/lib/pratinjau-dokumen";

describe("pratinjau-dokumen", () => {
  it("mendeteksi kategori pratinjau dari MIME maupun ekstensi berkas", () => {
    expect(deteksiKategoriPratinjau("foto.png", "image/png")).toBe("gambar");
    expect(deteksiKategoriPratinjau("faktur.pdf", "application/octet-stream")).toBe("pdf");
    expect(deteksiKategoriPratinjau("brief.docx", "application/octet-stream")).toBe("docx");
    expect(deteksiKategoriPratinjau("harga.xlsx", "application/octet-stream")).toBe("xlsx");
    expect(deteksiKategoriPratinjau("data.csv", "text/csv")).toBe("xlsx");
    expect(deteksiKategoriPratinjau("presentasi.pptx", "application/octet-stream")).toBe("pptx");
    expect(deteksiKategoriPratinjau("catatan.txt", "text/plain")).toBe("teks");
    expect(deteksiKategoriPratinjau("arsip.zip", "application/zip")).toBe("lainnya");

    expect(bisaPratinjauDokumen("pdf")).toBe(true);
    expect(bisaPratinjauDokumen("pptx")).toBe(true);
    expect(bisaPratinjauDokumen("lainnya")).toBe(false);
  });

  it("mengurai berkas Word (.docx) berisi judul, paragraf, tabel, dan gambar", async () => {
    const zip = new JSZip();
    const png1x1 = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
      "base64",
    );
    zip.file(
      "word/document.xml",
      `<?xml version="1.0" encoding="UTF-8"?>
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
                  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
                  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
        <w:body>
          <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Spesifikasi Cetak</w:t></w:r></w:p>
          <w:p><w:r><w:t>Bahan flexi 340gr &amp; finishing mata ayam.</w:t></w:r></w:p>
          <w:p><a:blip r:embed="rId1"/></w:p>
          <w:tbl>
            <w:tr><w:tc><w:p><w:r><w:t>Ukuran</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>3x1 m</w:t></w:r></w:p></w:tc></w:tr>
          </w:tbl>
        </w:body>
      </w:document>`,
    );
    zip.file(
      "word/_rels/document.xml.rels",
      `<?xml version="1.0" encoding="UTF-8"?>
      <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
        <Relationship Id="rId1" Target="media/contoh.png"/>
      </Relationships>`,
    );
    zip.file("word/media/contoh.png", png1x1);

    const buf = await zip.generateAsync({ type: "uint8array" });
    const hasil = await uraiDocx(buf);

    expect(hasil.blok[0]).toEqual({
      tipe: "judul",
      tingkat: 1,
      teks: "Spesifikasi Cetak",
    });
    expect(hasil.blok[1]).toEqual({
      tipe: "paragraf",
      teks: "Bahan flexi 340gr & finishing mata ayam.",
    });
    expect(hasil.blok[2].tipe).toBe("gambar");
    expect(hasil.blok[3]).toEqual({
      tipe: "tabel",
      baris: [["Ukuran", "3x1 m"]],
    });
    expect(hasil.gambarPertama).toMatch(/^data:image\/png;base64,/);
    expect(hasil.cuplikan[0]).toBe("Spesifikasi Cetak");
  });

  it("mengurai berkas PowerPoint (.pptx) termasuk urutan slide dan thumbnail", async () => {
    const zip = new JSZip();
    const jpgDummy = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
    zip.file("docProps/thumbnail.jpeg", jpgDummy);
    zip.file(
      "ppt/slides/slide2.xml",
      `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
        <a:p><a:r><a:t>Harga Paket</a:t></a:r></a:p>
        <a:p><a:r><a:t>Banner Rp 25.000/m2</a:t></a:r></a:p>
      </p:sld>`,
    );
    zip.file(
      "ppt/slides/slide1.xml",
      `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
        <a:p><a:r><a:t>Katalog Gemiprint</a:t></a:r></a:p>
        <a:p><a:r><a:t>Edisi 2026</a:t></a:r></a:p>
      </p:sld>`,
    );

    const buf = await zip.generateAsync({ type: "uint8array" });
    const hasil = await uraiPptx(buf);

    expect(hasil.thumbnail).toMatch(/^data:image\/jpeg;base64,/);
    expect(hasil.slide).toHaveLength(2);
    expect(hasil.slide[0]).toMatchObject({
      nomor: 1,
      judul: "Katalog Gemiprint",
      butir: ["Edisi 2026"],
    });
    expect(hasil.slide[1]).toMatchObject({
      nomor: 2,
      judul: "Harga Paket",
      butir: ["Banner Rp 25.000/m2"],
    });
  });

  it("mengurai berkas Excel (.xlsx) menjadi lembar kerja dan baris", async () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ["Produk", "Harga"],
      ["Stiker Vinyl", "45000"],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, "Daftar Harga");
    const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;

    const hasil = await uraiXlsx(buf);
    expect(hasil.lembar).toHaveLength(1);
    expect(hasil.lembar[0].nama).toBe("Daftar Harga");
    expect(hasil.lembar[0].baris).toEqual([
      ["Produk", "Harga"],
      ["Stiker Vinyl", "45000"],
    ]);
  });

  it("mengurai dan memotong berkas teks yang terlalu panjang", () => {
    const kecil = uraiTeks(new TextEncoder().encode("Halo Gemiprint"));
    expect(kecil).toEqual({ teks: "Halo Gemiprint", terpotong: false });

    const besar = uraiTeks(new TextEncoder().encode("x".repeat(60_000)));
    expect(besar.terpotong).toBe(true);
    expect(besar.teks.length).toBe(50_000);
  });
});
