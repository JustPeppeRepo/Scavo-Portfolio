"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/contact", label: "Contact" },
] as const;

type SiteNavProps = {
  animate?: boolean;
};

export function SiteNav({ animate = true }: SiteNavProps) {
  const pathname = usePathname();

  const content = (
    <>
      <Link
        href="/"
        className="transition-colors hover:text-accent"
        aria-current={pathname === "/" ? "page" : undefined}
      >
        Simona Scavo
      </Link>

      <span className="flex items-center">
        {NAV_LINKS.map((link, i) => (
          <span key={link.href} className="flex items-center">
            {i > 0 && <span className="mx-2 text-paper/30">·</span>}
            <Link
              href={link.href}
              className={`transition-colors hover:text-accent ${
                pathname === link.href ? "text-accent" : "text-paper/60"
              }`}
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          </span>
        ))}
      </span>
    </>
  );

  if (!animate) {
    return (
      <nav className="flex items-center justify-between text-xs uppercase tracking-[0.25em]">
        {content}
      </nav>
    );
  }

  return (
    <motion.nav
      className="flex items-center justify-between text-xs uppercase tracking-[0.25em]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 1.4 }}
    >
      {content}
    </motion.nav>
  );
}
