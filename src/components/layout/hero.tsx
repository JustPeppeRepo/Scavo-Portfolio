"use client";

import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/layout/site-nav";
import { StaticImageData } from "next/image";

const sectionPadding = "px-5 py-8 sm:px-8 md:px-12 md:py-10";

export function ImgHero({img}: {img: StaticImageData}) {
  return (
    <header
      data-theme="dark"
      className={`dark relative isolate flex min-h-svh flex-col justify-between overflow-hidden text-foreground ${sectionPadding}`}
    >
      <Image
        src={img}
        alt=""
        fill
        priority
        sizes="100vw"
        className="dark absolute inset-0 -z-20 object-cover object-[center_40%]"
      />
      <div
        className="absolute inset-x-0 top-0 -z-10 h-1/4 min-h-44 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0.65)_20%,rgba(0,0,0,0.42)_40%,rgba(0,0,0,0.26)_55%,rgba(0,0,0,0.13)_70%,rgba(0,0,0,0.04)_85%,rgba(0,0,0,0)_100%)]"
        aria-hidden
      />
      <SiteNav/>
    </header>
  );
}

export function Hero() {
  return (
    <header className={`relative ${sectionPadding}`}>
      <SiteNav />
    </header>
  );
}

export function HeroTitle({title}: {title: string}) {
  return (
    <header className={`relative ${sectionPadding}`}>
        <h1 className="font-display text-[clamp(2.75rem,15vw,9rem)] leading-[0.9] tracking-tight">
          <span className="block">{title}</span>
        </h1>
    </header>
  );
}

export function ServiziHero() {
  return (
    <header className={`relative ${sectionPadding}`}>
        <h1 className="font-display text-[clamp(2.75rem,15vw,9rem)] leading-[0.9] tracking-tight">
          <span className="block">Servizi</span>
        </h1>
        <div className="mt-10 max-w-2xl space-y-4 text-sm leading-relaxed text-muted sm:text-base">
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
    </header>
  );
}
