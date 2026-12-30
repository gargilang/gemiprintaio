import { NextRequest, NextResponse } from "next/server";
import { deleteProfil, patchProfil } from "@/lib/services/users-service";
import {
  AuthGuardError,
  requireAdmin,
  requireAdminOrSelf,
  requireNotDemo,
} from "@/lib/auth-guard-server";
import { logAudit } from "@/lib/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: paramId } = await params;
    const session = await requireNotDemo(await requireAdminOrSelf(paramId));
    const body = await request.json();

    // Non-admin hanya boleh mengubah nama lengkap, surel, dan kata sandi akunnya sendiri.
    const muatan =
      session.role === "admin"
        ? body
        : {
            ...(body?.nama_lengkap !== undefined
              ? { nama_lengkap: body.nama_lengkap }
              : {}),
            ...(body?.email !== undefined ? { email: body.email } : {}),
            ...(body?.password ? { password: body.password } : {}),
          };

    // Cegah admin menurunkan peran atau menonaktifkan akun sendiri.
    if (session.role === "admin" && paramId === session.uid) {
      if (muatan?.role && muatan.role !== "admin") {
        return NextResponse.json(
          { error: "Tidak bisa menurunkan peran admin diri sendiri" },
          { status: 400 },
        );
      }
      if (muatan?.aktif_status !== undefined && !muatan.aktif_status) {
        return NextResponse.json(
          { error: "Tidak dapat menonaktifkan akun yang sedang masuk" },
          { status: 400 },
        );
      }
    }

    const targetId = session.role === "admin" ? paramId : session.uid;
    const user = await patchProfil(targetId, muatan);

    if (!user) {
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan" },
        { status: 404 },
      );
    }

    await logAudit({
      userId: session.uid,
      action: "update_pengguna",
      resourceType: "profil",
      resourceId: targetId,
      details: { fields: Object.keys(muatan || {}) },
    });

    return NextResponse.json({ success: true, user });
  } catch (error: unknown) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    if (error instanceof Error && error.message === "Tidak ada perubahan") {
      return NextResponse.json(
        { error: "Tidak ada perubahan" },
        { status: 400 },
      );
    }
    console.error("PUT /api/pengguna/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui pengguna" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdmin();
    const { id: paramId } = await params;

    // Cegah hapus akun sendiri.
    if (paramId === session.uid) {
      return NextResponse.json(
        { error: "Tidak bisa menghapus akun sendiri" },
        { status: 400 },
      );
    }

    let nama_pengguna: string | undefined;
    try {
      const body = await request.json();
      nama_pengguna = body?.nama_pengguna;
    } catch {
      /* badan permintaan kosong */
    }

    const ok = await deleteProfil(paramId, nama_pengguna);
    if (!ok) {
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan" },
        { status: 404 },
      );
    }

    await logAudit({
      userId: session.uid,
      action: "delete_pengguna",
      resourceType: "profil",
      resourceId: paramId,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof AuthGuardError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    console.error("DELETE /api/pengguna/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus pengguna" },
      { status: 500 },
    );
  }
}
