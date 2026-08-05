<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Simona Scavo Portfolio — guida per agenti

## Leggi prima di tutto

1. **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** — indice rotte, API, azioni
2. **[docs/PROJECT.md](./docs/PROJECT.md)** — memoria completa + roadmap
3. **[.cursorrules](./.cursorrules)** — convenzioni stack
4. **[README.md](./README.md)** — setup rapido

## Contesto in una riga

Portfolio fotografico Next.js 16 per Simona Scavo; foto su Cloudflare R2 (MinIO in dev) + metadati in `PortfolioPhoto` (Neon); admin interno su `/admin` con Better Auth.

## Regole rapide

- Modello DB: `PortfolioCategory` (nome, slug, descrizioni, cover) + `PortfolioPhoto` (FK `categoryId`, `foto_web`, `foto_hd`) + modelli auth Better Auth
- Pagine categoria pubbliche: `/portfolio/[slug]` (testo da `pageDescription` in admin)
- Env vars: importare sempre da `src/lib/env.ts`
- Prisma: singleton in `src/lib/prisma.ts`; `requirePrisma()` per admin/auth
- Lightbox: caricare HD solo on-demand, mai in griglia
- Admin: upload HD → sharp genera `foto_web` su R2/MinIO; tutte le mutazioni richiedono sessione
- Signup disabilitato: un solo admin creato con `npm run admin:create`
- Non lasciare `npm run dev` in background se l'utente deve avviarlo dal proprio IDE
