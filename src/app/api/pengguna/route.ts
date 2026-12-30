import { NextRequest, NextResponse } from "next/server";
import { createUser, getUser, getUsers } from "@/lib/services/users-service";
import {
  AuthGuardError,
  requireAdmin,
  requireSession,
} from "@/lib/auth-guard-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireSession();
    // Admin melihat seluruh pengguna; demo membaca tabel fiktif `demo.profil`.
    if (session.role === "admin" || session.role === "demo") {
      const users = await getUsers();
      return NextResponse.json({ users });
    }
    const sendiri = await getUser(session.uid);
    return NextResponse.json({ users: sendiri ? [sendiri] : [] });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    console.error("GET /api/pengguna error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar pengguna" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const {
      nama_pengguna,
      email,
      nama_lengkap,
      password,
      role = "user",
      aktif_status = 1,
    } = await request.json();

    const { id } = await createUser({
      nama_pengguna,
      email,
      nama_lengkap,
      password,
      role,
      aktif_status,
    });

    const user = await getUser(id);
    return NextResponse.json({ success: true, user }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    const message =
      error instanceof Error ? error.message : "Gagal menambah pengguna";
    if (
      message.includes("wajib") ||
      message.includes("Nama pengguna") ||
      message.includes("Email")
    ) {
      return NextResponse.json(
        { error: message },
        { status: message.includes("wajib") ? 400 : 409 },
      );
    }
    console.error("POST /api/pengguna error:", error);
    return NextResponse.json(
      { error: "Gagal menambah pengguna" },
      { status: 500 },
    );
  }
}
