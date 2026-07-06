"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import type { CategoryGroup } from "@/lib/photos";
import { EASE } from "@/components/reveal";

export function CategoryShowcase({ groups }: { groups: CategoryGroup[] }) {
  if (groups.length === 0) return null;

  return (
    <section className="px-6 pb-24 md:px-12 md:pb-32">
      <motion.div
        className="mb-20 border-b border-paper/10 pb-8"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <p className="text-xs uppercase tracking-[0.3em] text-paper/50">
          Selected cases
        </p>
        <h2 className="mt-4 font-display text-5xl italic md:text-7xl">
          Lavori per <span className="text-accent">categoria</span>
        </h2>
      </motion.div>

      <div className="flex flex-col gap-32">
        {groups.map((group, index) => (
          <CategoryBlock key={group.categoria} group={group} index={index} />
        ))}
      </div>
    </section>
  );
}

function CategoryBlock({
  group,
  index,
}: {
  group: CategoryGroup;
  index: number;
}) {
  const preview = group.photos.slice(0, 3);
  const href = `/portfolio?categoria=${encodeURIComponent(group.categoria)}`;

  return (
    <article>
      {index > 0 && (
        <motion.div
          className="pointer-events-none mb-32 select-none overflow-hidden whitespace-nowrap border-y border-paper/10 py-3"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          aria-hidden
        >
          <div className="animate-marquee inline-block">
            {Array.from({ length: 2 }).map((_, i) => (
              <span
                key={i}
                className="text-xs uppercase tracking-[0.4em] text-paper/30"
              >
                {group.categoria} — {group.categoria} — {group.categoria} —{" "}
                {group.categoria} —&nbsp;
              </span>
            ))}
          </div>
        </motion.div>
      )}

      <div className="grid gap-10 md:grid-cols-12 md:items-end md:gap-8">
        <motion.div
          className="md:col-span-5"
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1, ease: EASE }}
        >
          <p className="text-xs uppercase tracking-[0.3em] text-paper/50">
            {String(index + 1).padStart(2, "0")} — {group.photos.length}{" "}
            {group.photos.length === 1 ? "foto" : "foto"}
          </p>
          <h3 className="mt-4 font-display text-5xl leading-none md:text-8xl">
            {group.categoria}
          </h3>
          <Link
            href={href}
            className="mt-8 inline-block border-b border-accent pb-1 text-xs uppercase tracking-[0.3em] text-paper/60 transition-colors hover:text-accent"
          >
            Vedi portfolio →
          </Link>
        </motion.div>

        <motion.div
          className="grid grid-cols-2 gap-4 md:col-span-7 md:grid-cols-3"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1, delay: 0.1, ease: EASE }}
        >
          {preview.map((photo, i) => (
            <Link
              key={photo.id}
              href={href}
              className={`group relative overflow-hidden ${
                i === 0 ? "col-span-2 row-span-2 md:col-span-2 md:row-span-2" : ""
              }`}
            >
              <Image
                src={photo.foto_web}
                alt={`${photo.categoria} — Simona Scavo`}
                width={900}
                height={1200}
                sizes={
                  i === 0
                    ? "(max-width: 768px) 100vw, 50vw"
                    : "(max-width: 768px) 50vw, 25vw"
                }
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </Link>
          ))}
        </motion.div>
      </div>
    </article>
  );
}
