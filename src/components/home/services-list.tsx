"use client";

import Link from "next/link";
import { SafeImage } from "@/components/layout/SafeImage";
import { motion } from "motion/react";
import {
  DescriptionFlexStrip,
  DescriptionLead,
} from "@/components/servizi/description-sections";
import type { CategoryServiceItem } from "@/lib/data/categories";
import { TITOLETTO_CLASS } from "@/lib/data/rich-text";
import { viewportRevealProps } from "@/components/animation/reveal";

export function ServicesList({ items }: { items: CategoryServiceItem[] }) {
  if (items.length === 0) {
    return (
      <section className="px-5 pb-20 sm:px-8 md:px-12 md:pb-32">
        <motion.p
          className="text-sm text-muted"
          {...viewportRevealProps({ y: 16 })}
        >
          Nessun servizio disponibile al momento.
        </motion.p>
      </section>
    );
  }

  return (
    <section className="px-5 pb-20 sm:px-8 md:px-12 md:pb-32">
      <motion.div
        className="mb-12 md:mb-20"
        {...viewportRevealProps({ y: 16 })}
      >
        <p className={TITOLETTO_CLASS}>
          Categorie
        </p>
      </motion.div>

      <div className="flex flex-col gap-16 sm:gap-20 md:gap-28">
        {items.map((item, index) => (
          <ServiceRow key={item.slug} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}

function ServiceRow({
  item,
  index,
}: {
  item: CategoryServiceItem;
  index: number;
}) {
  const reversed = index % 2 === 1;
  const [leadSection, ...restSections] = item.pageSections;
  const leadIsRedundant =
    leadSection &&
    !leadSection.title &&
    leadSection.body.trim() === item.description.trim();

  return (
    <div className="flex flex-col gap-0">
      <article
        className={`grid items-start gap-6 sm:gap-8 md:grid-cols-12 md:gap-10 ${
          index > 0 ? "mt-0" : ""
        }`}
      >
        <motion.div
          className={`w-full md:col-span-4 lg:col-span-3 xl:max-w-[380px] ${
            reversed ? "md:col-start-9 lg:col-start-10" : ""
          }`}
          {...viewportRevealProps({ y: 24 })}
        >
          <Link
            href={item.href}
            className="group relative block aspect-[4/5] overflow-hidden md:aspect-[5/6]"
          >
            <SafeImage
              src={item.coverUrl}
              alt={`${item.name} — Simona Scavo`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 28vw"
              priority={index === 0}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </Link>
        </motion.div>

        <motion.div
          className={`flex flex-col md:col-span-6 md:pt-4 lg:col-span-5 ${
            reversed ? "md:col-start-1 md:row-start-1" : "md:col-start-6 lg:col-start-5"
          }`}
          {...viewportRevealProps({ y: 24, delay: 0.12 })}
        >
          <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
            {String(index + 1).padStart(2, "0")}
          </p>
          <h2 className="mt-3 font-display text-3xl leading-none sm:text-4xl md:text-5xl lg:text-6xl">
            <Link href={item.href} className="transition-colors hover:text-accent">
              {item.name}
            </Link>
          </h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
            {item.description}
          </p>
          {leadSection && !leadIsRedundant ? (
            <DescriptionLead section={leadSection} className="mt-4" />
          ) : null}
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
        </motion.div>
      </article>

      {restSections.length > 0 ? (
        <div className="mt-10 md:mt-14">
          <DescriptionFlexStrip sections={restSections} />
        </div>
      ) : null}
    </div>
  );
}
