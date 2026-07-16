"use server";

import { updateTag } from "next/cache";
import { GOOGLE_REVIEWS_CACHE_TAG } from "@/lib/google-reviews";

export async function refreshGoogleReviewsCache(): Promise<void> {
  updateTag(GOOGLE_REVIEWS_CACHE_TAG);
}
