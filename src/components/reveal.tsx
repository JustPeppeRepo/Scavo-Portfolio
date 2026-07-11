"use client";

import { useSyncExternalStore } from "react";
import { motion } from "motion/react";

export const EASE = [0.22, 1, 0.36, 1] as const;

function subscribeReducedMotion(onChange: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function viewportRevealProps({
  y = 40,
  delay = 0,
  margin = "-80px",
}: {
  y?: number;
  delay?: number;
  margin?: string;
} = {}) {
  return {
    initial: false as const,
    whileInView: { opacity: [0, 1] as [number, number], y: [y, 0] as [number, number] },
    viewport: { once: true, margin },
    transition: { duration: 1, delay, ease: EASE },
  };
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  if (reduceMotion) {
    return <span className={`block ${className ?? ""}`}>{children}</span>;
  }

  return (
    <span className={`block overflow-hidden ${className ?? ""}`}>
      <motion.span
        className="block"
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1.1, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}
