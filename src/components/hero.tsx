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
            Simona Scavo
          </Reveal>
        </h1>

        <div className="mt-8 flex flex-col gap-6 sm:mt-10 md:mt-14 md:flex-row md:items-end md:justify-between">
          <Reveal delay={0.6}>
            <blockquote className="max-w-md border-l-2 border-accent/50 pl-4 text-base leading-relaxed text-muted md:text-lg">
              &ldquo;Prima della foto non sapevi che avresti voluto ricordare
              proprio quella espressione, proprio quel istante.&rdquo;
            </blockquote>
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
        className="pointer-events-none mt-8 select-none overflow-hidden whitespace-nowrap border-y border-border py-3 sm:mt-10 md:mt-16 lg:mt-24"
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
              NewBorn — Maternity — Smash Cake — Foto di Famiglia — Still Life — Eventi — Visual Branding
              —&nbsp;
              NewBorn — Maternity — Smash Cake — Foto di Famiglia — Still Life — Eventi — Visual Branding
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
    <header className={`relative ${sectionPadding}`}>
      <SiteNav />
    </header>
  );
}

export function ContactHero() {
  return (
    <header className={`relative ${sectionPadding}`}>
      <SiteNav animate={false} />

      <div className="mt-12 sm:mt-16">
        <h1 className="font-display text-[clamp(2.75rem,15vw,9rem)] leading-[0.9] tracking-tight">
          <Reveal delay={0.2}>Contatti</Reveal>
        </h1>
      </div>
    </header>
  );
}

export function ServiziHero() {
  return (
    <header className={`relative ${sectionPadding}`}>
      <SiteNav />

      <div className="mt-12 sm:mt-16">
        <h1 className="font-display text-[clamp(2.75rem,15vw,9rem)] leading-[0.9] tracking-tight">
          <Reveal delay={0.2}>Servizi</Reveal>
        </h1>
        <Reveal delay={0.35}>
          <div className="mt-6 max-w-2xl space-y-4 text-sm leading-relaxed text-muted sm:text-base">
            <p>
              Scopri tutto ciò che offro. Questa sezione è una guida completa a
              360° dei miei servizi: a cosa sono dedicati, come avvengono, cosa
              sapere prima di prenotarne uno.
            </p>
            <p>
              Se hai domande specifiche o vuoi approfondire ulteriormente, non
              esitare a{" "}
              <Link
                href="/contatti"
                className="border-b border-accent/60 text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                contattarmi
              </Link>
              . Sono qui per rispondere a ogni tua curiosità.
            </p>
          </div>
        </Reveal>
      </div>
    </header>
  );
}
