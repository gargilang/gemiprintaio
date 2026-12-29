"use server";

/**
 * Server Actions for Users Page
 */

import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  changePassword,
  type User,
} from "@/lib/services/users-service";
import {
  requireAdminManagerOrSelf,
  requireAdminOrManager,
  requireNotDemo,
  requireSession,
} from "@/lib/auth-guard-server";

export async function getUsersAction() {
  try {
    const session = await requireSession();
    // Akun demo hanya membaca tabel tampilan fiktif `demo.profil`.
    if (
      session.role !== "admin" &&
      session.role !== "manager" &&
      session.role !== "demo"
    ) {
      throw new Error("Forbidden");
    }
    return await getUsers();
  } catch (error) {
    console.error("Error in getUsersAction:", error);
    throw error;
  }
}

export async function createUserAction(data: any) {
  try {
    await requireAdminOrManager();
    return await createUser(data);
  } catch (error) {
    console.error("Error in createUserAction:", error);
    throw error;
  }
}

export async function updateUserAction(id: string, data: any) {
  try {
    await requireAdminOrManager();
    return await updateUser(id, data);
  } catch (error) {
    console.error("Error in updateUserAction:", error);
    throw error;
  }
}

export async function deleteUserAction(id: string) {
  try {
    await requireAdminOrManager();
    return await deleteUser(id);
  } catch (error) {
    console.error("Error in deleteUserAction:", error);
    throw error;
  }
}

export async function changePasswordAction(
  userId: string,
  currentPassword: string,
  newPassword: string
) {
  try {
    const session = await requireAdminManagerOrSelf(userId);
    await requireNotDemo(session);
    return await changePassword(userId, newPassword);
  } catch (error) {
    console.error("Error in changePasswordAction:", error);
    throw error;
  }
}
