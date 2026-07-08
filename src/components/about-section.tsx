"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { EASE } from "@/components/reveal";

function PortraitFrame() {
  return (
    <div className="relative mx-auto w-full max-w-[280px] sm:max-w-[320px] md:max-w-none">
      {/* Offset gold frame */}
      <div
        className="pointer-events-none absolute -right-3 -top-3 h-full w-full border border-accent/40 sm:-right-4 sm:-top-4"
        aria-hidden
      />

      {/* Corner ornaments */}
      <svg
        className="pointer-events-none absolute -left-2 -top-2 h-8 w-8 text-accent sm:-left-3 sm:-top-3 sm:h-10 sm:w-10"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden
      >
        <path
          d="M2 14V2h12M2 2l16 16"
          stroke="currentColor"
          strokeWidth="0.75"
        />
      </svg>
      <svg
        className="pointer-events-none absolute -bottom-2 -right-2 h-8 w-8 text-accent sm:-bottom-3 sm:-right-3 sm:h-10 sm:w-10"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden
      >
        <path
          d="M38 26v12H26M38 38L22 22"
          stroke="currentColor"
          strokeWidth="0.75"
        />
      </svg>

      <div className="relative overflow-hidden border border-accent/60 bg-surface">
        <div className="relative aspect-[3/4] w-full">
          <Image
            src="/images/about-portrait-placeholder.jpg"
            alt="Simona Scavo — ritratto"
            fill
            sizes="(max-width: 768px) 280px, 360px"
            className="object-cover object-[center_12%]"
            priority={false}
          />
        </div>

        {/* Subtle inner gold line */}
        <div
          className="pointer-events-none absolute inset-3 border border-accent/25 sm:inset-4"
          aria-hidden
        />
      </div>

      {/* Decorative accent line */}
      <div
        className="pointer-events-none absolute -bottom-6 left-1/2 h-px w-16 -translate-x-1/2 bg-gradient-to-r from-transparent via-accent to-transparent sm:-bottom-8 sm:w-24"
        aria-hidden
      />
    </div>
  );
}

export function AboutSection() {
  return (
    <section
      id="about"
      className="px-5 py-20 sm:px-8 md:px-12 md:py-32"
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-8 lg:gap-12">
        <motion.div
          className="md:col-span-5"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: EASE }}
        >
          <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
            Ciao. Sono Simona
          </p>
          <div className="mt-6 sm:mt-8">
            <PortraitFrame />
          </div>
        </motion.div>

        <motion.div
          className="flex flex-col justify-end md:col-span-7"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, delay: 0.15, ease: EASE }}
        >
          <p className="text-base leading-relaxed text-muted md:text-lg">
            Uso la mia passione e le mie competenze per creare immagini che
            raccontano moda, volti e storie. Lavoro con brand, agenzie e
            creativi per dare forma a visioni editoriali e campagne visive
            d&apos;impatto.
          </p>
          <p className="mt-5 text-base leading-relaxed text-muted sm:mt-6 md:text-lg">
            Tra Milano e Catania, unisco ricerca estetica e sensibilità
            narrativa: ogni scatto è pensato per emozionare, non solo per
            documentare.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
