"use client";

import Link from "next/link";
import { SiteNav } from "@/components/site-nav";

const sectionPadding = "px-5 py-8 sm:px-8 md:px-12 md:py-10";

export function HomeHero() {
  return (
    <header
      className={`relative flex min-h-svh flex-col justify-between ${sectionPadding}`}
    >
      <SiteNav />

      <div className="mt-12 sm:mt-16">
        <h1 className="font-display text-[clamp(2.75rem,15vw,9rem)] leading-[0.9] tracking-tight">
          <span className="block">Fotografa</span>
          <span className="block text-right italic text-accent">
            Simona Scavo
          </span>
        </h1>

        <div className="mt-8 flex flex-col gap-6 sm:mt-10 md:mt-14 md:flex-row md:items-end md:justify-between">
          <blockquote className="max-w-md border-l-2 border-accent/50 pl-4 text-base leading-relaxed text-muted motion-safe:animate-[fade-in_0.4s_ease-out] md:text-lg">
            &ldquo;Prima della foto non sapevi che avresti voluto ricordare
            proprio quella espressione, proprio quel istante.&rdquo;
          </blockquote>
          <Link
            href="#about"
            className="text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent motion-safe:animate-[fade-in_0.4s_ease-out] sm:tracking-[0.3em]"
          >
            Scorri — Chi sono ↓
          </Link>
        </div>
      </div>

      <div
        className="pointer-events-none mt-8 select-none overflow-hidden whitespace-nowrap border-y border-border py-3 motion-safe:animate-[fade-in_0.5s_ease-out] sm:mt-10 md:mt-16 lg:mt-24"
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
      </div>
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
          <span className="block">Contatti</span>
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
          <span className="block">Servizi</span>
        </h1>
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
      </div>
    </header>
  );
}
