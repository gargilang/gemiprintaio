/** Batas maksimal unggahan lampiran (100 MB) via Google Drive Resumable Upload. */
export const MAKS_UKURAN_LAMPIRAN = 100 * 1024 * 1024;
/** Batas unggah satu tahap lewat API Vercel; di atas ini otomatis memakai Resumable Upload langsung ke Drive. */
export const BATAS_UNGGAH_LANGSUNG = Math.floor(3.5 * 1024 * 1024);
/** Batas ukuran berkas yang dipratinjau otomatis di peramban agar halaman tetap cepat (15 MB). */
export const BATAS_PRATINJAU_DOKUMEN = 15 * 1024 * 1024;
/** Ukuran potongan unggah bertahap ke Google Drive (8 MB, kelipatan 256 KB). */
export const UKURAN_POTONGAN_RESUMABLE = 8 * 1024 * 1024;

export type KategoriPratinjau =
  | "gambar"
  | "pdf"
  | "docx"
  | "xlsx"
  | "pptx"
  | "teks"
  | "lainnya";

export type BlokDocx =
  | { tipe: "judul"; tingkat: 1 | 2 | 3; teks: string }
  | { tipe: "paragraf"; teks: string }
  | { tipe: "tabel"; baris: string[][] }
  | { tipe: "gambar"; dataUrl: string };

export type HasilDocx = {
  blok: BlokDocx[];
  cuplikan: string[];
  gambarPertama?: string;
};

export type SlidePptx = {
  nomor: number;
  judul: string;
  butir: string[];
  gambar: string[];
};

export type HasilPptx = {
  slide: SlidePptx[];
  thumbnail?: string;
};

export type LembarXlsx = {
  nama: string;
  baris: string[][];
  terpotong: boolean;
};

export type HasilXlsx = {
  lembar: LembarXlsx[];
};

export type HasilTeks = {
  teks: string;
  terpotong: boolean;
};

export type HasilPdfHalaman = {
  dataUrl: string;
  jumlahHalaman: number;
  lebar: number;
  tinggi: number;
};

const ekstensi = (nama: string) => {
  const cocok = /\.([a-z0-9]+)$/i.exec(nama.trim());
  return cocok ? cocok[1].toLowerCase() : "";
};

/** Mendeteksi kategori pratinjau dari jenis MIME maupun ekstensi berkas. */
export function deteksiKategoriPratinjau(
  nama: string,
  jenis: string,
): KategoriPratinjau {
  const mime = jenis.toLowerCase();
  const ext = ekstensi(nama);
  if (/^image\/(jpeg|webp|png|gif)$/.test(mime)) return "gambar";
  if (mime === "application/pdf" || ext === "pdf") return "pdf";
  if (
    mime ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    ext === "docx"
  )
    return "docx";
  if (
    mime ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    mime === "application/vnd.ms-excel" ||
    mime === "application/vnd.oasis.opendocument.spreadsheet" ||
    mime === "text/csv" ||
    ["xlsx", "xls", "ods", "csv"].includes(ext)
  )
    return "xlsx";
  if (
    mime ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation" ||
    ext === "pptx"
  )
    return "pptx";
  if (
    mime === "text/plain" ||
    mime === "text/markdown" ||
    mime === "application/json" ||
    ["txt", "md", "json", "log"].includes(ext)
  )
    return "teks";
  return "lainnya";
}

export function labelKategori(kategori: KategoriPratinjau): string {
  switch (kategori) {
    case "gambar":
      return "Gambar";
    case "pdf":
      return "PDF";
    case "docx":
      return "Word";
    case "xlsx":
      return "Excel";
    case "pptx":
      return "PowerPoint";
    case "teks":
      return "Teks";
    default:
      return "Berkas";
  }
}

export function bisaPratinjauDokumen(kategori: KategoriPratinjau): boolean {
  return (
    kategori === "pdf" ||
    kategori === "docx" ||
    kategori === "xlsx" ||
    kategori === "pptx" ||
    kategori === "teks"
  );
}

function dekodeEntitasXml(teks: string): string {
  return teks
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const kode = parseInt(hex, 16);
      return Number.isFinite(kode) ? String.fromCodePoint(kode) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const kode = parseInt(dec, 10);
      return Number.isFinite(kode) ? String.fromCodePoint(kode) : "";
    })
    .replace(/&amp;/g, "&");
}

function mimeGambarAman(jalur: string): string | null {
  const ext = ekstensi(jalur);
  if (ext === "png") return "image/png";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "webp") return "image/webp";
  if (ext === "gif") return "image/gif";
  return null;
}

function normalisasiJalurZip(dasar: string, target: string): string {
  if (target.startsWith("/")) return target.replace(/^\/+/, "");
  const bagian = dasar.split("/").filter(Boolean);
  for (const seg of target.split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") bagian.pop();
    else bagian.push(seg);
  }
  return bagian.join("/");
}

function bacaRelasiXml(xml: string, dasar: string): Map<string, string> {
  const peta = new Map<string, string>();
  const pola = /<Relationship\b([^>]+)\/?>/g;
  let cocok: RegExpExecArray | null;
  while ((cocok = pola.exec(xml))) {
    const attr = cocok[1];
    const id = /\bId="([^"]+)"/.exec(attr)?.[1];
    const target = /\bTarget="([^"]+)"/.exec(attr)?.[1];
    if (id && target && !/^https?:/i.test(target)) {
      peta.set(id, normalisasiJalurZip(dasar, target));
    }
  }
  return peta;
}

function ekstrakTeksTag(xml: string, namaTag: string): string {
  const pola = new RegExp(`<${namaTag}\\b[^>]*>([\\s\\S]*?)<\\/${namaTag}>`, "g");
  const bagian: string[] = [];
  let cocok: RegExpExecArray | null;
  while ((cocok = pola.exec(xml))) {
    bagian.push(dekodeEntitasXml(cocok[1]));
  }
  return bagian.join("").replace(/\s+/g, " ").trim();
}

async function muatGambarDariZip(
  zip: import("jszip"),
  jalur: string,
): Promise<string | null> {
  const mime = mimeGambarAman(jalur);
  if (!mime) return null;
  const berkas = zip.file(jalur);
  if (!berkas) return null;
  const b64 = await berkas.async("base64");
  if (!b64 || b64.length > 2 * 1024 * 1024) return null;
  return `data:${mime};base64,${b64}`;
}

/** Mengurai berkas Word (.docx) menjadi blok teks, tabel, dan gambar yang aman dirender React. */
export async function uraiDocx(
  buffer: ArrayBuffer | Uint8Array,
): Promise<HasilDocx> {
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(buffer);
  const docXml = await zip.file("word/document.xml")?.async("string");
  if (!docXml) return { blok: [], cuplikan: [] };

  const relXml = await zip
    .file("word/_rels/document.xml.rels")
    ?.async("string");
  const relasi = relXml ? bacaRelasiXml(relXml, "word") : new Map<string, string>();

  const isiBody =
    /<w:body\b[^>]*>([\s\S]*?)<\/w:body>/.exec(docXml)?.[1] ?? docXml;

  // Pisahkan paragraf dan tabel tingkat atas dalam urutan dokumen.
  const polaBlok = /<w:tbl\b[\s\S]*?<\/w:tbl>|<w:p\b[\s\S]*?<\/w:p>/g;
  const blok: BlokDocx[] = [];
  const cuplikan: string[] = [];
  let gambarPertama: string | undefined;
  let jumlahGambar = 0;

  let cocok: RegExpExecArray | null;
  while ((cocok = polaBlok.exec(isiBody)) && blok.length < 300) {
    const potongan = cocok[0];
    if (potongan.startsWith("<w:tbl")) {
      const baris: string[][] = [];
      const polaTr = /<w:tr\b[\s\S]*?<\/w:tr>/g;
      let tr: RegExpExecArray | null;
      while ((tr = polaTr.exec(potongan)) && baris.length < 60) {
        const sel: string[] = [];
        const polaTc = /<w:tc\b[\s\S]*?<\/w:tc>/g;
        let tc: RegExpExecArray | null;
        while ((tc = polaTc.exec(tr[0])) && sel.length < 15) {
          sel.push(ekstrakTeksTag(tc[0], "w:t"));
        }
        if (sel.some(Boolean)) baris.push(sel);
      }
      if (baris.length) {
        blok.push({ tipe: "tabel", baris });
        if (cuplikan.length < 5) {
          cuplikan.push(baris[0].filter(Boolean).join(" · "));
        }
      }
      continue;
    }

    // Cek gambar tersemat dalam paragraf.
    if (jumlahGambar < 12) {
      const polaBlip = /r:embed="([^"]+)"/g;
      let blip: RegExpExecArray | null;
      while ((blip = polaBlip.exec(potongan)) && jumlahGambar < 12) {
        const jalur = relasi.get(blip[1]);
        if (!jalur) continue;
        const dataUrl = await muatGambarDariZip(zip, jalur);
        if (dataUrl) {
          blok.push({ tipe: "gambar", dataUrl });
          if (!gambarPertama) gambarPertama = dataUrl;
          jumlahGambar++;
        }
      }
    }

    const teks = ekstrakTeksTag(potongan, "w:t");
    if (!teks) continue;

    const gaya = /<w:pStyle\b[^>]*w:val="([^"]+)"/.exec(potongan)?.[1] ?? "";
    const tingkatHeading = /^(?:Heading|Judul)(\d)/i.exec(gaya)?.[1];
    if (tingkatHeading || /^Title$/i.test(gaya)) {
      const n = tingkatHeading ? Number(tingkatHeading) : 1;
      const tingkat: 1 | 2 | 3 = n <= 1 ? 1 : n === 2 ? 2 : 3;
      blok.push({ tipe: "judul", tingkat, teks });
    } else {
      blok.push({ tipe: "paragraf", teks });
    }
    if (cuplikan.length < 5) cuplikan.push(teks);
  }

  return { blok, cuplikan, gambarPertama };
}

/** Mengurai berkas PowerPoint (.pptx) menjadi daftar slide lengkap dengan teks dan gambar tersemat. */
export async function uraiPptx(
  buffer: ArrayBuffer | Uint8Array,
): Promise<HasilPptx> {
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(buffer);

  let thumbnail: string | undefined;
  for (const kandidat of [
    "docProps/thumbnail.jpeg",
    "docProps/thumbnail.jpg",
    "docProps/thumbnail.png",
  ]) {
    const dataUrl = await muatGambarDariZip(zip, kandidat);
    if (dataUrl) {
      thumbnail = dataUrl;
      break;
    }
  }

  const daftarSlide = Object.keys(zip.files)
    .map((jalur) => {
      const cocok = /^ppt\/slides\/slide(\d+)\.xml$/.exec(jalur);
      return cocok ? { jalur, nomor: Number(cocok[1]) } : null;
    })
    .filter((x): x is { jalur: string; nomor: number } => x !== null)
    .sort((a, b) => a.nomor - b.nomor)
    .slice(0, 40);

  const slide: SlidePptx[] = [];
  for (const item of daftarSlide) {
    const xml = await zip.file(item.jalur)?.async("string");
    if (!xml) continue;

    const barisTeks: string[] = [];
    const polaP = /<a:p\b[\s\S]*?<\/a:p>/g;
    let p: RegExpExecArray | null;
    while ((p = polaP.exec(xml))) {
      const teks = ekstrakTeksTag(p[0], "a:t");
      if (teks) barisTeks.push(teks);
    }

    const relJalur = `ppt/slides/_rels/slide${item.nomor}.xml.rels`;
    const relXml = await zip.file(relJalur)?.async("string");
    const relasi = relXml
      ? bacaRelasiXml(relXml, "ppt/slides")
      : new Map<string, string>();
    const gambar: string[] = [];
    const polaBlip = /r:embed="([^"]+)"/g;
    let blip: RegExpExecArray | null;
    while ((blip = polaBlip.exec(xml)) && gambar.length < 3) {
      const jalurGambar = relasi.get(blip[1]);
      if (!jalurGambar) continue;
      const dataUrl = await muatGambarDariZip(zip, jalurGambar);
      if (dataUrl && !gambar.includes(dataUrl)) gambar.push(dataUrl);
    }

    const [judul = `Slide ${item.nomor}`, ...butir] = barisTeks;
    slide.push({ nomor: item.nomor, judul, butir, gambar });
  }

  return { slide, thumbnail };
}

/** Mengurai berkas Excel/CSV/ODS menjadi tabel per lembar kerja. */
export async function uraiXlsx(
  buffer: ArrayBuffer | Uint8Array,
): Promise<HasilXlsx> {
  const XLSX = await import("xlsx");
  const data = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const buku = XLSX.read(data, { type: "array" });
  const lembar: LembarXlsx[] = [];
  const maksBaris = 200;
  const maksKolom = 20;

  for (const nama of buku.SheetNames.slice(0, 10)) {
    const sheet = buku.Sheets[nama];
    if (!sheet) continue;
    const mentah = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: "",
      raw: false,
    });
    const terpotong = mentah.length > maksBaris;
    const baris = mentah
      .slice(0, maksBaris)
      .map((r) =>
        (Array.isArray(r) ? r : [r])
          .slice(0, maksKolom)
          .map((sel) => (sel == null ? "" : String(sel))),
      )
      .filter((r) => r.some((s) => s.trim().length > 0));
    lembar.push({ nama, baris, terpotong });
  }

  return { lembar };
}

/** Mengurai berkas teks biasa (.txt/.md/.json) dengan batas aman. */
export function uraiTeks(buffer: ArrayBuffer | Uint8Array): HasilTeks {
  const maks = 50_000;
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const mentah =
    typeof TextDecoder !== "undefined"
      ? new TextDecoder("utf-8", { fatal: false }).decode(bytes)
      : Array.from(bytes, (b) => String.fromCharCode(b)).join("");
  if (mentah.length > maks) {
    return { teks: mentah.slice(0, maks), terpotong: true };
  }
  return { teks: mentah, terpotong: false };
}

let workerSiap = false;

/** Merender satu halaman PDF menjadi gambar data URL menggunakan pdfjs-dist. */
export async function renderHalamanPdfKeDataUrl(
  buffer: ArrayBuffer,
  nomorHalaman: number,
  skala = 1.2,
): Promise<HasilPdfHalaman> {
  const pdfjs = await import("pdfjs-dist");
  if (!workerSiap && typeof window !== "undefined") {
    pdfjs.GlobalWorkerOptions.workerSrc = "/assets/pdf.worker.min.mjs";
    workerSiap = true;
  }
  // Salin buffer karena pdf.js dapat mentransfer kepemilikan ArrayBuffer ke worker.
  const salinan = new Uint8Array(buffer.slice(0));
  const tugas = pdfjs.getDocument({ data: salinan });
  const dokumen = await tugas.promise;
  try {
    const aman = Math.min(Math.max(1, nomorHalaman), dokumen.numPages);
    const halaman = await dokumen.getPage(aman);
    const viewport = halaman.getViewport({ scale: skala });
    const kanvas = document.createElement("canvas");
    kanvas.width = Math.max(1, Math.floor(viewport.width));
    kanvas.height = Math.max(1, Math.floor(viewport.height));
    const konteks = kanvas.getContext("2d");
    if (!konteks) throw new Error("Kanvas tidak tersedia.");
    await halaman.render({
      canvas: kanvas,
      canvasContext: konteks,
      viewport,
    }).promise;
    const dataUrl = kanvas.toDataURL("image/png");
    halaman.cleanup();
    return {
      dataUrl,
      jumlahHalaman: dokumen.numPages,
      lebar: kanvas.width,
      tinggi: kanvas.height,
    };
  } finally {
    await tugas.destroy();
  }
}

// Cache memori per sesi halaman agar berkas tidak diunduh ulang ke Drive saat berpindah kartu/modal.
const cacheBuffer = new Map<string, Promise<ArrayBuffer>>();
const cacheThumbnail = new Map<string, Promise<RingkasanThumbnail>>();

export type RingkasanThumbnail =
  | { tipe: "gambar"; dataUrl: string; keterangan?: string }
  | { tipe: "teks"; baris: string[]; keterangan?: string }
  | { tipe: "tabel"; baris: string[][]; keterangan?: string }
  | { tipe: "kosong" };

function simpanDenganBatas<K, V>(peta: Map<K, V>, kunci: K, nilai: V, batas = 30) {
  if (peta.size >= batas) {
    const pertama = peta.keys().next().value;
    if (pertama !== undefined) peta.delete(pertama);
  }
  peta.set(kunci, nilai);
}

/** Mengunduh isi lampiran sekali dan menyimpannya sementara di cache memori halaman. */
export function ambilBufferLampiran(url: string): Promise<ArrayBuffer> {
  const ada = cacheBuffer.get(url);
  if (ada) return ada;
  const janji = fetch(url, { cache: "no-store" })
    .then((r) => {
      if (!r.ok) throw new Error("Gagal memuat berkas.");
      return r.arrayBuffer();
    })
    .catch((e) => {
      cacheBuffer.delete(url);
      throw e;
    });
  simpanDenganBatas(cacheBuffer, url, janji);
  return janji;
}

/** Menghasilkan ringkasan thumbnail cepat (halaman 1 PDF / slide 1 PPTX / cuplikan DOCX/XLSX/TXT). */
export function ambilThumbnailDokumen(
  url: string,
  kategori: KategoriPratinjau,
): Promise<RingkasanThumbnail> {
  const kunci = `${kategori}:${url}`;
  const ada = cacheThumbnail.get(kunci);
  if (ada) return ada;

  const janji = (async (): Promise<RingkasanThumbnail> => {
    const buffer = await ambilBufferLampiran(url);
    if (kategori === "pdf") {
      const hasil = await renderHalamanPdfKeDataUrl(buffer, 1, 0.55);
      return {
        tipe: "gambar",
        dataUrl: hasil.dataUrl,
        keterangan: `${hasil.jumlahHalaman} halaman`,
      };
    }
    if (kategori === "docx") {
      const hasil = await uraiDocx(buffer);
      if (hasil.gambarPertama && hasil.cuplikan.length === 0) {
        return { tipe: "gambar", dataUrl: hasil.gambarPertama };
      }
      if (hasil.cuplikan.length > 0) {
        return {
          tipe: "teks",
          baris: hasil.cuplikan.slice(0, 4),
          keterangan: `${hasil.blok.length} bagian`,
        };
      }
      return { tipe: "kosong" };
    }
    if (kategori === "pptx") {
      const hasil = await uraiPptx(buffer);
      const ket = `${hasil.slide.length} slide`;
      if (hasil.thumbnail) {
        return { tipe: "gambar", dataUrl: hasil.thumbnail, keterangan: ket };
      }
      const pertama = hasil.slide[0];
      if (!pertama) return { tipe: "kosong" };
      if (pertama.gambar[0] && !pertama.butir.length) {
        return { tipe: "gambar", dataUrl: pertama.gambar[0], keterangan: ket };
      }
      return {
        tipe: "teks",
        baris: [pertama.judul, ...pertama.butir].slice(0, 4),
        keterangan: ket,
      };
    }
    if (kategori === "xlsx") {
      const hasil = await uraiXlsx(buffer);
      const pertama = hasil.lembar[0];
      if (!pertama || !pertama.baris.length) return { tipe: "kosong" };
      return {
        tipe: "tabel",
        baris: pertama.baris.slice(0, 4).map((r) => r.slice(0, 4)),
        keterangan: `${hasil.lembar.length} lembar`,
      };
    }
    if (kategori === "teks") {
      const hasil = uraiTeks(buffer);
      const baris = hasil.teks
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);
      return baris.length ? { tipe: "teks", baris } : { tipe: "kosong" };
    }
    return { tipe: "kosong" };
  })().catch((e) => {
    cacheThumbnail.delete(kunci);
    throw e;
  });

  simpanDenganBatas(cacheThumbnail, kunci, janji);
  return janji;
}
