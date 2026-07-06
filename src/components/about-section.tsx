"use client";

import { motion } from "motion/react";
import { EASE } from "@/components/reveal";

export function AboutSection() {
  return (
    <section id="about" className="px-6 py-24 md:px-12 md:py-32">
      <div className="grid gap-16 md:grid-cols-12 md:gap-8">
        <motion.div
          className="md:col-span-5"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: EASE }}
        >
          <p className="text-xs uppercase tracking-[0.3em] text-paper/50">
            Ciao. Sono Simona
          </p>
          <h2 className="mt-6 font-display text-5xl leading-tight md:text-7xl">
            Simona
            <br />
            <span className="italic text-accent">Scavo</span>
          </h2>
        </motion.div>

        <motion.div
          className="flex flex-col justify-end md:col-span-7"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, delay: 0.15, ease: EASE }}
        >
          <p className="text-base leading-relaxed text-paper/70 md:text-lg">
            Uso la mia passione e le mie competenze per creare immagini che
            raccontano moda, volti e storie. Lavoro con brand, agenzie e
            creativi per dare forma a visioni editoriali e campagne visive
            d&apos;impatto.
          </p>
          <p className="mt-6 text-base leading-relaxed text-paper/70 md:text-lg">
            Tra Milano e Catania, unisco ricerca estetica e sensibilità
            narrativa: ogni scatto è pensato per emozionare, non solo per
            documentare.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
