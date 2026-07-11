"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import { SafeImage } from "@/components/SafeImage";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { Photo } from "@/lib/types";
import { Reveal } from "@/components/reveal";

const Lightbox = dynamic(
  () => import("@/components/lightbox").then((m) => m.Lightbox),
  { ssr: false }
);

const EASE = [0.22, 1, 0.36, 1] as const;
const PHOTOS_PAGE_SIZE = 100;

export function Gallery({
  photos,
  initialFilter = null,
}: {
  photos: Photo[];
  initialFilter?: string | null;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<string | null>(initialFilter);
  const [selected, setSelected] = useState<Photo | null>(null);
  const [visibleCount, setVisibleCount] = useState(PHOTOS_PAGE_SIZE);

  const categories = useMemo(
    () => [...new Set(photos.map((p) => p.categoria))],
    [photos]
  );

  const visible = filter
    ? photos.filter((p) => p.categoria === filter)
    : photos;
  const displayed = visible.slice(0, visibleCount);
  const hasMore = visible.length > visibleCount;

  const applyFilter = useCallback(
    (next: string | null) => {
      setFilter(next);
      setVisibleCount(PHOTOS_PAGE_SIZE);
      const path = next
        ? `/portfolio?categoria=${encodeURIComponent(next)}`
        : "/portfolio";
      router.replace(path, { scroll: false });
    },
    [router]
  );

  return (
    <section id="portfolio" className="px-5 py-16 sm:px-8 md:px-12 md:py-24">
      <div className="mb-10 flex flex-col gap-6 sm:mb-14 sm:gap-8 md:flex-row md:items-end md:justify-between">
        <h1 className="font-display text-[clamp(2.75rem,15vw,9rem)] leading-[0.9] tracking-tight">
          <Reveal delay={0.2}>Portfolio</Reveal>
        </h1>

        <div
          className="flex flex-wrap gap-x-5 gap-y-2 text-xs uppercase tracking-[0.2em] sm:gap-x-6 sm:tracking-[0.25em]"
          role="group"
          aria-label="Filtra per categoria"
        >
          <FilterButton
            label="Tutte"
            active={filter === null}
            onClick={() => applyFilter(null)}
          />
          {categories.map((cat) => (
            <FilterButton
              key={cat}
              label={cat}
              active={filter === cat}
              onClick={() => applyFilter(cat)}
            />
          ))}
        </div>
      </div>

      <motion.div
        layout
        className="columns-1 gap-4 sm:columns-2 sm:gap-5 lg:columns-3"
      >
        <AnimatePresence mode="popLayout">
          {displayed.map((photo, i) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              index={i}
              onSelect={() => setSelected(photo)}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {hasMore ? (
        <div className="mt-10 flex justify-center sm:mt-14">
          <button
            type="button"
            onClick={() =>
              setVisibleCount((count) => count + PHOTOS_PAGE_SIZE)
            }
            className="border border-border px-6 py-3 text-xs uppercase tracking-[0.2em] transition-colors hover:border-accent hover:text-accent"
          >
            Carica altre foto ({visible.length - visibleCount} rimanenti)
          </button>
        </div>
      ) : null}

      <AnimatePresence>
        {selected && (
          <Lightbox photo={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}

function PhotoCard({
  photo,
  index,
  onSelect,
}: {
  photo: Photo;
  index: number;
  onSelect: () => void;
}) {
  return (
    <motion.figure
      layout
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.08, ease: EASE }}
      className="group relative mb-4 break-inside-avoid overflow-hidden sm:mb-5"
    >
      <button
        type="button"
        onClick={onSelect}
        className="relative block w-full cursor-zoom-in text-left"
        aria-label={`Apri anteprima: ${photo.categoria}`}
      >
        <SafeImage
          src={photo.foto_web}
          alt={`${photo.categoria} — Simona Scavo`}
          width={900}
          height={1200}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={index === 0}
          className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <figcaption className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/70 via-transparent to-transparent p-4 text-white opacity-100 transition-opacity duration-500 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <span className="text-xs uppercase tracking-[0.25em]">
            {photo.categoria}
          </span>
          <span className="font-display text-xl italic text-accent sm:text-2xl">
            {String(photo.id).padStart(2, "0")}
          </span>
        </figcaption>
      </button>
    </motion.figure>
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
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`border-b pb-1 transition-colors ${
        active
          ? "border-accent text-accent"
          : "border-transparent text-muted hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}
