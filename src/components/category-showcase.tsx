"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import type { CategoryGroup } from "@/lib/photos";
import { EASE } from "@/components/reveal";

const CATEGORY_COPY: Record<string, string> = {
  Ritratti:
    "Volti e identità catturati con luce naturale e intensità narrativa.",
  Moda: "Campagne, lookbook e editoriale moda tra estetica e movimento.",
  Editoriale: "Storie visive e narrazioni per brand e pubblicazioni.",
};

export function CategoryShowcase({ groups }: { groups: CategoryGroup[] }) {
  if (groups.length === 0) return null;

  return (
    <section className="px-5 pb-20 sm:px-8 md:px-12 md:pb-32">
      <motion.div
        className="mb-12 md:mb-24"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
          Selected cases
        </p>
      </motion.div>

      <div className="flex flex-col">
        {groups.map((group, index) => (
          <CaseRow key={group.categoria} group={group} index={index} />
        ))}
      </div>
    </section>
  );
}

function CaseRow({
  group,
  index,
}: {
  group: CategoryGroup;
  index: number;
}) {
  const featured = group.photos[0];
  if (!featured) return null;

  const href = `/portfolio?categoria=${encodeURIComponent(group.categoria)}`;
  const reversed = index % 2 === 1;
  const description =
    CATEGORY_COPY[group.categoria] ??
    `${group.photos.length} ${group.photos.length === 1 ? "fotografia" : "fotografie"} in portfolio.`;

  return (
    <motion.article
      className={`grid items-end gap-6 sm:gap-8 md:grid-cols-12 md:gap-10 ${
        index > 0 ? "mt-16 sm:mt-20 md:mt-32 lg:mt-40" : ""
      }`}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1, ease: EASE }}
    >
      <div
        className={`md:col-span-7 ${
          reversed ? "md:col-start-6 lg:col-start-5" : ""
        } ${index % 2 === 0 ? "md:mr-auto md:w-full" : "md:ml-auto md:w-[92%] lg:w-[88%]"}`}
      >
        <Link
          href={href}
          className="group relative block aspect-[4/5] overflow-hidden md:aspect-[5/6]"
        >
          <Image
            src={featured.foto_web}
            alt={`${group.categoria} — Simona Scavo`}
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
          {group.categoria}
        </h3>
        <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted sm:mt-6 md:text-base">
          {description}
        </p>
        <Link
          href={href}
          className="mt-6 inline-block w-fit border-b border-accent pb-1 text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent sm:mt-8 sm:tracking-[0.3em]"
        >
          Vedi portfolio →
        </Link>
      </div>
    </motion.article>
  );
}
