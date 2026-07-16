"use client";

import Link from "next/link";
import { SafeImage } from "@/components/SafeImage";
import { motion } from "motion/react";
import type { CategoryShowcaseItem } from "@/lib/categories";
import type { GoogleReviewsData } from "@/lib/google-reviews";
import { GoogleReviews } from "@/components/google-reviews";
import { viewportRevealProps } from "@/components/reveal";

export function CategoryShowcase({
  items,
  reviews,
}: {
  items: CategoryShowcaseItem[];
  reviews: GoogleReviewsData;
}) {
  if (items.length === 0) return null;

  return (
    <section className="px-5 pb-20 sm:px-8 md:px-12 md:pb-32">
      <GoogleReviews data={reviews} />

      <motion.div
        className="mb-12 md:mb-16"
        {...viewportRevealProps({ y: 30 })}
      >
        <h2 className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
          <Link href="/servizi" className="transition-colors hover:text-accent">
            Servizi
          </Link>
        </h2>
      </motion.div>

      <div className="flex flex-col">
        {items.map((item, index) => (
          <CaseRow key={item.slug} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}

function CaseRow({
  item,
  index,
}: {
  item: CategoryShowcaseItem;
  index: number;
}) {
  const reversed = index % 2 === 1;
  const rowAlignments = ["md:mr-auto", "md:mx-auto", "md:ml-auto"] as const;
  const rowAlignment = rowAlignments[index % rowAlignments.length];

  return (
    <motion.article
      className={index > 0 ? "mt-20 sm:mt-28 md:mt-36 lg:mt-44" : ""}
      {...viewportRevealProps({ y: 50 })}
    >
      <div
        className={`flex w-full max-w-4xl flex-col gap-8 lg:max-w-5xl ${rowAlignment} ${
          reversed ? "md:flex-row-reverse" : "md:flex-row"
        } md:items-center md:gap-10 lg:gap-14`}
      >
        <div className="w-full md:w-[58%] md:shrink-0 lg:w-[56%]">
          <Link
            href={item.href}
            className="group relative block aspect-4/3 overflow-hidden md:aspect-3/2"
          >
            <SafeImage
              src={item.coverUrl}
              alt={`${item.name} — Simona Scavo`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 45vw, 38vw"
              priority={index === 0}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </Link>
        </div>

        <div className="flex w-full flex-col md:w-[34%] md:shrink-0 lg:w-[32%]">
          <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
            {String(index + 1).padStart(2, "0")}
          </p>
          <h3 className="mt-3 font-display text-3xl leading-none sm:mt-4 sm:text-4xl md:text-5xl lg:text-6xl">
            <Link href={item.href} className="transition-colors hover:text-accent">
              {item.name}
            </Link>
          </h3>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted sm:mt-6 md:text-base">
            {item.description}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:mt-8">
            <Link
              href={item.href}
              className="inline-block w-fit border-b border-accent pb-1 text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent sm:tracking-[0.3em]"
            >
              Scopri di più →
            </Link>
            <Link
              href={item.galleryHref}
              className="inline-block w-fit text-xs uppercase tracking-[0.25em] text-muted/80 transition-colors hover:text-accent sm:tracking-[0.3em]"
            >
              Vedi portfolio →
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
