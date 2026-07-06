"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { SiteNav } from "@/components/site-nav";
import { Reveal } from "@/components/reveal";

const sectionPadding = "px-5 py-8 sm:px-8 md:px-12 md:py-10";

export function HomeHero() {
  return (
    <header
      className={`relative flex min-h-svh flex-col justify-between ${sectionPadding}`}
    >
      <SiteNav />

      <div className="mt-12 sm:mt-16">
        <h1 className="font-display text-[clamp(2.75rem,15vw,9rem)] leading-[0.9] tracking-tight">
          <Reveal delay={0.2}>Fotografa</Reveal>
          <Reveal delay={0.35} className="text-right italic text-accent">
            Creativa
          </Reveal>
        </h1>

        <div className="mt-8 flex flex-col gap-6 sm:mt-10 md:mt-14 md:flex-row md:items-end md:justify-between">
          <Reveal delay={0.6}>
            <p className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
              Moda, ritratti, editoriale — racconto identità e storie attraverso
              immagini d&apos;impatto, tra ricerca visiva e istinto.
            </p>
          </Reveal>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
          >
            <Link
              href="#about"
              className="text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent sm:tracking-[0.3em]"
            >
              Scorri — Chi sono ↓
            </Link>
          </motion.div>
        </div>
      </div>

      <motion.div
        className="pointer-events-none mt-8 select-none overflow-hidden whitespace-nowrap border-y border-border py-3 sm:mt-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.6 }}
        aria-hidden
      >
        <div className="animate-marquee inline-block">
          {Array.from({ length: 2 }).map((_, i) => (
            <span
              key={i}
              className="text-[0.65rem] uppercase tracking-[0.35em] text-muted/50 sm:text-xs sm:tracking-[0.4em]"
            >
              Contattami — Contattami — Contattami — Contattami — Contattami
              —&nbsp;
              Contattami — Contattami — Contattami — Contattami — Contattami
              —&nbsp;
            </span>
          ))}
        </div>
      </motion.div>
    </header>
  );
}

export function PortfolioHero() {
  return (
    <header
      className={`relative flex min-h-svh flex-col justify-between ${sectionPadding}`}
    >
      <SiteNav />

      <div className="mt-12 sm:mt-16">
        <h1 className="font-display text-[clamp(2.75rem,15vw,9rem)] leading-[0.9] tracking-tight">
          <Reveal delay={0.2}>Selected</Reveal>
          <Reveal delay={0.35} className="text-right italic text-accent">
            Works
          </Reveal>
        </h1>

        <div className="mt-8 flex flex-col gap-6 sm:mt-10 md:mt-14 md:flex-row md:items-end md:justify-between">
          <Reveal delay={0.6}>
            <p className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
              Una selezione di lavori tra moda, ritratti ed editoriali —
              ogni immagine è un racconto visivo.
            </p>
          </Reveal>
          <motion.a
            href="#portfolio"
            className="text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent sm:tracking-[0.3em]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
          >
            Scorri — Gallery ↓
          </motion.a>
        </div>
      </div>

      <motion.div
        className="pointer-events-none mt-8 select-none overflow-hidden whitespace-nowrap border-y border-border py-3 sm:mt-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.6 }}
        aria-hidden
      >
        <div className="animate-marquee inline-block">
          {Array.from({ length: 2 }).map((_, i) => (
            <span
              key={i}
              className="text-[0.65rem] uppercase tracking-[0.35em] text-muted/50 sm:text-xs sm:tracking-[0.4em]"
            >
              Moda — Ritratti — Editoriale — Milano — Catania —&nbsp;
              Moda — Ritratti — Editoriale — Milano — Catania —&nbsp;
            </span>
          ))}
        </div>
      </motion.div>
    </header>
  );
}

export function ContactHero() {
  return (
    <header
      className={`relative flex min-h-[50vh] flex-col justify-between sm:min-h-[60vh] ${sectionPadding}`}
    >
      <SiteNav animate={false} />

      <div className="mt-12 sm:mt-16">
        <h1 className="font-display text-[clamp(2.75rem,15vw,9rem)] leading-[0.9] tracking-tight">
          <Reveal delay={0.1}>Let&apos;s</Reveal>
          <Reveal delay={0.25} className="text-right italic text-accent">
            Connect
          </Reveal>
        </h1>
      </div>
    </header>
  );
}
