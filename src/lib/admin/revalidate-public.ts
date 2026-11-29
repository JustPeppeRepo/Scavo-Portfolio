import { revalidatePath, revalidateTag } from "next/cache";
import { CATEGORIES_CACHE_TAG } from "@/lib/data/categories";

type RevalidateOptions = {
  slug?: string;
  previousSlug?: string;
  includeAdmin?: boolean;
};

/** Revalida le pagine pubbliche senza far fallire le mutazioni admin. */
export function safeRevalidatePublicPaths(options?: RevalidateOptions): void {
  try {
    revalidateTag(CATEGORIES_CACHE_TAG, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/servizi");
    revalidatePath("/portfolio", "layout");
    if (options?.includeAdmin) revalidatePath("/admin");
    if (options?.slug) revalidatePath(`/portfolio/${options.slug}`);
    if (
      options?.previousSlug &&
      options.previousSlug !== options.slug
    ) {
      revalidatePath(`/portfolio/${options.previousSlug}`);
    }
  } catch (error) {
    console.error("[safeRevalidatePublicPaths]", error);
  }
}
