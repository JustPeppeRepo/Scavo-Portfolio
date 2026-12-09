"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { SafeImage } from "@/components/layout/SafeImage";
import type { PreviewPhoto } from "@/lib/data/types";

const Lightbox = dynamic(
  () => import("@/components/animation/lightbox").then((m) => m.Lightbox),
  { ssr: false }
);

export function PreviewGrid({
  photos,
  categoryName,
}: {
  photos: PreviewPhoto[];
  categoryName: string;
}) {
  const [selected, setSelected] = useState<PreviewPhoto | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-6">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setSelected(photo)}
            aria-label={`Apri anteprima: ${categoryName} ${index + 1}`}
            className="relative block aspect-3/4 cursor-zoom-in overflow-hidden bg-surface"
          >
            <SafeImage
              src={photo.foto_web}
              alt={`${categoryName} — anteprima ${index + 1}`}
              fill
              sizes="(max-width: 768px) 50vw, 33vw"
              className="object-cover"
            />
          </button>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <Lightbox photo={selected} categoryName={categoryName} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </>
  );
}