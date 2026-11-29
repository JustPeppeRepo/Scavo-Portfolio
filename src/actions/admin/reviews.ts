"use server";

import { updateTag } from "next/cache";
import { getAdminSession } from "@/lib/admin/session";
import { GOOGLE_REVIEWS_CACHE_TAG } from "@/lib/data/google-reviews";

export type ReviewsActionState = {
  error?: string;
};

export async function refreshGoogleReviewsCache(): Promise<ReviewsActionState> {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sessione non valida. Effettua di nuovo il login." };
  }

  updateTag(GOOGLE_REVIEWS_CACHE_TAG);
  return {};
}
