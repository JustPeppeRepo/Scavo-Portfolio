"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { siteConfig } from "@/lib/site";
import { NAV_LINKS } from "@/components/site-nav";
import { viewportRevealProps } from "@/components/reveal";

function InstagramIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border px-5 pb-10 pt-20 sm:px-8 md:px-12 md:pt-24">
      <motion.div {...viewportRevealProps({ y: 40 })}>
        <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
          Hai un progetto in mente?
        </p>
        <a
          href={`mailto:${siteConfig.email}`}
          className="mt-4 block font-display text-[clamp(2rem,10vw,5.5rem)] italic leading-none transition-colors hover:text-accent"
        >
          Contattami
        </a>
      </motion.div>

      <div className="mt-16 flex flex-col gap-4 text-xs uppercase tracking-[0.2em] text-muted sm:mt-20 sm:flex-row sm:items-center sm:justify-between sm:tracking-[0.25em]">
        <span>© {new Date().getFullYear()} Simona Scavo</span>
        <div className="flex flex-wrap items-center">
          {NAV_LINKS.map((link, index) => (
            <span key={link.href} className="flex items-center">
              {index > 0 && (
                <span className="mx-2 text-muted/40" aria-hidden>
                  ·
                </span>
              )}
              <Link
                href={link.href}
                className="transition-colors hover:text-accent"
              >
                {link.label}
              </Link>
            </span>
          ))}
        </div>
        <div className="flex gap-3">
          <a
            href={siteConfig.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="flex h-10 w-10 items-center justify-center border border-accent/60 bg-surface text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <InstagramIcon />
          </a>
          <a
            href={siteConfig.social.facebook}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="flex h-10 w-10 items-center justify-center border border-accent/60 bg-surface text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <FacebookIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
