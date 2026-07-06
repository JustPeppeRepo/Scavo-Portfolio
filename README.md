# Simona Scavo — Portfolio fotografico

Portfolio editoriale (ispirazione: bepatrickdavid.com) costruito con Next.js 16 (App Router), Prisma 7 + Neon PostgreSQL, Motion (Framer Motion) e Tailwind CSS 4. Admin dei dati tramite Forest Admin.

> Per architettura, decisioni e stato del lavoro: **[docs/PROJECT.md](./docs/PROJECT.md)**

## Setup

1. Crea un file `.env` nella root:

```bash
# Neon PostgreSQL (dashboard Neon -> Connection string; sslmode=require va bene, normalizzato a verify-full in app)
DATABASE_URL="postgresql://user:password@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require"

# Forest Admin — valori forniti durante l'onboarding "Within your app"
FOREST_ENV_SECRET=""
FOREST_AUTH_SECRET=""
```

2. Installa le dipendenze e applica lo schema al database:

```bash
npm install
npx prisma migrate dev --name init_portfolio_photo
npx prisma db seed   # opzionale: 12 foto demo
npm run forest:schema   # genera .forestadmin-schema.json + forest-introspection.json
```

3. Avvia il sito:

```bash
npm run dev
```

> Senza `DATABASE_URL` il sito funziona comunque con foto di esempio (vedi `src/lib/photos.ts`).

## Forest Admin (in-app su Next.js + Vercel)

L'agent Forest è integrato nel progetto Next.js sulla rotta **`/forest`**. Il pannello admin resta su [app.forestadmin.com](https://app.forestadmin.com); Forest chiama il tuo backend per CRUD sul database.

### Setup dashboard

1. Su [forestadmin.com](https://www.forestadmin.com) crea un progetto → **"Within your app"** + Express.
2. **Application URL:**
   - Dev: `http://localhost:3000`
   - Prod: `https://<tuo-progetto>.vercel.app`
3. Copia `FOREST_ENV_SECRET` e `FOREST_AUTH_SECRET` nel `.env` locale e su Vercel.
4. Avvia `npm run dev` → la dashboard smette di ricevere 404 su `/forest`.
5. Completa l'onboarding → collection `PortfolioPhoto` visibile → CRUD foto.

### Variabili Vercel (Production + Preview)

| Variabile | Obbligatoria |
|-----------|--------------|
| `DATABASE_URL` | Sì |
| `FOREST_ENV_SECRET` | Sì |
| `FOREST_AUTH_SECRET` | Sì |

### File da committare per Vercel

Dopo `npm run forest:schema`, committa:

- `.forestadmin-schema.json`
- `forest-introspection.json`

Riesegui `npm run forest:schema` dopo ogni modifica a `schema.prisma`.

### Note tecniche

- `@forestadmin/datasource-prisma` **non esiste** su npm. Si usa `@forestadmin/datasource-sql` sullo stesso Postgres Neon di Prisma.
- Fallback dev standalone: `npm run forest` (porta 3310, script legacy).

## Struttura

- `prisma/schema.prisma` — modello `PortfolioPhoto`
- `src/app/forest/[[...slug]]/route.ts` — Route Handler catch-all Forest Admin
- `src/lib/forest/agent.ts` — singleton agent + Express
- `src/lib/forest/handle-request.ts` — bridge Next.js → Express
- `src/lib/prisma.ts` — singleton PrismaClient (sito portfolio)
- `scripts/generate-forest-schema.ts` — genera artefatti Forest per Vercel
