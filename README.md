# Simona Scavo — Portfolio fotografico

Portfolio editoriale costruito con Next.js 16, Prisma 7 + Neon PostgreSQL, Cloudflare R2 (MinIO in dev), Better Auth e Tailwind CSS 4.

> Architettura e stato: **[docs/PROJECT.md](./docs/PROJECT.md)** · Indice rotte: **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)**

## Setup

1. Crea `.env` nella root:

```bash
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET=""          # openssl rand -base64 32
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"   # opzionale in dev

# Storage immagini — MinIO locale in development
R2_ACCESS_KEY_ID="minioadmin"
R2_SECRET_ACCESS_KEY="minioadmin"
R2_BUCKET_NAME="simo-portfolio"
R2_ENDPOINT_LOCAL="http://127.0.0.1:9000"
R2_PUBLIC_DOMAIN="http://127.0.0.1:9000/simo-portfolio"
```

2. **MinIO** — scarica il binario e avvia (terminale separato):

```bash
npm run minio:install   # una volta: scarica minio.exe in .minio-bin/
npm run minio           # avvia server su :9000, console su :9001
```

Crea bucket + policy lettura pubblica via npm:

```bash
npm run storage:setup
```

3. Installa dipendenze e applica lo schema:

```bash
npm install
npx prisma migrate dev
npm run admin:create   # richiede ADMIN_EMAIL e ADMIN_PASSWORD nel .env
npx prisma db seed     # opzionale: 12 foto demo Unsplash
```

4. Avvia il sito:

```bash
npm run dev
```

> Senza `DATABASE_URL` il sito pubblico usa foto demo (`src/lib/photos.ts`). L'admin richiede DB e storage R2/MinIO configurati.

## Admin (`/admin`)

- Login email/password (Better Auth, **signup disabilitato**)
- **Gestione categorie**: crea/modifica nome, descrizione home, descrizione pagina, copertina e ordine
- Upload bulk di foto **HD** → assegnazione a categoria esistente
- Modifica/eliminazione singola o in massa (Neon + R2/MinIO)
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
| `R2_ACCOUNT_ID` | Sì |
| `R2_ACCESS_KEY_ID` | Sì |
| `R2_SECRET_ACCESS_KEY` | Sì |
| `R2_BUCKET_NAME` | Sì |
| `R2_PUBLIC_DOMAIN` | Sì (dominio pub R2 o custom) |
| `NEXT_PUBLIC_SITE_URL` | Sì (canonical, sitemap, OG) |
| `GOOGLE_PLACES_API_KEY` | Consigliata (recensioni homepage) |
| `GOOGLE_PLACES_ID` | Consigliata (Place ID attività Maps) |

Modello dati: `PortfolioCategory` (nome, slug, descrizioni, copertina) + `PortfolioPhoto` collegata via `categoryId`.

**SEO e recensioni:** vedi [docs/PROJECT.md](./docs/PROJECT.md) → sezione *Roadmap — piano operativo*.

## Struttura

- `prisma/schema.prisma` — `PortfolioCategory`, `PortfolioPhoto` + modelli Better Auth
- `src/app/admin/` — pannello admin protetto
- `src/lib/r2.ts` — client S3 ibrido (MinIO dev / R2 prod)
- `src/lib/admin/persist-uploads.ts` — upload sharp + persistenza DB
- `src/app/api/admin/register-photo/` — upload foto multipart
- `src/app/api/admin/category-cover/` — upload copertina multipart
