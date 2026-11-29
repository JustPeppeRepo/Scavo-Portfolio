import {
  getCachedGoogleReviews,
  isGoogleReviewsConfigured,
} from "@/lib/data/google-reviews";
import { AdminGoogleReviewsRefresh } from "@/components/admin/admin-google-reviews-refresh";

export async function AdminGoogleReviews() {
  if (!isGoogleReviewsConfigured()) {
    return (
      <section
        className="rounded-xl border border-dashed border-border bg-surface px-4 py-3 text-sm text-muted"
        aria-label="Recensioni Google"
      >
        Configura <code className="text-xs">GOOGLE_PLACES_API_KEY</code> e{" "}
        <code className="text-xs">GOOGLE_PLACES_ID</code> nel file{" "}
        <code className="text-xs">.env</code> per mostrare le recensioni in
        homepage.
      </section>
    );
  }

  let reviewsCount = 0;
  let averageRating: number | null = null;
  let error: string | null = null;

  try {
    const data = await getCachedGoogleReviews();
    reviewsCount = data.reviews.length;
    averageRating = data.averageRating;
  } catch {
    error = "Impossibile leggere le recensioni Google. Verifica API key e place ID.";
  }

  if (error) {
    return (
      <section
        className="rounded-xl border border-dashed border-border bg-surface px-4 py-3 text-sm text-muted"
        aria-label="Recensioni Google"
      >
        {error}
      </section>
    );
  }

  return (
    <section
      className="rounded-xl border border-border bg-surface px-4 py-4"
      aria-label="Recensioni Google"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            Recensioni Google
          </p>
          <p className="font-medium">
            {reviewsCount} {reviewsCount === 1 ? "recensione" : "recensioni"}{" "}
            in homepage
            {averageRating != null ? (
              <span className="text-muted">
                {" "}
                · media {averageRating.toFixed(1)}
              </span>
            ) : null}
          </p>
        </div>
        <AdminGoogleReviewsRefresh />
      </div>
      <p className="mt-2 text-xs text-muted">
        Dati in cache 24 ore — usa Aggiorna dopo nuove recensioni su Google.
      </p>
    </section>
  );
}
