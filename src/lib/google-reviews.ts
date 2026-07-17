import { unstable_cache } from "next/cache";
import { z } from "zod";
import { env } from "@/lib/env";

export const GOOGLE_REVIEWS_CACHE_TAG = "google-reviews";

const REVIEWS_CACHE_SECONDS = 86_400;
const REVIEWS_LANGUAGE_CODE = "it";
/** Hard limit Google Places API (New): max 5 recensioni per richiesta. */
const MAX_REVIEWS_PER_REQUEST = 5;

const localizedTextSchema = z.object({
  text: z.string(),
  languageCode: z.string().optional(),
});

const googleReviewSchema = z.object({
  name: z.string().optional(),
  rating: z.number().optional(),
  text: localizedTextSchema.optional(),
  originalText: localizedTextSchema.optional(),
  authorAttribution: z
    .object({
      displayName: z.string(),
      photoUri: z.string().url().optional(),
    })
    .optional(),
  relativePublishTimeDescription: z.string().optional(),
  googleMapsUri: z.string().url().optional(),
});

const googlePlaceDetailsSchema = z.object({
  reviews: z.array(googleReviewSchema).optional(),
  rating: z.number().optional(),
  userRatingCount: z.number().int().nonnegative().optional(),
  googleMapsUri: z.string().url().optional(),
});

export type GoogleReview = {
  authorName: string;
  authorPhotoUri: string | null;
  rating: number;
  text: string;
  relativeTimeDescription: string;
  googleMapsUri: string | null;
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
  raw: z.infer<typeof googleReviewSchema>,
  fallbackMapsUri: string | null
): GoogleReview | null {
  const text = (raw.originalText?.text ?? raw.text?.text)?.trim();
  const authorName = raw.authorAttribution?.displayName?.trim();
  const rating = raw.rating;

  if (!text || !authorName || rating == null) return null;

  return {
    authorName,
    authorPhotoUri: raw.authorAttribution?.photoUri?.trim() ?? null,
    rating: Math.round(rating),
    text,
    relativeTimeDescription: raw.relativePublishTimeDescription ?? "",
    googleMapsUri: raw.googleMapsUri ?? fallbackMapsUri,
  };
}

async function fetchGoogleReviewsFromApi(): Promise<GoogleReviewsData> {
  const apiKey = env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = env.GOOGLE_PLACES_ID?.trim();

  if (!apiKey || !placeId) return EMPTY_REVIEWS;

  const url = new URL(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`
  );
  url.searchParams.set("languageCode", REVIEWS_LANGUAGE_CODE);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "reviews,rating,userRatingCount,googleMapsUri",
    },
  });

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

  const mapsUri = parsed.data.googleMapsUri ?? null;
  const reviews = (parsed.data.reviews ?? [])
    .map((raw) => mapReview(raw, mapsUri))
    .filter((review): review is GoogleReview => review !== null)
    .slice(0, MAX_REVIEWS_PER_REQUEST);

  const photoHosts = [
    ...new Set(
      reviews
        .map((r) => {
          if (!r.authorPhotoUri) return null;
          try {
            return new URL(r.authorPhotoUri).hostname;
          } catch {
            return "invalid-url";
          }
        })
        .filter((h): h is string => Boolean(h))
    ),
  ];

  // #region agent log
  fetch("http://127.0.0.1:7524/ingest/19521400-b3b8-46fd-9f72-331e5eaf164b", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Debug-Session-Id": "22a708",
    },
    body: JSON.stringify({
      sessionId: "22a708",
      runId: "csp-pre-fix",
      hypothesisId: "H1-H2",
      location: "google-reviews.ts:fetchGoogleReviewsFromApi",
      message: "review photo hostnames from API",
      data: {
        reviewCount: reviews.length,
        photoCount: reviews.filter((r) => r.authorPhotoUri).length,
        photoHosts,
      },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion

  // #region agent log
  fetch("http://127.0.0.1:7524/ingest/19521400-b3b8-46fd-9f72-331e5eaf164b", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Debug-Session-Id": "22a708",
    },
    body: JSON.stringify({
      sessionId: "22a708",
      runId: "post-fix",
      hypothesisId: "H4-H5",
      location: "google-reviews.ts:fetchGoogleReviewsFromApi",
      message: "new API only fetch result",
      data: {
        reviewCount: reviews.length,
        legacyCall: false,
        hasMapsUri: Boolean(mapsUri),
      },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion

  return {
    reviews,
    averageRating: parsed.data.rating ?? null,
    totalReviews: parsed.data.userRatingCount ?? null,
    googleMapsUri: mapsUri,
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
    ["google-reviews-v4", placeId, REVIEWS_LANGUAGE_CODE],
    { revalidate: REVIEWS_CACHE_SECONDS, tags: [GOOGLE_REVIEWS_CACHE_TAG] }
  )();
}
