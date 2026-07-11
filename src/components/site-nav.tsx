"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ThemeToggle } from "@/components/theme-toggle";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/servizi", label: "Servizi" },
  { href: "/contatti", label: "Contatti" },
] as const;

type SiteNavProps = {
  animate?: boolean;
};

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {NAV_LINKS.map((link, i) => (
        <span key={link.href} className="flex items-center">
          {i > 0 && (
            <span className="mx-2 hidden text-muted/40 md:inline" aria-hidden>
              ·
            </span>
          )}
          <Link
            href={link.href}
            onClick={onNavigate}
            className={`block py-2 transition-colors hover:text-accent md:py-0 ${
              pathname === link.href ? "text-accent" : "text-muted"
            }`}
            aria-current={pathname === link.href ? "page" : undefined}
          >
            {link.label}
          </Link>
        </span>
      ))}
    </>
  );
}

export function SiteNav({ animate = true }: SiteNavProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const inner = (
    <div className="relative flex items-center justify-between gap-4">
      <Link
        href="/"
        className="shrink-0 transition-colors hover:text-accent"
        aria-current={pathname === "/" ? "page" : undefined}
      >
        Simona Scavo
      </Link>

      <div className="flex items-center gap-3 md:gap-5">
        <nav
          className="hidden items-center md:flex"
          aria-label="Navigazione principale"
        >
          <NavLinks />
        </nav>

        <ThemeToggle />

        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Chiudi menu" : "Apri menu"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className="sr-only">{menuOpen ? "Chiudi" : "Menu"}</span>
          {menuOpen ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 right-0 top-full z-50 mt-3 flex flex-col rounded-2xl border border-border bg-surface px-6 py-4 shadow-lg md:hidden"
            aria-label="Navigazione mobile"
          >
            <NavLinks onNavigate={() => setMenuOpen(false)} />
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );

  if (!animate) {
    return (
      <header className="text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em]">
        {inner}
      </header>
    );
  }

  return (
    <motion.header
      className="text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 1.4 }}
    >
      {inner}
    </motion.header>
  );
}
