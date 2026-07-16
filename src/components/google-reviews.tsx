"use client";

import { motion } from "motion/react";
import type { GoogleReview, GoogleReviewsData } from "@/lib/google-reviews";
import { TITOLETTO_CLASS } from "@/lib/rich-text";
import { viewportRevealProps } from "@/components/reveal";

function StarRating({ rating }: { rating: number }) {
  return (
    <div
      className="flex gap-0.5 text-accent"
      role="img"
      aria-label={`${rating} su 5 stelle`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <svg
          key={index}
          width="14"
          height="14"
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

function ReviewCard({ review, index }: { review: GoogleReview; index: number }) {
  return (
    <motion.article
      className="flex h-full min-w-[min(100%,280px)] flex-col border border-accent/30 bg-surface p-5 sm:min-w-[300px] sm:p-6"
      {...viewportRevealProps({ y: 30, delay: index * 0.08 })}
    >
      <StarRating rating={review.rating} />
      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted sm:text-base">
        &ldquo;{review.text}&rdquo;
      </blockquote>
      <footer className="mt-5 border-t border-accent/20 pt-4">
        <p className="font-display text-base italic text-foreground">
          {review.authorName}
        </p>
        {review.relativeTimeDescription ? (
          <p className="mt-1 text-xs text-muted/80">
            {review.relativeTimeDescription}
          </p>
        ) : null}
      </footer>
    </motion.article>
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

      <div className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:gap-5 sm:px-8 md:-mx-12 md:px-12 [scrollbar-width:thin]">
        {data.reviews.map((review, index) => (
          <ReviewCard key={`${review.authorName}-${index}`} review={review} index={index} />
        ))}
      </div>
    </div>
  );
}
