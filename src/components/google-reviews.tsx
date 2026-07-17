"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { GoogleReview, GoogleReviewsData } from "@/lib/google-reviews";
import { TITOLETTO_CLASS } from "@/lib/rich-text";
import { viewportRevealProps } from "@/components/reveal";

function StarRating({ rating }: { rating: number }) {
  return (
    <div
      className="flex shrink-0 gap-0.5 text-accent"
      role="img"
      aria-label={`${rating} su 5 stelle`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <svg
          key={index}
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill={index < rating ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.25"
          aria-hidden
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

function AuthorAvatar({ name, photoUri }: { name: string; photoUri: string | null }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const photoHost = (() => {
    if (!photoUri) return null;
    try {
      return new URL(photoUri).hostname;
    } catch {
      return "invalid-url";
    }
  })();

  if (photoUri && !failed) {
    return (
      <img
        src={photoUri}
        alt=""
        width={40}
        height={40}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => {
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
              hypothesisId: "H3",
              location: "google-reviews.tsx:AuthorAvatar:onLoad",
              message: "avatar image loaded",
              data: { photoHost, failed: false },
              timestamp: Date.now(),
            }),
          }).catch(() => {});
          // #endregion
        }}
        onError={() => {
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
              hypothesisId: "H1-H3",
              location: "google-reviews.tsx:AuthorAvatar:onError",
              message: "avatar image failed (likely CSP)",
              data: { photoHost, failed: true },
              timestamp: Date.now(),
            }),
          }).catch(() => {});
          // #endregion
          setFailed(true);
        }}
        className="h-10 w-10 shrink-0 rounded-full object-cover"
      />
    );
  }

  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-border text-xs font-medium text-muted"
      aria-hidden
    >
      {initials || "?"}
    </div>
  );
}

function ReviewCard({
  review,
  placeMapsUri,
}: {
  review: GoogleReview;
  placeMapsUri: string | null;
}) {
  const mapsHref = review.googleMapsUri ?? placeMapsUri;

  return (
    <article className="flex h-[240px] w-[240px] shrink-0 flex-col border border-accent/30 bg-surface p-4">
      <StarRating rating={review.rating} />

      <blockquote className="mt-3 min-h-0 flex-1 overflow-hidden text-sm leading-snug text-muted">
        <p className="line-clamp-5">&ldquo;{review.text}&rdquo;</p>
      </blockquote>

      {mapsHref ? (
        <a
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 shrink-0 text-[0.65rem] uppercase tracking-[0.2em] text-muted transition-colors hover:text-accent"
        >
          Leggi tutto su Google →
        </a>
      ) : null}

      <footer className="mt-3 flex shrink-0 items-center gap-3 border-t border-accent/20 pt-3">
        <AuthorAvatar name={review.authorName} photoUri={review.authorPhotoUri} />
        <div className="min-w-0">
          <p className="truncate font-display text-sm italic text-foreground">
            {review.authorName}
          </p>
          {review.relativeTimeDescription ? (
            <p className="truncate text-xs text-muted/80">
              {review.relativeTimeDescription}
            </p>
          ) : null}
        </div>
      </footer>
    </article>
  );
}

export function GoogleReviews({ data }: { data: GoogleReviewsData }) {
  if (data.reviews.length === 0) return null;

  const mapsHref = data.googleMapsUri ?? undefined;

  return (
    <div className="mb-16 md:mb-20">
      <motion.div
        className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10"
        {...viewportRevealProps({ y: 30 })}
      >
        <div>
          <p className={TITOLETTO_CLASS}>Recensioni</p>
          {data.averageRating != null && data.totalReviews != null ? (
            <p className="mt-3 text-sm text-muted">
              <span className="font-medium text-foreground">
                {data.averageRating.toFixed(1)}
              </span>{" "}
              su Google
              {data.totalReviews > 0 ? (
                <span> · {data.totalReviews} recensioni</span>
              ) : null}
            </p>
          ) : null}
        </div>
        {mapsHref ? (
          <a
            href={mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent sm:tracking-[0.3em]"
          >
            Vedi su Google →
          </a>
        ) : null}
      </motion.div>

      <div
        className="-mx-5 overflow-hidden sm:-mx-8 md:-mx-12"
        aria-label="Recensioni Google in scorrimento"
      >
        <div className="animate-marquee-reverse flex w-max gap-4 py-2 sm:gap-5">
          {[...data.reviews, ...data.reviews].map((review, index) => (
            <ReviewCard
              key={`${review.authorName}-${index}`}
              review={review}
              placeMapsUri={data.googleMapsUri}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
