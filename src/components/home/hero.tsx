"use client";

import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/layout/site-nav";
import heroImage from "../../../public/images/hero-image2.JPG";

const sectionPadding = "px-5 py-8 sm:px-8 md:px-12 md:py-10";

export function HomeHero() {
  return (
    <header
      data-theme="dark"
      className={`dark relative isolate flex min-h-svh flex-col justify-between overflow-hidden text-foreground ${sectionPadding}`}
    >
      <Image
        src={heroImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className="dark absolute inset-0 -z-20 object-cover object-[center_40%]"
      />
      <div
        className="absolute inset-x-0 top-0 -z-10 h-1/4 min-h-44 bg-linear-to-b from-black/85 via-black/40 via-45% to-transparent"
        aria-hidden
      />
      <SiteNav/>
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
