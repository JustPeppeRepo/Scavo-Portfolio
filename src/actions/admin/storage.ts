"use server";

import { updateTag } from "next/cache";
import { getAdminSession } from "@/lib/admin/session";
import {
  R2_USAGE_CACHE_TAG,
  syncStorageUsageFromR2,
} from "@/lib/storage/usage";

export type StorageSyncState = {
  error?: string;
};

export async function refreshStorageUsageCache(): Promise<StorageSyncState> {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sessione non valida." };
  }

  try {
    await syncStorageUsageFromR2();
    updateTag(R2_USAGE_CACHE_TAG);
    return {};
  } catch (error) {
    console.error("[storage] sync from R2 failed:", error);
    return { error: "Sincronizzazione R2 fallita. Riprova tra poco." };
  }
}
