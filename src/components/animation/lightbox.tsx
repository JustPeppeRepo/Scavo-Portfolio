"use client";

import { useEffect, useState } from "react";
import { SafeImage } from "@/components/layout/SafeImage";
import { motion } from "motion/react";
import type { PreviewPhoto } from "@/lib/data/types";
import { EASE } from "@/components/animation/reveal";

export function Lightbox({
  photo,
  categoryName,
  onClose,
}: {
  photo: PreviewPhoto;
  categoryName: string;
  
  onClose: () => void;
}) {
  return <LightboxContent key={photo.id} photo={photo} categoryName={categoryName} onClose={onClose} />;
}

function LightboxContent({
  photo,
  categoryName,
  onClose,
}: {
  photo: PreviewPhoto;
  categoryName: string;
  onClose: () => void;
}) {
  const [webReady, setWebReady] = useState(false);
  const [hdReady, setHdReady] = useState(false);
  const loadHd = webReady;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm sm:p-6 md:p-12"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Anteprima: ${categoryName}`}
    >
      <motion.div
        className="relative h-full w-full max-w-6xl cursor-zoom-out"
        initial={{ scale: 0.92, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 12 }}
        transition={{ duration: 0.6, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
      >
        <SafeImage
          src={photo.foto_web}
          alt={`${categoryName} — Simona Scavo`}
          fill
          sizes="100vw"
          className="object-contain"
          onLoad={() => setWebReady(true)}
        />
        {loadHd ? (
          <SafeImage
            src={photo.foto_hd}
            alt=""
            fill
            sizes="100vw"
            quality={95}
            onLoad={() => setHdReady(true)}
            className={`object-contain transition-opacity duration-700 ${
              hdReady ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 -bottom-1 flex translate-y-full items-center justify-between pt-4 text-xs uppercase tracking-[0.25em] text-white/60 sm:tracking-[0.3em]">
          <span>{categoryName}</span>
          <span>{hdReady ? "HD" : "Caricamento HD…"}</span>
        </div>
      </motion.div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Chiudi anteprima"
        className="absolute right-4 top-4 text-xs uppercase tracking-[0.25em] text-white/60 transition-colors hover:text-accent sm:right-6 sm:top-6 sm:tracking-[0.3em] md:right-12 md:top-8"
      >
        Chiudi ✕
      </button>
    </motion.div>
  );
}
