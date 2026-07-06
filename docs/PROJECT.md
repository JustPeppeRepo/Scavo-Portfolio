# Simona Scavo — Memoria di progetto

Documento di riferimento per tenere traccia di architettura, decisioni e stato del lavoro.
Leggere **prima** di modificare il codebase, soprattutto in sessioni AI successive.

Ultimo aggiornamento: 2026-07-06

---

## Cos'è questo progetto

Portfolio fotografico editoriale per **Simona Scavo**, ispirato all'estetica di [bepatrickdavid.com](https://bepatrickdavid.com/):

- tipografia serif di impatto (Playfair Display) + sans (Space Grotesk)
- layout scuro, grana fotografica leggera, marquee animato
- griglia masonry con filtri per categoria
- lightbox con zoom progressivo `foto_web` → `foto_hd`
- admin dati via **Forest Admin** (nessun pannello auth custom nel sito)

Stack: Next.js 16 (App Router), React 19, TypeScript strict, Prisma 7 + `@prisma/adapter-pg`, Neon PostgreSQL, Tailwind CSS 4, Motion (Framer Motion), Zod, deploy target Vercel.

---

## Stato attuale

| Area | Stato |
|------|-------|
| Frontend portfolio | ✅ Completo e funzionante |
| Schema Prisma `PortfolioPhoto` | ✅ Definito |
| Migration DB | ⏳ Da creare (`npx prisma migrate dev`) |
| Seed demo (12 foto Unsplash) | ✅ Script pronto (`prisma/seed.ts`) |
| Forest Admin agent | ✅ Script pronto (`scripts/forest-agent.ts`) |
| `.env` / Neon | ⏳ Da configurare dall'utente |
| Git repository | ❌ Non inizializzato |
| Build produzione | ✅ Passa (`npm run build`, include `prisma generate`) |
| Lint | ✅ Passa (`npm run lint`) |

**Senza `DATABASE_URL`** il sito funziona comunque: usa foto demo hardcoded in `src/lib/photos.ts`.

---

## Cosa è stato fatto (sessione iniziale)

1. **Schema DB** — creato modello `PortfolioPhoto` con `foto_web`, `foto_hd`, `categoria`, `createdAt`.
2. **Frontend** — hero animato, gallery masonry con filtri, lightbox progressive HD, footer.
3. **Data layer** — `getPhotos()` con fallback demo se DB assente o non raggiungibile.
4. **Forest Admin** — agent standalone con `@forestadmin/datasource-sql` (introspezione tabella Prisma).
5. **Pulizia legacy** — rimossi resti del vecchio progetto "cageroom" che rompevano la build.

---

## Cosa è stato rimosso (legacy cageroom)

La cartella conteneva un progetto precedente (booking/auth). Rimosso perché incompatibile col nuovo schema:

| Rimosso | Motivo |
|---------|--------|
| `src/auth.ts`, `src/auth.config.ts` | NextAuth + modello `User` inesistente |
| `src/actions/auth.ts` | signup/login server actions |
| `src/app/login/page.tsx` | pagina vuota, rompeva typecheck |
| `src/app/api/auth/[...nextauth]/route.ts` | route NextAuth |
| `src/app/_lib/env.ts`, `src/app/_lib/prisma.ts` | duplicati; sostituiti da `src/lib/*` |
| `middleware.ts` | protezione route auth/admin non più necessaria |
| `types/next-auth.d.ts` | tipi sessione NextAuth |
| `prisma/migrations/*` | migration del vecchio schema (User, booking, ecc.) |

> **Attenzione:** le migration vecchie non erano versionate in git. Per il nuovo schema serve una migration fresca.

---

## Debito tecnico / cleanup futuro

- `package.json` → campo `"name"` ancora `"cageroom_3.0"`: rinominare quando opportuno.
- Dipendenze **non usate** ancora presenti: `next-auth`, `bcrypt`, `@types/bcrypt`. Rimuovere se non servono più.
- `next.config.ts` → aggiungere host CDN/storage reale delle foto oltre a `images.unsplash.com`.
- Email/social nel footer sono placeholder (`hello@simonascavo.com`, link `#`).
- Contenuti hero/footer: testi provvisori, da sostituire con copy definitivo.

---

## Architettura

```
┌─────────────────────────────────────────────────────────┐
│  Browser                                                │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ Hero        │  │ Gallery      │  │ Lightbox      │  │
│  │ (client)    │  │ (client)     │  │ (client)      │  │
│  └─────────────┘  └──────────────┘  └───────────────┘  │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│  Next.js App Router                                     │
│  src/app/page.tsx (Server Component, revalidate: 60)    │
│       └── getPhotos() → src/lib/photos.ts               │
│               ├── prisma.portfolioPhoto.findMany()      │
│               └── fallback demo se DB assente           │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│  Neon PostgreSQL                                        │
│  tabella PortfolioPhoto                                 │
└───────────────────────────▲─────────────────────────────┘
                            │
┌───────────────────────────┴─────────────────────────────┐
│  Forest Admin Agent (standalone, porta 3310)            │
│  scripts/forest-agent.ts                                │
│  @forestadmin/datasource-sql → introspection tabella    │
└─────────────────────────────────────────────────────────┘
```

### Flusso immagini (web vs HD)

| Campo | Uso | Quando si carica |
|-------|-----|------------------|
| `foto_web` | Griglia, thumbnail, base lightbox | Sempre (lazy in griglia, priority in lightbox) |
| `foto_hd` | Dettaglio/zoom | Solo in lightbox, in background; dissolve quando pronta |

Implementazione: `src/components/lightbox.tsx` — due `<Image>` sovrapposti, transizione opacity su `onLoad` dell'HD.

---

## Struttura file (mappa essenziale)

```
prisma/
  schema.prisma          # modello PortfolioPhoto
  seed.ts                # 12 foto demo Unsplash

scripts/
  forest-agent.ts        # agent Forest Admin standalone

src/
  app/
    layout.tsx           # font Playfair + Space Grotesk, metadata
    page.tsx             # home: Hero + Gallery + Footer, ISR 60s
    globals.css          # tema dark, marquee, grana
  components/
    hero.tsx             # reveal tipografico, marquee
    gallery.tsx          # masonry, filtri categoria, click → lightbox
    lightbox.tsx         # zoom progressivo web → HD
    footer.tsx           # CTA contact
  lib/
    env.ts               # validazione Zod env vars
    prisma.ts            # singleton PrismaClient + pg adapter
    photos.ts            # getPhotos() + fallback demo
    types.ts             # tipo Photo condiviso
  generated/prisma/      # client generato (non editare)
  instrumentation.ts     # importa env.ts all'avvio server
```

---

## Convenzioni da rispettare

Vedi anche `.cursorrules`. In sintesi:

- **Server Component** di default; `"use client"` solo per interattività.
- **Env vars** solo via `src/lib/env.ts`, mai `process.env` sparso.
- **Prisma client** solo da `src/lib/prisma.ts`.
- **Zod** solo ai boundary (form input, env); non validare dati già tipizzati Prisma.
- **Server Actions**: errori nello state, `redirect()` fuori da try/catch.
- **Forest Admin**: agent separato dal sito, nessun admin panel custom.

---

## Variabili d'ambiente

```bash
# Obbligatoria per DB reale e Forest Admin
DATABASE_URL="postgresql://..."

# Forest Admin (onboarding dashboard → Node.js agent → Advanced setup)
FOREST_ENV_SECRET=""
FOREST_AUTH_SECRET=""

# Opzionale (default 3310)
FOREST_AGENT_PORT=3310
```

`DATABASE_URL` è **opzionale per il frontend**: senza, il sito usa le demo.

---

## Comandi

```bash
npm run dev          # sito Next.js (porta 3000)
npm run build        # prisma generate + next build (richiesto su Vercel)
npm run lint         # ESLint
npm run forest       # agent Forest Admin (porta 3310)

npx prisma generate  # rigenera client dopo modifica schema (già in build/postinstall)
npx prisma migrate dev --name <nome>   # prima migration
npx prisma db seed   # popola 12 foto demo
```

> **Nota operativa:** non lasciare `npm run dev` attivo in background nelle sessioni AI se l'utente deve avviarlo dal proprio IDE.

---

## Forest Admin — note importanti

- Il pacchetto `@forestadmin/datasource-prisma` **non esiste** su npm.
- Connettore corretto: `@forestadmin/datasource-sql` — introspetta Postgres e mappa la tabella `PortfolioPhoto` creata da Prisma.
- L'agent **non gira dentro Next.js**: è uno script Node separato che Forest Admin contatta in dev/prod.
- Autenticazione admin gestita interamente da Forest (nessun login custom sul sito portfolio).

Setup: vedi `README.md` sezione Forest Admin.

---

## Frontend — decisioni di design

| Elemento | Scelta |
|----------|--------|
| Palette | `#0d0d0d` ink, `#f4f1ec` paper, `#c8b89a` accent |
| Font display | Playfair Display (titoli, corsivo su cognome) |
| Font body | Space Grotesk |
| Griglia | CSS columns masonry, 1/2/3 colonne responsive |
| Animazioni | Motion: reveal hero, whileInView gallery, layout filter, lightbox scale/fade |
| Filtri | Per valore `categoria` (stringa libera nel DB) |
| ISR | `revalidate = 60` su `page.tsx` — aggiornamenti Forest visibili entro 60s |

---

## Prossimi passi suggeriti

1. Creare database Neon e file `.env` con `DATABASE_URL`.
2. Eseguire `npx prisma migrate dev --name init_portfolio_photo`.
3. Opzionale: `npx prisma db seed`.
4. Configurare Forest Admin e avviare `npm run forest`.
5. Sostituire URL demo con CDN/storage reale delle foto di Simona.
6. Rimuovere dipendenze legacy (`next-auth`, `bcrypt`) se confermato non servono.
7. Inizializzare git e fare primo commit.
8. Aggiornare copy, email, link social nel footer.

---

## Per agenti AI (Cursor)

Prima di modificare:

1. Leggi questo file e `.cursorrules`.
2. Leggi `node_modules/next/dist/docs/` per API Next.js 16 (breaking changes vs training data).
3. Non reintrodurre auth custom: l'admin è Forest Admin.
4. Non aggiungere campi a `PortfolioPhoto` senza richiesta esplicita.
5. Mantieni la separazione `foto_web` / `foto_hd` per performance.
6. Dopo modifiche a `schema.prisma`: `npx prisma generate` + nuova migration.
