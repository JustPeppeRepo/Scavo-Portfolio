"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import type { Photo } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Lightbox "progressive": mostra subito foto_web (già in cache dalla griglia)
 * e carica foto_hd in background, con dissolvenza quando è pronta.
 * Così lo zoom è immediato e l'HD non rallenta mai la pagina.
 */
export function Lightbox({
  photo,
  onClose,
}: {
  photo: Photo;
  onClose: () => void;
}) {
  const [hdReady, setHdReady] = useState(false);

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-6 backdrop-blur-sm md:p-12"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onClick={onClose}
    >
      <motion.div
        className="relative h-full w-full max-w-6xl cursor-zoom-out"
        initial={{ scale: 0.92, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 12 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {/* Base: versione web, visibile all'istante */}
        <Image
          src={photo.foto_web}
          alt={`${photo.categoria} — Simona Scavo`}
          fill
          sizes="100vw"
          className="object-contain"
          priority
        />
        {/* Overlay: versione HD, dissolve quando è caricata */}
        <Image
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

        <div className="pointer-events-none absolute inset-x-0 -bottom-1 flex translate-y-full items-center justify-between pt-4 text-xs uppercase tracking-[0.3em] text-paper/60">
          <span>{photo.categoria}</span>
          <span>{hdReady ? "HD" : "Caricamento HD…"}</span>
        </div>
      </motion.div>

      <button
        onClick={onClose}
        aria-label="Chiudi"
        className="absolute right-6 top-6 text-xs uppercase tracking-[0.3em] text-paper/60 transition-colors hover:text-accent md:right-12 md:top-8"
      >
        Chiudi ✕
      </button>
    </motion.div>
  );
}
