"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import type { CategoryShowcaseItem } from "@/lib/categories";
import { viewportRevealProps } from "@/components/reveal";

export function CategoryShowcase({ items }: { items: CategoryShowcaseItem[] }) {
  if (items.length === 0) return null;

  return (
    <section className="px-5 pb-20 sm:px-8 md:px-12 md:pb-32">
      <motion.div
        className="mb-12 md:mb-24"
        {...viewportRevealProps({ y: 30 })}
      >
        <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
          Selected cases
        </p>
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

  return (
    <motion.article
      className={`grid items-end gap-6 sm:gap-8 md:grid-cols-12 md:gap-10 ${
        index > 0 ? "mt-16 sm:mt-20 md:mt-32 lg:mt-40" : ""
      }`}
      {...viewportRevealProps({ y: 50 })}
    >
      <div
        className={`md:col-span-7 ${
          reversed ? "md:col-start-6 lg:col-start-5" : ""
        } ${index % 2 === 0 ? "md:mr-auto md:w-full" : "md:ml-auto md:w-[92%] lg:w-[88%]"}`}
      >
        <Link
          href={item.href}
          className="group relative block aspect-[4/5] overflow-hidden md:aspect-[5/6]"
        >
          <Image
            src={item.coverUrl}
            alt={`${item.name} — Simona Scavo`}
            fill
            sizes="(max-width: 768px) 100vw, 55vw"
            priority={index === 0}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>
      </div>

      <div
        className={`flex flex-col justify-end md:col-span-4 md:pb-4 ${
          reversed
            ? "md:col-start-1 md:row-start-1 md:-translate-y-6 lg:-translate-y-10"
            : "md:col-start-9 md:translate-y-10 lg:col-start-8 lg:translate-y-16"
        }`}
      >
        <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
          {String(index + 1).padStart(2, "0")}
        </p>
        <h3 className="mt-3 font-display text-3xl leading-none sm:mt-4 sm:text-4xl md:text-6xl lg:text-7xl">
          <Link href={item.href} className="transition-colors hover:text-accent">
            {item.name}
          </Link>
        </h3>
        <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted sm:mt-6 md:text-base">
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
    </motion.article>
  );
}
