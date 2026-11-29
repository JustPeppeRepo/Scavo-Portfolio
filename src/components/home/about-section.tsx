"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { REVEAL_TRANSITION } from "@/components/animation/reveal";
import { TITOLETTO_CLASS } from "@/lib/data/rich-text";
import aboutPortrait from "../../../public/images/about-portrait.jpg";

const credentials = [
  {
    title: "Workshop Newborn: posing, photography & safety",
    detail: "Catania · 2026",
  },
  {
    title: "Congresso di fotografia Newborn · Maternity",
    detail: "Ehi mum · Verona · 2025",
  },
  {
    title: "Workshop Newborn",
    detail: "Le photograph · Catania · 2024",
  },
  {
    title: "Laurea in fotografia",
    detail: "Accademia di Belle Arti di Palermo · 2020/2023",
  },
  {
    title: "Corso di fotografia (Erasmus)",
    detail: "Scuola Arte Diez · Madrid · 2023",
  },
  {
    title: "Corso di fotografia",
    detail: "Centro internazionale Letizia Battaglia · Palermo · 2019",
  },
] as const;

function PortraitFrame() {
  return (
    <div className="relative mx-auto w-full max-w-[280px] sm:max-w-[300px] md:max-w-[320px] lg:max-w-[340px]">
      {/* Offset gold frame */}
      <div
        className="pointer-events-none absolute -right-2.5 -top-2.5 h-full w-full border border-accent/40 sm:-right-3 sm:-top-3"
        aria-hidden
      />

      {/* Corner ornaments */}
      <svg
        className="pointer-events-none absolute -left-1.5 -top-1.5 h-6 w-6 text-accent sm:-left-2 sm:-top-2 sm:h-7 sm:w-7"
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
        className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-6 w-6 text-accent sm:-bottom-2 sm:-right-2 sm:h-7 sm:w-7"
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
            src={aboutPortrait}
            alt="Simona Scavo — ritratto"
            fill
            sizes="(max-width: 768px) 280px, 340px"
            className="object-cover object-center"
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
        className="pointer-events-none absolute -bottom-5 left-1/2 h-px w-12 -translate-x-1/2 bg-gradient-to-r from-transparent via-accent to-transparent sm:-bottom-6 sm:w-16"
        aria-hidden
      />
    </div>
  );
}

function Marquee(){
  return(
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
  )
}

export function AboutSection() {
  return (
    <div>

    <Marquee />
    <section
      id="about"
      className="px-5 py-20 sm:px-8 md:px-12 md:py-32"
    >
      
      <div className="px-6 py-4 sm:px-8 sm:py-5 md:px-10 md:py-6">
        <div className="grid gap-12 md:grid-cols-12 md:items-center md:gap-14 lg:gap-16 xl:gap-20">
          <motion.div
            className="flex justify-center md:col-span-5 md:justify-start"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ ...REVEAL_TRANSITION }}
          >
            <PortraitFrame />
          </motion.div>

          <motion.div
            className="flex flex-col justify-center md:col-span-7"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ ...REVEAL_TRANSITION, delay: 0.12 }}
          >
            <h2 className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
              Ciao. Sono Simona!
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted md:mt-6 md:text-lg">
              Sono una fotografa specializzata in fotografia <strong>newborn, maternity e famiglia</strong>. 
              Amo raccontare la bellezza dei legami, la dolcezza dei primi giorni di vita e tutte quelle emozioni 
              autentiche che rendono speciale ogni momento. <br/>
              Mi occupo anche di fotografia di eventi, come compleanni, battesimi, comunioni e anniversari, 
              perché credo che ogni occasione importante meriti di essere ricordata e custodita nel tempo.
            </p>
            <p className="mt-5 text-base leading-relaxed text-muted sm:mt-6 md:text-lg">
              La fotografia è una passione che coltivo ogni giorno. Continuo a formarmi e a partecipare a corsi 
              di aggiornamento per crescere professionalmente. 

              <br/><strong>Perché le fotografie non sono solo immagini: sono emozioni che restano per sempre</strong>.
            </p>

            <div className="mt-8 ml-4 sm:mt-10 sm:ml-6 md:ml-8">
              <h3 className={TITOLETTO_CLASS}>Formazione</h3>
              <ul className="mt-5 space-y-4">
                {credentials.map((item) => (
                  <li
                    key={item.title}
                    className="border-l border-accent/40 pl-4"
                  >
                    <p className="text-sm leading-snug text-foreground sm:text-base">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
    </div>
  );
}
