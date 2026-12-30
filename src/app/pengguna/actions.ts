"use server";

/**
 * Aksi server untuk halaman Manajemen Pengguna.
 * - Admin (dan demo pada dataset fiktif) melihat seluruh daftar pengguna.
 * - Peran selain admin hanya melihat dan memperbarui profil serta kata sandi sendiri.
 */

import {
  getUser,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  changePassword,
  type User,
} from "@/lib/services/users-service";
import {
  requireAdmin,
  requireAdminOrSelf,
  requireNotDemo,
  requireSession,
} from "@/lib/auth-guard-server";

export async function getUsersAction(): Promise<User[]> {
  try {
    const session = await requireSession();
    // Admin melihat seluruh pengguna; demo membaca tampilan fiktif `demo.profil`.
    if (session.role === "admin" || session.role === "demo") {
      return await getUsers();
    }
    const sendiri = await getUser(session.uid);
    return sendiri ? [sendiri] : [];
  } catch (error) {
    console.error("Error in getUsersAction:", error);
    throw error;
  }
}

export async function createUserAction(data: {
  nama_pengguna: string;
  email?: string;
  nama_lengkap?: string;
  password: string;
  role?: string;
  aktif_status?: number;
}) {
  try {
    await requireAdmin();
    return await createUser(data);
  } catch (error) {
    console.error("Error in createUserAction:", error);
    throw error;
  }
}

export async function updateUserAction(id: string, data: Partial<User>) {
  try {
    const session = await requireNotDemo(await requireAdminOrSelf(id));

    if (session.role !== "admin") {
      // Non-admin hanya boleh mengubah nama lengkap dan surel akunnya sendiri.
      const muatanSendiri: Partial<User> = {};
      if (typeof data.nama_lengkap === "string") {
        const nama = data.nama_lengkap.trim();
        if (!nama) throw new Error("Nama lengkap wajib diisi");
        muatanSendiri.nama_lengkap = nama;
      }
      if (data.email !== undefined) {
        muatanSendiri.email =
          typeof data.email === "string" && data.email.trim()
            ? data.email.trim()
            : null;
      }
      if (Object.keys(muatanSendiri).length === 0) return;
      return await updateUser(session.uid, muatanSendiri);
    }

    // Cegah admin menurunkan peran atau menonaktifkan akun sendiri.
    if (id === session.uid) {
      if (data.role && data.role !== "admin") {
        throw new Error("Tidak bisa menurunkan peran admin diri sendiri");
      }
      if (data.aktif_status !== undefined && !data.aktif_status) {
        throw new Error("Tidak dapat menonaktifkan akun yang sedang masuk");
      }
    }

    return await updateUser(id, data);
  } catch (error) {
    console.error("Error in updateUserAction:", error);
    throw error;
  }
}

export async function deleteUserAction(id: string) {
  try {
    const session = await requireAdmin();
    if (id === session.uid) {
      throw new Error("Tidak bisa menghapus akun sendiri");
    }
    return await deleteUser(id);
  } catch (error) {
    console.error("Error in deleteUserAction:", error);
    throw error;
  }
}

export async function changePasswordAction(
  userId: string,
  _currentPassword: string,
  newPassword: string,
) {
  try {
    const session = await requireNotDemo(await requireAdminOrSelf(userId));
    if (!newPassword || newPassword.length < 4) {
      throw new Error("Kata sandi baru minimal 4 karakter");
    }
    const targetId = session.role === "admin" ? userId : session.uid;
    return await changePassword(targetId, newPassword);
  } catch (error) {
    console.error("Error in changePasswordAction:", error);
    throw error;
  }
}
