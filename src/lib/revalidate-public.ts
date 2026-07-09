import { revalidatePath } from "next/cache";

type RevalidateOptions = {
  slug?: string;
  previousSlug?: string;
  includeAdmin?: boolean;
};

/** Revalida le pagine pubbliche senza far fallire le mutazioni admin. */
export function safeRevalidatePublicPaths(options?: RevalidateOptions): void {
  try {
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
