/**
 * 404 — pagina non trovata (App Router `not-found`)
 *
 * Componenti: Link (next/link)
 * SEO: createPageMetadata (noIndex)
 */
import type { Metadata } from "next";
import Link from "next/link";
import { createPageMetadata } from "@/lib/data/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Pagina non trovata",
  description: "La pagina richiesta non esiste.",
  noIndex: true,
});

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-svh flex-col items-center justify-center px-5 text-center"
    >
      <p className="text-xs uppercase tracking-[0.25em] text-muted">404</p>
      <h1 className="mt-4 font-display text-4xl">Pagina non trovata</h1>
      <Link
        href="/"
        className="mt-8 text-sm uppercase tracking-[0.2em] text-accent hover:underline"
      >
        Torna alla home
      </Link>
    </main>
  );
}
