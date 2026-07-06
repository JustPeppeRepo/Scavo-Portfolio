"use client";

import { motion } from "motion/react";

export function Footer() {
  return (
    <footer className="border-t border-border px-5 pb-10 pt-20 sm:px-8 md:px-12 md:pt-24">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
          Hai un progetto in mente?
        </p>
        <a
          href="mailto:hello@simonascavo.com"
          className="mt-4 block font-display text-[clamp(2rem,10vw,5.5rem)] italic leading-none transition-colors hover:text-accent"
        >
          Let&apos;s connect
        </a>
      </motion.div>

      <div className="mt-16 flex flex-col gap-4 text-xs uppercase tracking-[0.2em] text-muted sm:mt-20 sm:flex-row sm:items-center sm:justify-between sm:tracking-[0.25em]">
        <span>© {new Date().getFullYear()} Simona Scavo</span>
        <span>Fashion · Portrait · Editorial</span>
        <div className="flex gap-5">
          <a href="#" className="transition-colors hover:text-accent">
            Instagram
          </a>
          <a href="#" className="transition-colors hover:text-accent">
            Behance
          </a>
        </div>
      </div>
    </footer>
  );
}
