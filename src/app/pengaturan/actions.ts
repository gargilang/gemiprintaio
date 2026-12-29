"use server";

/**
 * Server Actions for Settings Page
 */

import { requireAdminOrManager } from "@/lib/auth-guard-server";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getSubcategories,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
  getUnits,
  createUnit,
  updateUnit,
  deleteUnit,
  getQuickSpecs,
  createQuickSpec,
  updateQuickSpec,
  deleteQuickSpec,
  reorderCategories,
  reorderSubcategories,
  reorderUnits,
  reorderQuickSpecs,
} from "@/lib/services/master-service";

import {
  getFinishingOptions,
  createFinishingOption,
  updateFinishingOption,
  deleteFinishingOption,
  reorderFinishingOptions,
} from "@/lib/services/finishing-options-service";

import {
  startAutoSync,
  stopAutoSync,
  updateAutoSyncInterval,
  triggerManualSync,
  getSyncStatus,
} from "@/lib/services/sync-operations-service";

// Master Data Actions
export async function getCategoriesAction() {
  try {
    return await getCategories();
  } catch (error) {
    console.error("Error in getCategoriesAction:", error);
    throw error;
  }
}

export async function createCategoryAction(data: any) {
  try {
    await requireAdminOrManager();
    return await createCategory(data);
  } catch (error) {
    console.error("Error in createCategoryAction:", error);
    throw error;
  }
}

export async function updateCategoryAction(id: string, data: any) {
  try {
    await requireAdminOrManager();
    return await updateCategory(id, data);
  } catch (error) {
    console.error("Error in updateCategoryAction:", error);
    throw error;
  }
}

export async function deleteCategoryAction(id: string) {
  try {
    await requireAdminOrManager();
    return await deleteCategory(id);
  } catch (error) {
    console.error("Error in deleteCategoryAction:", error);
    throw error;
  }
}

export async function getSubcategoriesAction(kategori_id?: string) {
  try {
    return await getSubcategories(kategori_id);
  } catch (error) {
    console.error("Error in getSubcategoriesAction:", error);
    throw error;
  }
}

export async function createSubcategoryAction(data: any) {
  try {
    await requireAdminOrManager();
    return await createSubcategory(data);
  } catch (error) {
    console.error("Error in createSubcategoryAction:", error);
    throw error;
  }
}

export async function updateSubcategoryAction(id: string, data: any) {
  try {
    await requireAdminOrManager();
    return await updateSubcategory(id, data);
  } catch (error) {
    console.error("Error in updateSubcategoryAction:", error);
    throw error;
  }
}

export async function deleteSubcategoryAction(id: string) {
  try {
    await requireAdminOrManager();
    return await deleteSubcategory(id);
  } catch (error) {
    console.error("Error in deleteSubcategoryAction:", error);
    throw error;
  }
}

export async function getUnitsAction() {
  try {
    return await getUnits();
  } catch (error) {
    console.error("Error in getUnitsAction:", error);
    throw error;
  }
}

export async function createUnitAction(data: any) {
  try {
    await requireAdminOrManager();
    return await createUnit(data);
  } catch (error) {
    console.error("Error in createUnitAction:", error);
    throw error;
  }
}

export async function updateUnitAction(id: string, data: any) {
  try {
    await requireAdminOrManager();
    return await updateUnit(id, data);
  } catch (error) {
    console.error("Error in updateUnitAction:", error);
    throw error;
  }
}

export async function deleteUnitAction(id: string) {
  try {
    await requireAdminOrManager();
    return await deleteUnit(id);
  } catch (error) {
    console.error("Error in deleteUnitAction:", error);
    throw error;
  }
}

// Quick Specs Actions
export async function getQuickSpecsAction(kategori_id?: string) {
  try {
    return await getQuickSpecs(kategori_id);
  } catch (error) {
    console.error("Error in getQuickSpecsAction:", error);
    throw error;
  }
}

export async function createQuickSpecAction(data: any) {
  try {
    await requireAdminOrManager();
    return await createQuickSpec(data);
  } catch (error) {
    console.error("Error in createQuickSpecAction:", error);
    throw error;
  }
}

export async function updateQuickSpecAction(id: string, data: any) {
  try {
    await requireAdminOrManager();
    return await updateQuickSpec(id, data);
  } catch (error) {
    console.error("Error in updateQuickSpecAction:", error);
    throw error;
  }
}

export async function deleteQuickSpecAction(id: string) {
  try {
    await requireAdminOrManager();
    return await deleteQuickSpec(id);
  } catch (error) {
    console.error("Error in deleteQuickSpecAction:", error);
    throw error;
  }
}

// Reorder Actions
export async function reorderCategoriesAction(
  updates: Array<{ id: string; urutan_tampilan: number }>
) {
  try {
    await requireAdminOrManager();
    return await reorderCategories(updates);
  } catch (error) {
    console.error("Error in reorderCategoriesAction:", error);
    throw error;
  }
}

export async function reorderSubcategoriesAction(
  updates: Array<{ id: string; urutan_tampilan: number }>
) {
  try {
    await requireAdminOrManager();
    return await reorderSubcategories(updates);
  } catch (error) {
    console.error("Error in reorderSubcategoriesAction:", error);
    throw error;
  }
}

export async function reorderUnitsAction(
  updates: Array<{ id: string; urutan_tampilan: number }>
) {
  try {
    await requireAdminOrManager();
    return await reorderUnits(updates);
  } catch (error) {
    console.error("Error in reorderUnitsAction:", error);
    throw error;
  }
}

export async function reorderQuickSpecsAction(
  updates: Array<{ id: string; urutan_tampilan: number }>
) {
  try {
    await requireAdminOrManager();
    return await reorderQuickSpecs(updates);
  } catch (error) {
    console.error("Error in reorderQuickSpecsAction:", error);
    throw error;
  }
}

// Finishing Options Actions
export async function getFinishingOptionsAction() {
  try {
    return await getFinishingOptions();
  } catch (error) {
    console.error("Error in getFinishingOptionsAction:", error);
    throw error;
  }
}

export async function createFinishingOptionAction(data: any) {
  try {
    await requireAdminOrManager();
    return await createFinishingOption(data);
  } catch (error) {
    console.error("Error in createFinishingOptionAction:", error);
    throw error;
  }
}

export async function updateFinishingOptionAction(id: string, data: any) {
  try {
    await requireAdminOrManager();
    return await updateFinishingOption(id, data);
  } catch (error) {
    console.error("Error in updateFinishingOptionAction:", error);
    throw error;
  }
}

export async function deleteFinishingOptionAction(id: string) {
  try {
    await requireAdminOrManager();
    return await deleteFinishingOption(id);
  } catch (error) {
    console.error("Error in deleteFinishingOptionAction:", error);
    throw error;
  }
}

export async function reorderFinishingOptionsAction(
  updates: Array<{ id: string; urutan_tampilan: number }>
) {
  try {
    await requireAdminOrManager();
    return await reorderFinishingOptions(updates);
  } catch (error) {
    console.error("Error in reorderFinishingOptionsAction:", error);
    throw error;
  }
}

// Sync Operations Actions
export async function startAutoSyncAction(intervalMinutes: number = 20) {
  try {
    await requireAdminOrManager();
    return startAutoSync(intervalMinutes);
  } catch (error) {
    console.error("Error in startAutoSyncAction:", error);
    throw error;
  }
}

export async function stopAutoSyncAction() {
  try {
    await requireAdminOrManager();
    return await stopAutoSync();
  } catch (error) {
    console.error("Error in stopAutoSyncAction:", error);
    throw error;
  }
}

export async function updateAutoSyncIntervalAction(intervalMs: number) {
  try {
    await requireAdminOrManager();
    return await updateAutoSyncInterval(intervalMs);
  } catch (error) {
    console.error("Error in updateAutoSyncIntervalAction:", error);
    throw error;
  }
}

export async function triggerManualSyncAction() {
  try {
    await requireAdminOrManager();
    return await triggerManualSync();
  } catch (error) {
    console.error("Error in triggerManualSyncAction:", error);
    throw error;
  }
}

export async function getSyncStatusAction() {
  try {
    return await getSyncStatus();
  } catch (error) {
    console.error("Error in getSyncStatusAction:", error);
    throw error;
  }
}

// Database Operations for Sync Status
import { db } from "@/lib/db-unified";

import {
  getShopSettings,
  updateShopSettings,
} from "@/lib/services/shop-settings-service";
import {
  importNsfpRange,
  listNsfpPool,
  getNextAvailableNsfp,
  cancelNsfp,
} from "@/lib/services/nsfp-service";

export async function getShopSettingsAction() {
  try {
    return await getShopSettings();
  } catch (error) {
    console.error("Error in getShopSettingsAction:", error);
    throw error;
  }
}

export async function updateShopSettingsAction(patch: any) {
  try {
    await requireAdminOrManager();
    return await updateShopSettings(patch);
  } catch (error) {
    console.error("Error in updateShopSettingsAction:", error);
    throw error;
  }
}

export async function getNomorUrutSettingsAction() {
  try {
    return await getShopSettings();
  } catch (error) {
    console.error("Error in getNomorUrutSettingsAction:", error);
    throw error;
  }
}

export async function updateNomorUrutSettingsAction(patch: {
  inv_prefix?: string;
  inv_format?: "PREFIX-DATE-SEQ" | "PREFIX-SEQ";
  inv_date_format?:
    | "YYYYMMDD"
    | "YYMMDD"
    | "DDMMYYYY"
    | "DDMMYY"
    | "YYYY-MM-DD"
    | "YYYY/MM/DD"
    | "YYYYMM"
    | "YYMM"
    | "MMYYYY"
    | "MMYY"
    | "DDMM"
    | "MMDD";
  inv_reset?: "daily" | "monthly" | "yearly" | "never";
  inv_padding?: number;
  inv_start_seq?: number;
  spk_prefix?: string;
  spk_format?: "PREFIX-DATE-SEQ" | "PREFIX-SEQ";
  spk_date_format?:
    | "YYYYMMDD"
    | "YYMMDD"
    | "DDMMYYYY"
    | "DDMMYY"
    | "YYYY-MM-DD"
    | "YYYY/MM/DD"
    | "YYYYMM"
    | "YYMM"
    | "MMYYYY"
    | "MMYY"
    | "DDMM"
    | "MMDD";
  spk_reset?: "daily" | "monthly" | "yearly" | "never";
  spk_padding?: number;
  spk_start_seq?: number;
}) {
  try {
    await requireAdminOrManager();
    return await updateShopSettings(patch);
  } catch (error) {
    console.error("Error in updateNomorUrutSettingsAction:", error);
    throw error;
  }
}

export async function importNsfpRangeAction(input: {
  tahun: string;
  kode_transaksi?: string;
  nomor_awal: number;
  nomor_akhir: number;
  catatan?: string | null;
}) {
  try {
    await requireAdminOrManager();
    return await importNsfpRange(input);
  } catch (error) {
    console.error("Error in importNsfpRangeAction:", error);
    throw error;
  }
}

export async function listNsfpPoolAction(filters: {
  status?: "TERSEDIA" | "TERPAKAI" | "BATAL";
  tahun?: string;
  limit?: number;
} = {}) {
  try {
    return await listNsfpPool(filters);
  } catch (error) {
    console.error("Error in listNsfpPoolAction:", error);
    throw error;
  }
}

export async function getNextAvailableNsfpAction(
  tahun?: string,
  kodeTransaksi?: string
) {
  try {
    return await getNextAvailableNsfp(tahun, kodeTransaksi);
  } catch (error) {
    console.error("Error in getNextAvailableNsfpAction:", error);
    throw error;
  }
}

export async function cancelNsfpAction(id: string, alasan: string) {
  try {
    await requireAdminOrManager();
    return await cancelNsfp(id, alasan);
  } catch (error) {
    console.error("Error in cancelNsfpAction:", error);
    throw error;
  }
}

export async function getPendingSyncCountAction() {
  try {
    return await db.getPendingSyncCount();
  } catch (error) {
    console.error("Error in getPendingSyncCountAction:", error);
    return 0;
  }
}

export async function syncToCloudAction() {
  try {
    await requireAdminOrManager();
    return await db.syncToCloud();
  } catch (error) {
    console.error("Error in syncToCloudAction:", error);
    throw error;
  }
}

export async function processOfflineQueueAction() {
  try {
    await requireAdminOrManager();
    return await db.processOfflineQueue();
  } catch (error) {
    console.error("Error in processOfflineQueueAction:", error);
    throw error;
  }
}
