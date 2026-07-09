# Simona Scavo — Portfolio fotografico

Portfolio editoriale costruito con Next.js 16, Prisma 7 + Neon PostgreSQL, Vercel Blob, Better Auth e Tailwind CSS 4.

> Architettura e stato: **[docs/PROJECT.md](./docs/PROJECT.md)**

## Setup

1. Crea `.env` nella root:

```bash
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET=""          # openssl rand -base64 32
BETTER_AUTH_URL="http://localhost:3000"
BLOB_READ_WRITE_TOKEN=""       # Vercel Blob store
NEXT_PUBLIC_SITE_URL="http://localhost:3000"   # opzionale in dev
```

2. Installa dipendenze e applica lo schema:

```bash
npm install
npx prisma migrate dev
npm run admin:create   # richiede ADMIN_EMAIL e ADMIN_PASSWORD nel .env
npx prisma db seed     # opzionale: 12 foto demo Unsplash
```

3. Avvia il sito:

```bash
npm run dev
```

> Senza `DATABASE_URL` il sito pubblico usa foto demo (`src/lib/photos.ts`). L'admin richiede DB e Blob configurati.

## Admin (`/admin`)

- Login email/password (Better Auth, **signup disabilitato**)
- **Gestione categorie**: crea/modifica nome, descrizione home, descrizione pagina (futura), copertina e ordine
- Upload bulk di foto **HD** → assegnazione a categoria esistente (select, non testo libero)
- Modifica/eliminazione singola o in massa (Neon + Vercel Blob)
- HD visibile solo in lightbox sul sito pubblico

> Flusso consigliato: crea le categorie → carica copertina e descrizioni → carica le foto.

### Creare l'utente admin (una tantum)

```bash
ADMIN_EMAIL="simona@example.com" ADMIN_PASSWORD="password-sicura-12+" npm run admin:create
```

### Variabili Vercel (Production)

| Variabile | Obbligatoria |
|-----------|--------------|
| `DATABASE_URL` | Sì |
| `BETTER_AUTH_SECRET` | Sì |
| `BETTER_AUTH_URL` | Sì (URL produzione) |
| `BLOB_READ_WRITE_TOKEN` | Sì |
| `NEXT_PUBLIC_SITE_URL` | Consigliata (SEO) |

Modello dati: `PortfolioCategory` (nome, slug, descrizioni, copertina) + `PortfolioPhoto` collegata via `categoryId`.

## Struttura

- `prisma/schema.prisma` — `PortfolioCategory`, `PortfolioPhoto` + modelli Better Auth
- `src/app/admin/` — pannello admin protetto
- `src/lib/auth.ts` — Better Auth + Prisma adapter
- `src/actions/admin/photos.ts` — mutazioni foto
- `src/app/api/admin/upload/route.ts` — token upload Blob autenticato
