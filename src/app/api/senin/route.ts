import {
  requireNotDemo,
  requireSession,
  AuthGuardError,
} from "@/lib/auth-guard-server";
import { skemaSenin } from "@/lib/schemas/senin";
import {
  ambilPapan,
  jumlahBaru,
  catatAksi,
} from "@/lib/services/senin-service";

function gagal(e: unknown) {
  if (e instanceof AuthGuardError)
    return Response.json({ error: e.message }, { status: e.status });
  return Response.json(
    { error: "Papan belum dapat diakses. Coba lagi." },
    { status: 500 },
  );
}

export async function GET(req: Request) {
  try {
    const sesi = await requireSession();
    const hasil =
      new URL(req.url).searchParams.get("jumlah") === "1"
        ? { jumlah: await jumlahBaru(sesi) }
        : await ambilPapan(sesi);
    return Response.json(hasil, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (e) {
    return gagal(e);
  }
}

export async function POST(req: Request) {
  try {
    const sesi = await requireNotDemo(await requireSession());
    const hasil = skemaSenin.safeParse(await req.json().catch(() => null));
    if (!hasil.success)
      return Response.json(
        { error: "Periksa isi, panjang teks, dan jumlah lampiran." },
        { status: 422 },
      );
    const id = await catatAksi(sesi, hasil.data);
    return Response.json({ ok: true, id });
  } catch (e) {
    return gagal(e);
  }
}
