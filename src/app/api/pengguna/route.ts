import { NextRequest, NextResponse } from "next/server";
import { createUser, getUser, getUsers } from "@/lib/services/users-service";
import {
  AuthGuardError,
  requireAdminOrManager,
  requireSession,
} from "@/lib/auth-guard-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireSession();
    // Akun demo hanya membaca tabel tampilan fiktif `demo.profil` lewat isolasi dataset server.
    if (
      session.role !== "admin" &&
      session.role !== "manager" &&
      session.role !== "demo"
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const users = await getUsers();
    return NextResponse.json({ users });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("GET /api/users error:", error);
    return NextResponse.json({ error: "Gagal memuat users" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminOrManager();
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
  } catch (error: any) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error?.message || "Gagal menambah user";
    if (
      message.includes("wajib") ||
      message.includes("Nama pengguna") ||
      message.includes("Email")
    ) {
      return NextResponse.json(
        { error: message },
        { status: message.includes("wajib") ? 400 : 409 }
      );
    }
    console.error("POST /api/users error:", error);
    return NextResponse.json({ error: "Gagal menambah user" }, { status: 500 });
  }
}
