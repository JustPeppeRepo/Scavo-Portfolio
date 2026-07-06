# Simona Scavo — Portfolio fotografico

Portfolio editoriale (ispirazione: bepatrickdavid.com) costruito con Next.js 16 (App Router), Prisma 7 + Neon PostgreSQL, Motion (Framer Motion) e Tailwind CSS 4. Admin dei dati tramite Forest Admin.

> Per architettura, decisioni e stato del lavoro: **[docs/PROJECT.md](./docs/PROJECT.md)**

## Setup

1. Crea un file `.env` nella root:

```bash
# Neon PostgreSQL (dashboard Neon -> Connection string, con ?sslmode=require)
DATABASE_URL="postgresql://user:password@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require"

# Forest Admin — valori forniti durante l'onboarding "Node.js agent (Advanced setup)"
FOREST_ENV_SECRET=""
FOREST_AUTH_SECRET=""

# Porta locale dell'agent Forest (facoltativa, default 3310)
FOREST_AGENT_PORT=3310
```

2. Installa le dipendenze e applica lo schema al database:

```bash
npm install
npx prisma migrate dev --name init_portfolio_photo
npx prisma db seed   # opzionale: 12 foto demo
```

3. Avvia il sito:

```bash
npm run dev
```

> Senza `DATABASE_URL` il sito funziona comunque con foto di esempio (vedi `src/lib/photos.ts`).

## Forest Admin

Il pannello admin non vive nel sito: è un **agent Node standalone** (`scripts/forest-agent.ts`) che espone il database a Forest Admin, con autenticazione gestita interamente da Forest.

1. Su [forestadmin.com](https://www.forestadmin.com) crea un progetto → "Node.js agent" → **Advanced setup**.
2. Copia `FOREST_ENV_SECRET` e `FOREST_AUTH_SECRET` mostrati durante l'onboarding nel `.env`.
3. Avvia l'agent in locale:

```bash
npm run forest
```

4. Completa l'onboarding sulla dashboard: la collection `PortfolioPhoto` appare automaticamente (introspezione della tabella creata da Prisma).

Nota: il pacchetto `@forestadmin/datasource-prisma` non esiste; il connettore ufficiale per Postgres/Prisma è `@forestadmin/datasource-sql`.

## Struttura

- `prisma/schema.prisma` — modello `PortfolioPhoto` (`foto_web` per la griglia, `foto_hd` per la lightbox)
- `src/lib/prisma.ts` — singleton PrismaClient con adapter `pg`
- `src/lib/photos.ts` — data access + fallback demo
- `src/components/gallery.tsx` — griglia masonry con filtri per categoria e animazioni di ingresso
- `src/components/lightbox.tsx` — zoom progressivo: mostra subito `foto_web`, dissolve su `foto_hd` appena caricata
- `scripts/forest-agent.ts` — agent Forest Admin standalone
