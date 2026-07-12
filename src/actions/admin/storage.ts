"use server";

import { updateTag } from "next/cache";
import { R2_USAGE_CACHE_TAG } from "@/lib/storage/usage";

export async function refreshStorageUsageCache(): Promise<void> {
  updateTag(R2_USAGE_CACHE_TAG);
}
