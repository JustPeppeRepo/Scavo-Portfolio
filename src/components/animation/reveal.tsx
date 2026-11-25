"use client";

import { useSyncExternalStore } from "react";
import { motion } from "motion/react";

/** Ease-out fluido senza overshoot (evita il “rimbalzo” in fine corsa). */
export const EASE = [0.22, 0.61, 0.36, 1] as const;

export const REVEAL_TRANSITION = {
  type: "tween" as const,
  duration: 0.85,
  ease: EASE,
};

function subscribeReducedMotion(onChange: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function viewportRevealProps({
  y = 20,
  delay = 0,
  margin = "-80px",
}: {
  y?: number;
  delay?: number;
  margin?: string;
} = {}) {
  return {
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin },
    transition: { ...REVEAL_TRANSITION, delay },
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
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        transition={{ ...REVEAL_TRANSITION, duration: 0.95, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}
