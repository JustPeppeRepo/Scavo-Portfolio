"use client";

import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import heroImage from "../../../public/images/hero-image.jpg";

const sectionPadding = "px-5 py-8 sm:px-8 md:px-12 md:py-10";

export function HomeHero() {
  return (
    <header
      className={`relative isolate flex min-h-svh flex-col justify-between overflow-hidden ${sectionPadding}`}
    >
      <Image
        src={heroImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 -z-20 object-cover object-[center_40%]"
      />
      <div
        className="absolute inset-x-0 top-0 -z-10 h-1/2 bg-linear-to-b from-background/45 via-background/20 to-transparent dark:from-background/50 dark:via-background/25"
        aria-hidden
      />

      <SiteNav />

      <div className="mt-12 sm:mt-16">
        <div className="mt-8 flex flex-col gap-6 sm:mt-10 md:mt-14 md:flex-row md:items-end md:justify-between">
          <blockquote className="max-w-md border-l-2 border-accent/50 pl-4 text-base leading-relaxed text-muted motion-safe:animate-[fade-in_0.4s_ease-out] md:text-lg">
            &ldquo;Ogni storia merita di essere raccontata. <br/>Lascia che siano le immagini a parlare di te.&rdquo;
          </blockquote>
          <Link
            href="#about"
            className="text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent motion-safe:animate-[fade-in_0.4s_ease-out] sm:tracking-[0.3em]"
          >
            Scorri — Chi sono ↓
          </Link>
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
