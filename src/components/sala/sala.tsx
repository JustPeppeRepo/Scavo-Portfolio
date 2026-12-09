"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { REVEAL_TRANSITION } from "@/components/animation/reveal";

const intro = "La mia sala";
const paragrafi = [
  "Il mio studio si trova a Carini, in provincia di Palermo. L’ambiente che troverete è accogliente e dotato di tutto il necessario per non farvi mancare nulla durante il servizio.",
  "Gli accessori e gli abiti che vi verranno forniti sono stati scelti con cura, per offrirvi la massima qualità e regalarvi un’esperienza unica. Inoltre, tutti i props utilizzati durante ogni sessione vengono accuratamente scelti e disinfettati da me, per garantire la massima igiene. Anche la temperatura e l’umidità dell’ambiente vengono costantemente controllate, per proteggere al meglio il vostro bambino.",
  "Poiché svolgo servizi completamente personalizzati, durante la vostra permanenza in studio non sarà presente nessun altro cliente. Ecco perché ricevo esclusivamente su appuntamento.",
]

const foto = [
  { src: "/sala/mensola.jpg", alt: "Sala 1" },
  { src: "/sala/sala2.jpg", alt: "Sala 2" },
  { src: "/sala/libreria.png", alt: "Sala 3" },
  { src: "/sala/sala1.jpg", alt: "Sala 4" },
];

function Foto({ i, cls = "" }: { i: number; cls?: string }) {
  const f = foto[i];
  return (
    <div className={`relative overflow-hidden bg-accent/20 ${cls}`}>
      <Image src={f.src} alt={f.alt} fill unoptimized sizes="(min-width:1024px) 30vw, 100vw" className="object-cover" />
    </div>
  );
}

function LayoutA() {
    return (
      <div className="grid grid-flow-dense gap-4 lg:grid-cols-2 lg:auto-rows-[180px] xl:auto-rows-[220px]">
        <Foto i={0} cls="aspect-[4/3] lg:aspect-auto lg:col-span-2 lg:row-span-2" />
        <Foto i={1} cls="aspect-[4/3] lg:aspect-auto" />
        <Foto i={2} cls="aspect-[3/4] lg:aspect-auto lg:row-span-2" />
        <Foto i={3} cls="aspect-[4/3] lg:aspect-auto" />
      </div>
    );
  }

const reveal = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-80px" },
    transition: { ...REVEAL_TRANSITION, delay },
  });


export default function SalaComponent() {
  return (
    <section className="px-5 pt-0 pb-20 sm:px-8 md:px-12 md:pb-32">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
        <motion.div className="flex flex-col lg:col-span-5" {...reveal()}>
          <h1 className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
            {intro}
          </h1>
          {paragrafi.map((p, i) => (
            <p key={i} className="mt-5 text-base leading-relaxed text-muted md:mt-6 md:text-lg">
              {p}
            </p>
          ))}
        </motion.div>

        <motion.div className="lg:col-span-7" {...reveal(0.12)}>
        <LayoutA />
        </motion.div>
      </div>
    </section>
  );
}