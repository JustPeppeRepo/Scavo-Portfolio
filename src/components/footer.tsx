"use client";

import { motion } from "motion/react";

export function Footer() {
  return (
    <footer className="border-t border-paper/10 px-6 pb-10 pt-24 md:px-12">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="text-xs uppercase tracking-[0.3em] text-paper/50">
          Hai un progetto in mente?
        </p>
        <a
          href="mailto:hello@simonascavo.com"
          className="mt-4 block font-display text-[10vw] italic leading-none transition-colors hover:text-accent md:text-[7vw]"
        >
          Let&apos;s connect
        </a>
      </motion.div>

      <div className="mt-20 flex flex-col gap-2 text-xs uppercase tracking-[0.25em] text-paper/40 md:flex-row md:justify-between">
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
