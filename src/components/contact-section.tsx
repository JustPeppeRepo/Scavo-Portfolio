"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { EASE } from "@/components/reveal";

export function ContactSection() {
  return (
    <section className="px-5 py-12 sm:px-8 md:px-12 md:py-24">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: EASE }}
      >
        <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
          Hai un progetto in mente?
        </p>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:mt-8 md:text-lg">
          Sono sempre interessata a nuove collaborazioni in moda, ritratti,
          editoriale e campagne visive. Scrivimi per discutere il tuo
          progetto.
        </p>

        <div className="mt-10 flex flex-col gap-8 sm:mt-12 md:flex-row md:items-center md:gap-16">
          <a
            href="mailto:hello@simonascavo.com"
            className="break-all font-display text-3xl italic transition-colors hover:text-accent sm:text-4xl md:break-normal md:text-6xl"
          >
            hello@simonascavo.com
          </a>
          <div className="flex gap-6 text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em]">
            <a href="#" className="transition-colors hover:text-accent">
              Instagram
            </a>
            <a href="#" className="transition-colors hover:text-accent">
              Behance
            </a>
          </div>
        </div>

        <Link
          href="/portfolio"
          className="mt-12 inline-block text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent sm:mt-16 sm:tracking-[0.3em]"
        >
          ← Vedi portfolio
        </Link>
      </motion.div>
    </section>
  );
}
