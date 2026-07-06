"use client";

import { motion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={`block overflow-hidden ${className ?? ""}`}>
      <motion.span
        className="block"
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1.1, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Hero() {
  return (
    <header className="relative flex min-h-svh flex-col justify-between px-6 pb-10 pt-8 md:px-12">
      <motion.nav
        className="flex items-center justify-between text-xs uppercase tracking-[0.25em]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.4 }}
      >
        <span>Simona Scavo</span>
        <span className="hidden text-paper/60 md:block">
          Fashion · Portrait · Editorial
        </span>
        <a
          href="mailto:hello@simonascavo.com"
          className="border-b border-accent pb-0.5 transition-colors hover:text-accent"
        >
          Contact
        </a>
      </motion.nav>

      <div className="mt-16">
        <h1 className="font-display text-[15vw] leading-[0.9] tracking-tight md:text-[11vw]">
          <Reveal delay={0.2}>Simona</Reveal>
          <Reveal delay={0.35} className="text-right italic text-accent">
            Scavo
          </Reveal>
        </h1>

        <div className="mt-10 flex flex-col gap-6 md:mt-14 md:flex-row md:items-end md:justify-between">
          <Reveal delay={0.6}>
            <p className="max-w-md text-sm leading-relaxed text-paper/70 md:text-base">
              Fotografa. Racconto la moda, i volti e le storie attraverso
              immagini d&apos;impatto, tra ricerca editoriale e istinto.
            </p>
          </Reveal>
          <motion.a
            href="#portfolio"
            className="text-xs uppercase tracking-[0.3em] text-paper/60 transition-colors hover:text-accent"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
          >
            Scorri — Selected works ↓
          </motion.a>
        </div>
      </div>

      <motion.div
        className="pointer-events-none select-none overflow-hidden whitespace-nowrap border-y border-paper/10 py-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.6 }}
        aria-hidden
      >
        <div className="animate-marquee inline-block">
          {Array.from({ length: 2 }).map((_, i) => (
            <span
              key={i}
              className="text-xs uppercase tracking-[0.4em] text-paper/40"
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
