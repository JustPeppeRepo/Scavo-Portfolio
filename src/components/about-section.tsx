"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { REVEAL_TRANSITION } from "@/components/reveal";
import { TITOLETTO_CLASS } from "@/lib/rich-text";
import aboutPortrait from "../../public/images/about-portrait.png";

const credentials = [
  {
    title: "Laurea in Fotografia",
    detail: "Accademia di Belle Arti di Palermo · 2023",
  },
  {
    title: "Diploma di Specializzazione di I livello in Fotografia",
    detail: "Accademia di Belle Arti di Palermo · 2020–2023",
  },
  {
    title: "Corso di fotografia (Erasmus)",
    detail: "Scuola Arte Diez · Madrid",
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

export function AboutSection() {
  return (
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
              Ciao. Sono Simona
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted md:mt-6 md:text-lg">
              Fotografa specializzata in{" "}
              <strong>gravidanza, neonati, smash cake e famiglia</strong>. Amo la
              semplicità e le emozioni autentiche: attraverso i miei scatti
              racconto legami e momenti preziosi da custodire nel tempo.
            </p>
            <p className="mt-5 text-base leading-relaxed text-muted sm:mt-6 md:text-lg">
              Continuo a perfezionarmi per offrire immagini delicate, spontanee e senza tempo con
              continui corsi di formazione, con la quale 
              arricchisco il mio sguardo e il mio modo di raccontare ogni storia
              con autenticità, dolcezza ed emozione.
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
  );
}
