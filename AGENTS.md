<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Simona Scavo Portfolio — guida per agenti

## Leggi prima di tutto

1. **[docs/PROJECT.md](./docs/PROJECT.md)** — memoria completa del progetto: architettura, stato, decisioni, legacy rimosso, debito tecnico, comandi.
2. **[.cursorrules](./.cursorrules)** — convenzioni stack (Prisma 7, Server Components, Zod boundary, env, ecc.).
3. **[README.md](./README.md)** — setup rapido per l'utente.

## Contesto in una riga

Portfolio fotografico Next.js 16 per Simona Scavo; dati in `PortfolioPhoto` (Prisma/Neon); admin via Forest Admin standalone; nessun auth custom sul sito.

## Regole rapide

- Modello DB: solo `PortfolioPhoto` (`foto_web`, `foto_hd`, `categoria`, `createdAt`).
- Env vars: importare sempre da `src/lib/env.ts`.
- Prisma: singleton in `src/lib/prisma.ts`.
- Lightbox: caricare HD solo on-demand, mai in griglia.
- Forest Admin: agent in-app su `/forest` (`src/lib/forest/*`), datasource SQL (non esiste `datasource-prisma`).
- Dopo modifica Prisma schema: `npm run forest:schema` e committa i file generati.
- Non lasciare `npm run dev` in background se l'utente deve avviarlo dal proprio IDE.
