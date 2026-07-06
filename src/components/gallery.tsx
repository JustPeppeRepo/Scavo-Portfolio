"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import type { Photo } from "@/lib/types";
import { Lightbox } from "@/components/lightbox";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Gallery({
  photos,
  initialFilter = null,
}: {
  photos: Photo[];
  initialFilter?: string | null;
}) {
  const [filter, setFilter] = useState<string | null>(initialFilter);
  const [selected, setSelected] = useState<Photo | null>(null);

  const categories = useMemo(
    () => [...new Set(photos.map((p) => p.categoria))],
    [photos]
  );

  const visible = filter
    ? photos.filter((p) => p.categoria === filter)
    : photos;

  return (
    <section id="portfolio" className="px-6 py-24 md:px-12">
      <div className="mb-14 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <h2 className="font-display text-5xl italic md:text-7xl">
          Selected <span className="text-accent">works</span>
        </h2>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-[0.25em]">
          <FilterButton
            label="Tutte"
            active={filter === null}
            onClick={() => setFilter(null)}
          />
          {categories.map((cat) => (
            <FilterButton
              key={cat}
              label={cat}
              active={filter === cat}
              onClick={() => setFilter(cat)}
            />
          ))}
        </div>
      </div>

      <motion.div layout className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        <AnimatePresence mode="popLayout">
          {visible.map((photo, i) => (
            <motion.figure
              key={photo.id}
              layout
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: EASE }}
              className="group relative mb-5 cursor-zoom-in break-inside-avoid overflow-hidden"
              onClick={() => setSelected(photo)}
            >
              <Image
                src={photo.foto_web}
                alt={`${photo.categoria} — Simona Scavo`}
                width={900}
                height={1200}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <figcaption className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-ink/70 via-transparent to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <span className="text-xs uppercase tracking-[0.3em]">
                  {photo.categoria}
                </span>
                <span className="font-display text-2xl italic text-accent">
                  {String(photo.id).padStart(2, "0")}
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {selected && (
          <Lightbox photo={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}

function FilterButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`border-b pb-1 transition-colors ${
        active
          ? "border-accent text-accent"
          : "border-transparent text-paper/50 hover:text-paper"
      }`}
    >
      {label}
    </button>
  );
}
