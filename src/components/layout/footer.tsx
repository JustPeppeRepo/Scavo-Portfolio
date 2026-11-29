"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { siteConfig } from "@/lib/data/site";
import { NAV_LINKS } from "@/components/layout/site-nav";
import { viewportRevealProps } from "@/components/animation/reveal";
import { InstagramCategoryLabel } from "@/components/layout/instagram-category-label";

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
      <motion.div {...viewportRevealProps({ y: 20 })}>
        <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
          Hai un progetto in mente?
        </p>
        <Link
          href="/contatti"
          className="mt-4 block font-display text-[clamp(2rem,10vw,5.5rem)] italic leading-none transition-colors hover:text-accent"
        >
          Contattami
        </Link>
      </motion.div>

      <div className="mt-16 flex flex-col gap-6 text-xs uppercase tracking-[0.2em] text-muted sm:mt-20 sm:tracking-[0.25em] lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-8 lg:gap-y-4">
        <div className="flex flex-wrap items-center gap-x-0 gap-y-2">
          <span>© {new Date().getFullYear()} Simona Scavo</span>
          <span className="mx-2 text-muted/40" aria-hidden>
            ·
          </span>
          <Link
            href="/privacy"
            className="transition-colors hover:text-accent"
          >
            Privacy Policy
          </Link>
        </div>
        <nav
          aria-label="Link footer"
          className="flex flex-wrap items-center gap-y-2"
        >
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
        </nav>
        <div className="flex flex-wrap items-start gap-2 pb-20 sm:pb-0 lg:mr-24">
          <a
            href={siteConfig.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={siteConfig.instagramCategories.general.ariaLabel}
            className="flex shrink-0 flex-col items-center gap-1"
          >
            <span className="flex h-10 w-10 items-center justify-center border border-accent/60 bg-surface text-muted transition-colors hover:border-accent hover:text-accent">
              <InstagramIcon />
            </span>
            <span className="text-[0.55rem] uppercase tracking-[0.12em] text-muted">
              <InstagramCategoryLabel
                lines={siteConfig.instagramCategories.general.lines}
              />
            </span>
          </a>
          <a
            href={siteConfig.social.facebook}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-accent/60 bg-surface text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <FacebookIcon />
          </a>
          <a
            href={siteConfig.social.instagramMaternity}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={siteConfig.instagramCategories.maternity.ariaLabel}
            className="flex shrink-0 flex-col items-center gap-1"
          >
            <span className="flex h-10 w-10 items-center justify-center border border-pink-300/70 bg-pink-50 text-pink-600 transition-colors hover:border-pink-400 hover:text-pink-700 dark:border-pink-400/50 dark:bg-pink-950/40 dark:text-pink-300 dark:hover:border-pink-300 dark:hover:text-pink-200">
              <InstagramIcon />
            </span>
            <span className="text-[0.55rem] uppercase tracking-[0.12em] text-pink-600 dark:text-pink-300">
              <InstagramCategoryLabel
                lines={siteConfig.instagramCategories.maternity.lines}
              />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
