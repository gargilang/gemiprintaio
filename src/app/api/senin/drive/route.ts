import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireSession, AuthGuardError } from "@/lib/auth-guard-server";
import { adminAktif, alamatIzin, tukarKode } from "@/lib/drive-senin";
import { simpanKoneksi } from "@/lib/koneksi-senin";

const jalur = "/api/senin/drive";
const kunci = "gp_senin_oauth";

async function admin() {
  const pengguna = await requireSession();
  if (!(await adminAktif(pengguna)))
    throw new AuthGuardError("Khusus admin.", 403);
  return pengguna.uid;
}

function sidik(teks: string) {
  return createHash("sha256").update(teks).digest("base64url");
}

function hasil(req: NextRequest, status: "berhasil" | "gagal" | "batal") {
  const url = new URL("/senin/penyimpanan?hasil=" + status, req.url);
  const respons = NextResponse.redirect(url, 303);
  respons.headers.set("Referrer-Policy", "no-referrer");
  respons.cookies.set(kunci, "", { path: jalur, maxAge: 0 });
  return respons;
}

function gagal(req: NextRequest, galat: unknown) {
  if (galat instanceof AuthGuardError)
    return NextResponse.json(
      { error: "Hanya admin yang dapat mengatur Google Drive." },
      { status: galat.status },
    );
  return hasil(req, "gagal");
}

export async function POST(req: NextRequest) {
  try {
    const uid = await admin();
    const asal = req.nextUrl.origin;
    if (req.headers.get("origin") !== asal)
      return NextResponse.json(
        { error: "Asal permintaan tidak sesuai." },
        { status: 403 },
      );
    const pemeriksa = randomBytes(32).toString("base64url");
    const url = alamatIzin(
      asal + jalur,
      sidik(uid + ":" + pemeriksa),
      sidik(pemeriksa),
    );
    const respons = NextResponse.redirect(url, 303);
    respons.cookies.set(kunci, pemeriksa, {
      httpOnly: true,
      secure: req.nextUrl.protocol === "https:",
      sameSite: "lax",
      maxAge: 600,
      path: jalur,
    });
    return respons;
  } catch (galat) {
    return gagal(req, galat);
  }
}

export async function GET(req: NextRequest) {
  try {
    const uid = await admin();
    const pemeriksa = req.cookies.get(kunci)?.value;
    const parameter = req.nextUrl.searchParams;
    if (!pemeriksa || parameter.get("state") !== sidik(uid + ":" + pemeriksa)) {
      return NextResponse.json(
        {
          error:
            "Permintaan kedaluwarsa atau tidak sesuai. Mulai lagi dari pengaturan Senin.com.",
        },
        { status: 400 },
      );
    }
    const kode = parameter.get("code");
    if (!kode) return hasil(req, "batal");
    const token = await tukarKode(kode, req.nextUrl.origin + jalur, pemeriksa);
    await simpanKoneksi(token, uid);
    return hasil(req, "berhasil");
  } catch (galat) {
    return gagal(req, galat);
  }
}
