"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Logo } from "@/components/logo";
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

function NavLinks({
  onNavigate,
  mobile = false,
}: {
  onNavigate?: () => void;
  mobile?: boolean;
}) {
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
            className={
              mobile
                ? `block cursor-pointer rounded-lg px-3 py-3 text-sm transition-colors hover:bg-background hover:text-accent active:bg-background/80 ${
                    pathname === link.href
                      ? "bg-background/60 text-accent"
                      : "text-foreground"
                  }`
                : `block cursor-pointer py-2.5 text-sm transition-colors hover:text-accent md:py-0 md:text-xs ${
                    pathname === link.href ? "text-accent" : "text-muted"
                  }`
            }
            aria-current={pathname === link.href ? "page" : undefined}
          >
            {link.label}
          </Link>
        </span>
      ))}
    </>
  );
}

function MenuIcon({ open, size = 18 }: { open: boolean; size?: number }) {
  if (open) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden
      >
        <path d="M18 6L6 18M6 6l12 12" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function MobileMenuButton({
  open,
  onToggle,
  className,
  iconSize = 22,
}: {
  open: boolean;
  onToggle: () => void;
  className: string;
  iconSize?: number;
}) {
  return (
    <button
      type="button"
      className={className}
      aria-expanded={open}
      aria-controls="mobile-nav"
      aria-label={open ? "Chiudi menu" : "Apri menu"}
      onClick={onToggle}
    >
      <span className="sr-only">{open ? "Chiudi" : "Menu"}</span>
      <MenuIcon open={open} size={iconSize} />
    </button>
  );
}

const mobileMenuButtonClass =
  "flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-sm transition-colors hover:border-accent hover:text-accent md:hidden";

const stickyMenuButtonClass = `fixed top-8 right-5 z-50 shadow-lg sm:right-8 md:hidden ${mobileMenuButtonClass}`;

const mobileMenuPanelClass =
  "flex flex-col rounded-2xl border border-border bg-surface px-6 py-4 shadow-lg md:hidden";

const stickyMenuPanelClass = `fixed left-5 right-5 top-[6.25rem] z-50 sm:left-8 sm:right-8 ${mobileMenuPanelClass}`;

export function SiteNav({ animate = true }: SiteNavProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showStickyNav, setShowStickyNav] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const media = window.matchMedia("(max-width: 767px)");

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyNav(!entry.isIntersecting);
      },
      { threshold: 0 }
    );

    const syncObserver = () => {
      observer.disconnect();
      if (media.matches) {
        observer.observe(header);
      } else {
        setShowStickyNav(false);
      }
    };

    syncObserver();
    media.addEventListener("change", syncObserver);
    return () => {
      media.removeEventListener("change", syncObserver);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!showStickyNav) return;
    setMenuOpen(false);
  }, [showStickyNav]);

  const closeMenu = () => setMenuOpen(false);
  const toggleMenu = () => setMenuOpen((open) => !open);

  const mobileMenuPanel = menuOpen ? (
    <motion.nav
      id="mobile-nav"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className={`absolute left-0 right-0 top-full z-50 mt-3 ${mobileMenuPanelClass}`}
      aria-label="Navigazione mobile"
    >
      <NavLinks onNavigate={closeMenu} mobile />
    </motion.nav>
  ) : null;

  const stickyMobileMenuPanel = menuOpen ? (
    <motion.nav
      id="mobile-nav"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className={stickyMenuPanelClass}
      aria-label="Navigazione mobile"
    >
      <NavLinks onNavigate={closeMenu} mobile />
    </motion.nav>
  ) : null;

  const inner = (
    <>
      <div className="relative flex items-center justify-between gap-4">
        <Link
          href="/"
          className="group shrink-0 transition-opacity hover:opacity-80"
          aria-label="Simona Scavo"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <Logo />
        </Link>

        <div className="flex items-center gap-3 md:gap-5">
          <nav
            className="hidden items-center md:flex"
            aria-label="Navigazione principale"
          >
            <NavLinks />
          </nav>

          <ThemeToggle />

          {!showStickyNav ? (
            <MobileMenuButton
              open={menuOpen}
              onToggle={toggleMenu}
              className={mobileMenuButtonClass}
            />
          ) : null}
        </div>

        <AnimatePresence>
          {menuOpen && !showStickyNav ? mobileMenuPanel : null}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showStickyNav ? (
          <>
            <MobileMenuButton
              open={menuOpen}
              onToggle={toggleMenu}
              className={stickyMenuButtonClass}
            />
            <AnimatePresence>
              {menuOpen ? stickyMobileMenuPanel : null}
            </AnimatePresence>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );

  if (!animate) {
    return (
      <header
        ref={headerRef}
        className="text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em]"
      >
        {inner}
      </header>
    );
  }

  return (
    <motion.header
      ref={headerRef}
      className="text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 1.4 }}
    >
      {inner}
    </motion.header>
  );
}
