"use server";

/**
 * Server Action untuk Halaman Pelanggan
 */

import { requireNotDemo, requireSession } from "@/lib/auth-guard-server";
import {
  getPelanggan,
  createPelanggan,
  updatePelanggan,
  deletePelanggan,
  type Pelanggan,
} from "@/lib/services/customers-service";

export async function getPelangganAction() {
  try {
    return await getPelanggan();
  } catch (error) {
    console.error("Gagal getPelangganAction:", error);
    throw error;
  }
}

export async function createPelangganAction(data: Omit<Pelanggan, "id" | "dibuat_pada" | "diperbarui_pada">) {
  try {
    await requireNotDemo(await requireSession());
    return await createPelanggan(data);
  } catch (error) {
    console.error("Gagal createPelangganAction:", error);
    throw error;
  }
}

export async function updatePelangganAction(id: string, data: Partial<Pelanggan>) {
  try {
    await requireNotDemo(await requireSession());
    return await updatePelanggan(id, data);
  } catch (error) {
    console.error("Gagal updatePelangganAction:", error);
    throw error;
  }
}

export async function deletePelangganAction(id: string) {
  try {
    await requireNotDemo(await requireSession());
    return await deletePelanggan(id);
  } catch (error) {
    console.error("Gagal deletePelangganAction:", error);
    throw error;
  }
}
