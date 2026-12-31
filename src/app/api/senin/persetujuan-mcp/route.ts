import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/session";
import { getUser } from "@/lib/services/users-service";
import {
  AuthGuardError,
  requireNotDemo,
  requireSession,
} from "@/lib/auth-guard-server";
import { asalFormulirSah } from "@/lib/mcp/alamat";
import { asalTugas, periksaTugas } from "@/lib/mcp/tugas";
import {
  catatJejakOperasi,
  cekDuplikatOperasiTerbaru,
  pakaiSekali,
} from "@/lib/mcp/sekali";
import { skemaSenin } from "@/lib/schemas/senin";
import { catatAksi } from "@/lib/services/senin-service";

export const runtime = "nodejs";
const headers = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
  "X-Content-Type-Options": "nosniff",
};

const BIDI_RE = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

function aman(s: string) {
  return s
    .replace(BIDI_RE, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const BIDANG_RUPIAH =
  /(?:jumlah_bayar|jumlah_dibayar|jumlah_kembalian|total_jumlah|harga_satuan|subtotal|biaya_subkontrak|debit|kredit|nominal|total_bruto|total_neto|total_potongan_kasbon|unit_cost|modal)$/i;

function formatNilaiRingkas(kunci: string, nilai: unknown): string {
  if (nilai === null || nilai === undefined || nilai === "") return "-";
  if (typeof nilai === "boolean") return nilai ? "Ya" : "Tidak";
  if (typeof nilai === "number") {
    if (BIDANG_RUPIAH.test(kunci) || (kunci === "jumlah" && nilai >= 1000)) {
      return "Rp" + nilai.toLocaleString("id-ID");
    }
    return nilai.toLocaleString("id-ID");
  }
  if (typeof nilai === "string") return nilai;
  if (Array.isArray(nilai)) {
    if (nilai.every((v) => typeof v === "number" || typeof v === "string")) {
      return nilai.join(", ");
    }
    return `${nilai.length} baris item`;
  }
  return JSON.stringify(nilai);
}

function labelBidang(kunci: string): string {
  const peta: Record<string, string> = {
    action: "Tindakan",
    aksi: "Aksi",
    tanggal: "Tanggal",
    tanggal_bayar: "Tanggal Bayar",
    kategori_transaksi: "Kategori",
    debit: "Debit (Masuk)",
    kredit: "Kredit (Keluar)",
    keperluan: "Keperluan",
    catatan: "Catatan",
    keterangan: "Keterangan",
    metode_pembayaran: "Metode Pembayaran",
    metode_bayar: "Metode Bayar",
    total_jumlah: "Total Tagihan",
    jumlah_dibayar: "Jumlah Dibayar",
    jumlah_kembalian: "Kembalian",
    jumlah_bayar: "Jumlah Bayar",
    jumlah: "Jumlah",
    nomor_faktur: "Nomor Faktur",
    pelanggan_id: "ID Pelanggan",
    vendor_id: "ID Vendor",
    barang_id: "ID Barang",
    actor_id: "ID Karyawan",
    display_name: "Nama",
    nama: "Nama",
    nama_perusahaan: "Nama Vendor",
    source_roll_variant_id: "ID Varian Rol Sumber",
    target_widths_m: "Lebar Tujuan (m)",
    length_m: "Panjang Dipotong (m)",
    qty_delta: "Selisih Stok",
    reason: "Alasan",
    periode: "Periode",
    items: "Daftar Item",
  };
  return peta[kunci] ?? kunci.replaceAll("_", " ");
}

function renderRingkasanIsi(isi: Record<string, unknown>): string {
  const entri = Object.entries(isi).filter(
    ([, v]) => v !== undefined && v !== null && v !== "",
  );
  if (!entri.length) {
    return "<p class=\"redup\">Tanpa isi badan tambahan (berdasarkan URL saja).</p>";
  }
  const baris = entri
    .map(
      ([k, v]) =>
        `<tr><th>${aman(labelBidang(k))}</th><td>${aman(formatNilaiRingkas(k, v))}</td></tr>`,
    )
    .join("");
  return `<table class="ringkasan"><tbody>${baris}</tbody></table>`;
}

function halaman(isi: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="id"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Persetujuan MCP | gemiprint</title>
  <style>
  :root{color-scheme:light dark;font:16px/1.55 system-ui}
  body{max-width:38rem;margin:5vh auto;padding:1rem;overflow-wrap:anywhere}
  header{background:linear-gradient(125deg,#3730a3,#6b21a8);color:white;border-radius:1rem;padding:1.25rem}
  h1{font-size:1.2rem;margin:.2rem 0 0}
  h2{font-size:1.1rem;margin:1rem 0 .4rem}
  .meta{font-size:.9rem;opacity:.85;margin:.5rem 0}
  article{padding:1rem;border:1px solid #8886;border-radius:.9rem;margin:1rem 0}
  table.ringkasan{width:100%;border-collapse:collapse;margin:.75rem 0;font-size:.94rem}
  table.ringkasan th,table.ringkasan td{text-align:left;padding:.45rem .5rem;border-bottom:1px solid #8883;vertical-align:top}
  table.ringkasan th{width:38%;font-weight:600;opacity:.85}
  details{margin-top:.75rem}
  summary{cursor:pointer;font-size:.9rem;opacity:.85}
  pre{padding:.75rem;border-radius:.6rem;background:#64748b22;overflow:auto;font-size:.82rem;white-space:pre-wrap}
  .peringatan{border:1px solid #d97706;background:#f59e0b1f;border-radius:.8rem;padding:.85rem 1rem;margin:1rem 0}
  .peringatan label{display:flex;gap:.55rem;align-items:flex-start;margin-top:.6rem;cursor:pointer;font-weight:600}
  .redup{opacity:.75;font-size:.92rem}
  .aksi{display:flex;gap:1rem;align-items:center;justify-content:flex-end;margin-top:1.25rem}
  button{background:#4338ca;color:white;border:0;padding:.75rem 1.1rem;border-radius:.7rem;font:inherit;font-weight:600;cursor:pointer}
  .hapus{background:#be123c}
  </style></head><body><header><div>gemiprint · MCP</div><h1>PERSETUJUAN TINDAKAN</h1></header>
  ${isi}</body></html>`,
    { headers, status },
  );
}

function gagal(e: unknown) {
  const status = e instanceof AuthGuardError ? e.status : 500;
  const pesan =
    status === 401
      ? "Masuk ke gemiprint di peramban ini, lalu buka kembali tautan."
      : status === 403
        ? "Akun atau asal permintaan tidak diizinkan."
        : status === 409
          ? "Tautan telah digunakan, permintaan serupa baru diproses, atau tujuan berubah. Periksa catatan sebelum mencoba lagi."
          : status === 400
            ? "Tautan tidak valid atau kedaluwarsa. Minta tautan baru."
            : "Permintaan belum dapat dipastikan. Periksa catatan sebelum mencoba lagi.";
  return halaman(
    `<p>${pesan}</p><a href="${status === 401 ? "/auth/login" : "/senin"}">${status === 401 ? "Masuk" : "Buka Senin.com"}</a>`,
    status,
  );
}

async function akunAktif() {
  const sesi = await requireNotDemo(await requireSession());
  const akun = await getUser(sesi.uid);
  if (!akun?.aktif_status || akun.id !== sesi.uid || akun.role !== sesi.role)
    throw new AuthGuardError("Periksa akun.", 403);
  return { ...sesi, nama_pengguna: akun.nama_pengguna ?? sesi.nama_pengguna };
}

export async function GET(req: Request) {
  try {
    const sesi = await akunAktif();
    const kode = new URL(req.url).searchParams.get("kode") ?? "";
    const tugas = await periksaTugas(sesi, kode);
    const hapus = tugas.jenis === "api" && tugas.data.metode === "DELETE";
    const duplikatTerbaru =
      tugas.jenis === "api"
        ? await cekDuplikatOperasiTerbaru(
            sesi.uid,
            tugas.data.metode,
            tugas.url,
            tugas.data.isi,
          )
        : false;
    const rincian =
      tugas.jenis === "api"
        ? `<h2>${aman(tugas.keterangan)}</h2>
      <p class="meta">Akun penyetuju: <strong>${aman(sesi.nama_pengguna || sesi.uid)}</strong> (${aman(sesi.role)})</p>
      <p>${hapus ? "Periksa data yang akan dihapus. Penghapusan dapat berdampak pada catatan terkait." : "Periksa ringkasan perubahan di bawah sebelum menyetujuinya. Data akan langsung diproses oleh gemiprint."}</p>
      <article>
        <strong>${aman(tugas.data.metode)} ${aman(tugas.url.slice(asalTugas.length))}</strong>
        ${renderRingkasanIsi(tugas.data.isi)}
        <details><summary>Lihat data mentah (JSON)</summary><pre dir="ltr">${aman(JSON.stringify(tugas.data.isi, null, 2))}</pre></details>
      </article>`
        : `<p class="meta">Akun penyetuju: <strong>${aman(sesi.nama_pengguna || sesi.uid)}</strong> (${aman(sesi.role)})</p>
      <p>Ruang <strong><bdi>${aman(tugas.nama)}</bdi></strong> · ${tugas.privat ? "Privat" : "Semua pengguna"}</p>
      <article><strong><bdi>${aman(tugas.judul)}</bdi></strong><p><bdi>${aman(tugas.isi)}</bdi></p></article>`;

    const kotakDuplikat = duplikatTerbaru
      ? `<div class="peringatan"><strong>Peringatan kemungkinan transaksi ganda:</strong> Permintaan yang persis sama sudah berhasil dijalankan dalam 10 menit terakhir. Periksa catatan di gemiprint terlebih dahulu.<label><input type="checkbox" name="konfirmasi_ganda" value="ya" required> Saya sudah memeriksa catatan dan yakin ingin menjalankan ulang permintaan ini.</label></div>`
      : "";

    return halaman(`${rincian}<p class="redup">Tautan berlaku 10 menit sejak dibuat dan hanya dapat dipakai sekali.</p>
    <form method="post" action="/api/senin/persetujuan-mcp">
    <input type="hidden" name="kode" value="${aman(kode)}">
    ${kotakDuplikat}
    <div class="aksi"><a href="${tugas.jenis === "api" ? "/" : "/senin"}">Batal</a><button class="${hapus ? "hapus" : ""}" name="aksi" value="terbitkan">${hapus ? "Hapus data" : tugas.jenis === "api" ? "Setujui dan jalankan" : "Terbitkan"}</button></div></form>`);
  } catch (e) {
    return gagal(e);
  }
}

export async function POST(req: Request) {
  try {
    if (!asalFormulirSah(req))
      throw new AuthGuardError("Asal tidak valid.", 403);
    const sesi = await akunAktif();
    const data = await req.formData();
    const kode = data.get("kode");
    if (data.get("aksi") !== "terbitkan" || typeof kode !== "string")
      throw new AuthGuardError("Data tidak valid.", 400);
    const tugas = await periksaTugas(sesi, kode);
    if (tugas.jenis === "api") {
      const token = (await cookies()).get(SESSION_COOKIE)?.value;
      if (!token) throw new AuthGuardError("Periksa akun.", 403);
      const duplikatTerbaru = await cekDuplikatOperasiTerbaru(
        sesi.uid,
        tugas.data.metode,
        tugas.url,
        tugas.data.isi,
      );
      if (duplikatTerbaru && data.get("konfirmasi_ganda") !== "ya") {
        throw new AuthGuardError("Kemungkinan transaksi ganda.", 409);
      }
      if (!(await pakaiSekali("operasi", tugas.jti)))
        throw new AuthGuardError("Sudah digunakan.", 409);
      const hasil = await fetch(tugas.url, {
        method: tugas.data.metode,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(30000),
        body:
          tugas.data.metode === "DELETE" && !Object.keys(tugas.data.isi).length
            ? undefined
            : JSON.stringify(tugas.data.isi),
      });
      if (!hasil.ok) {
        let detailGalat = "";
        try {
          if (hasil.headers.get("content-type")?.includes("application/json")) {
            const badan = (await hasil.json()) as { error?: unknown };
            if (typeof badan?.error === "string" && badan.error.trim()) {
              detailGalat = ` (${aman(badan.error.trim().slice(0, 200))})`;
            }
          }
        } catch {
          // Abaikan kesalahan pembacaan badan galat.
        }
        return halaman(
          `<p>Permintaan tidak berhasil (HTTP ${hasil.status})${detailGalat}. Periksa data di gemiprint sebelum mencoba lagi.</p><a href="/">Buka gemiprint</a>`,
          hasil.status,
        );
      }
      await catatJejakOperasi(
        sesi.uid,
        tugas.data.metode,
        tugas.url,
        tugas.data.isi,
      ).catch(() => {});
      return halaman(
        '<p>Permintaan berhasil diproses dan tercatat di gemiprint.</p><a href="/">Buka gemiprint</a>',
      );
    }
    const { jti, ruang, judul, isi } = tugas;
    const aksi = skemaSenin.parse({ aksi: "buat", ruang, judul, isi });
    if (!(await pakaiSekali("tugas", jti)))
      throw new AuthGuardError("Sudah digunakan.", 409);
    await catatAksi(sesi, aksi);
    return new Response(null, {
      status: 303,
      headers: { ...headers, Location: asalTugas + "/senin" },
    });
  } catch (e) {
    return gagal(e);
  }
}
