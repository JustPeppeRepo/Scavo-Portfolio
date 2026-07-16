import { unstable_cache } from "next/cache";
import { z } from "zod";
import { env } from "@/lib/env";

export const GOOGLE_REVIEWS_CACHE_TAG = "google-reviews";

const REVIEWS_CACHE_SECONDS = 86_400;

const googleReviewSchema = z.object({
  rating: z.number().optional(),
  text: z
    .object({
      text: z.string(),
    })
    .optional(),
  authorAttribution: z
    .object({
      displayName: z.string(),
    })
    .optional(),
  relativePublishTimeDescription: z.string().optional(),
});

const googlePlaceDetailsSchema = z.object({
  reviews: z.array(googleReviewSchema).optional(),
  rating: z.number().optional(),
  userRatingCount: z.number().int().nonnegative().optional(),
  googleMapsUri: z.string().url().optional(),
});

export type GoogleReview = {
  authorName: string;
  rating: number;
  text: string;
  relativeTimeDescription: string;
};

export type GoogleReviewsData = {
  reviews: GoogleReview[];
  averageRating: number | null;
  totalReviews: number | null;
  googleMapsUri: string | null;
};

const EMPTY_REVIEWS: GoogleReviewsData = {
  reviews: [],
  averageRating: null,
  totalReviews: null,
  googleMapsUri: null,
};

function mapReview(
  raw: z.infer<typeof googleReviewSchema>
): GoogleReview | null {
  const text = raw.text?.text?.trim();
  const authorName = raw.authorAttribution?.displayName?.trim();
  const rating = raw.rating;

  if (!text || !authorName || rating == null) return null;

  return {
    authorName,
    rating: Math.round(rating),
    text,
    relativeTimeDescription: raw.relativePublishTimeDescription ?? "",
  };
}

async function fetchGoogleReviewsFromApi(): Promise<GoogleReviewsData> {
  const apiKey = env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = env.GOOGLE_PLACES_ID?.trim();

  if (!apiKey || !placeId) return EMPTY_REVIEWS;

  const response = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "reviews,rating,userRatingCount,googleMapsUri",
      },
    }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error(
      "[fetchGoogleReviews]",
      response.status,
      response.statusText,
      detail
    );
    return EMPTY_REVIEWS;
  }

  const json: unknown = await response.json();
  const parsed = googlePlaceDetailsSchema.safeParse(json);

  if (!parsed.success) {
    console.error("[fetchGoogleReviews] invalid response", parsed.error);
    return EMPTY_REVIEWS;
  }

  const reviews = (parsed.data.reviews ?? [])
    .map(mapReview)
    .filter((review): review is GoogleReview => review !== null);

  return {
    reviews,
    averageRating: parsed.data.rating ?? null,
    totalReviews: parsed.data.userRatingCount ?? null,
    googleMapsUri: parsed.data.googleMapsUri ?? null,
  };
}

export function isGoogleReviewsConfigured(): boolean {
  return Boolean(
    env.GOOGLE_PLACES_API_KEY?.trim() && env.GOOGLE_PLACES_ID?.trim()
  );
}

/** Recensioni Google con cache 24h; tag `google-reviews` per invalidazione admin. */
export async function getCachedGoogleReviews(): Promise<GoogleReviewsData> {
  const placeId = env.GOOGLE_PLACES_ID?.trim();
  if (!isGoogleReviewsConfigured() || !placeId) return EMPTY_REVIEWS;

  return unstable_cache(
    fetchGoogleReviewsFromApi,
    ["google-reviews-v1", placeId],
    { revalidate: REVIEWS_CACHE_SECONDS, tags: [GOOGLE_REVIEWS_CACHE_TAG] }
  )();
}
