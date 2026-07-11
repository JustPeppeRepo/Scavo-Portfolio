# Simona Scavo — Memoria di progetto

Ultimo aggiornamento: 2026-07-11

## Regola implementazione

**Non usare mai API o funzioni sperimentali** (né flag `experimental_*` in Next.js, né React experimental, né Node `--experimental-*`). Solo API stabili e documentate.

---

## Stato attuale

| Area | Stato |
|------|-------|
| Frontend portfolio | ✅ |
| Pagina `/servizi` | ✅ |
| Pagine categoria `/portfolio/[slug]` | ✅ |
| Categorie dinamiche da DB | ✅ |
| Admin `/admin` (Better Auth) | ✅ |
| Gestione categorie + copertine | ✅ |
| Pipeline upload HD → web (sharp + R2/MinIO) | ✅ |
| Storage Cloudflare R2 (MinIO dev provvisorio) | ✅ |
| Sicurezza admin (sessione, rate limit, headers) | ✅ |
| SEO (OG, JSON-LD, sitemap categorie) | ✅ |
| Performance (lightbox lazy HD, dynamic import) | ✅ |
| Responsività + a11y (gallery URL, touch, skip link) | ✅ |
| Dev locale senza DB (fallback demo) | ✅ |
| Build + lint | ✅ |

---

## Modello dati (Prisma + Neon)

### Portfolio

- **`PortfolioCategory`**: `name`, `slug` (unique), `description` (testo breve home/showcase), `pageDescription` (testo lungo pagina categoria, paragrafi separati da `\n\n`), `coverUrl`, `sortOrder`
- **`PortfolioPhoto`**: FK `categoryId` → categoria, `foto_web`, `foto_hd`, `createdAt`

Migrazioni principali:

- `20260708202217_init_portfolio_and_auth` — foto + modelli Better Auth
- `20260709132400_portfolio_categories` — categorie dinamiche, FK su foto

### Auth (Better Auth)

Modelli `User`, `Session`, `Account`, `Verification`. Signup disabilitato; un solo admin creato con `npm run admin:create`.

---

## Pagine pubbliche

| Route | Contenuto |
|-------|-----------|
| `/` | Hero, showcase categorie da DB, about, contatti |
| `/portfolio` | Gallery con filtro `?categoria=` sincronizzato all'URL |
| `/portfolio/[slug]` | Dettaglio categoria: copertina, `pageDescription`, anteprima foto, link alla gallery filtrata |
| `/servizi` | Lista servizi da categorie con almeno 1 foto (`pageExcerpt` dal primo paragrafo di `pageDescription`) |
| `/contatti` | Email, social, mappa Google Maps embed |

**Titoletti nelle descrizioni**: parole interamente MAIUSCOLE in `pageDescription` vengono renderizzate con `font-display` via `FormattedDescription` (`src/lib/rich-text.ts`).

**Lightbox**: in griglia solo `foto_web`; HD caricato on-demand all'apertura.

---

## Admin (`/admin`)

### Gestione categorie (`admin-category-manager`)

- Crea / modifica / elimina categorie
- Campi: nome, descrizione breve, descrizione pagina (`pageDescription`), ordine (`sortOrder` 0–999)
- Upload copertina: multipart → sharp web → R2/MinIO → `coverUrl` con cache-bust (`?v=`)
- Limiti campo in `src/lib/category-form.ts` (nome 80, descrizione 1000, pageDescription 2000)

### Upload foto (`admin-upload-zone`)

- Richiede almeno una categoria creata
- Batch multi-file con concorrenza 3
- Select categoria per batch (non testo libero)
- Tabella foto: modifica categoria singola / bulk, eliminazione singola / bulk

### Protezione accesso

- `src/proxy.ts` (ex middleware, convenzione Next.js 16) su `/admin/*` e `/api/admin/*`
- Login `/admin/login` sempre raggiungibile (evita loop se cookie presente ma sessione scaduta)
- Layout login reindirizza a `/admin` se già autenticato
- Sessione validata su layout dashboard, Server Actions e route API admin

---

## Storage immagini (R2 / MinIO)

Neon resta il database. **Solo i file immagine** sono su object storage S3-compatible:

- **Development**: MinIO su `http://127.0.0.1:9000` (provvisorio)
- **Production**: Cloudflare R2

Client ibrido in `src/lib/r2.ts` (`@aws-sdk/client-s3`).

---

## Pipeline upload (2026-07-11)

Flusso **server-side unificato** (multipart, niente upload client diretto):

```
POST /api/admin/register-photo   (file + categoryId) → persistPortfolioPhotoFromBuffer()
POST /api/admin/category-cover   (file + categoryId) → persistCategoryCoverFromBuffer()
```

### Route API

| Route | Ruolo |
|-------|-------|
| `POST /api/admin/register-photo` | Sharp web + upload HD/web su R2 + insert `PortfolioPhoto` |
| `POST /api/admin/category-cover` | Sharp cover web + update `coverUrl`, cleanup copertina precedente |

### Logica condivisa (`src/lib/admin/persist-uploads.ts`)

- `processPhotoWeb` / `processCoverWeb` (sharp)
- `putImageBuffer` → `PutObjectCommand` su R2/MinIO (`src/lib/storage/upload.ts`)
- Rollback oggetti storage su errore DB; cleanup copertina precedente
- `isAllowedStorageUrl` — accetta solo URL sotto `R2_PUBLIC_DOMAIN`
- `safeRevalidatePublicPaths()` post-mutazione

### Object keys

| Tipo | Key |
|------|-----|
| Foto HD | `photos/{uploadId}/hd.{ext}` |
| Foto web | `photos/{uploadId}/web.webp` |
| Cover web | `categories/{categoryId}/cover.webp` |

### Parametri sharp

- Foto web: max lato 1400 px, WebP q80
- Cover web: max lato 1600 px, WebP q82
- HD portfolio: file originale (non ri-elaborato)

### Frontend immagini

- `SafeImage` (`unoptimized={true}`) su gallery, lightbox, showcase, admin
- Immagini già ottimizzate server-side → niente Vercel Image Optimization

---

## Dev locale senza database

- `DATABASE_URL` **opzionale** in dev (`src/lib/env.ts`)
- Senza DB: `prisma === undefined`, sito pubblico usa fallback Unsplash (`src/lib/photos.ts`, `src/lib/categories.ts`)
- Admin e auth **richiedono** DB + storage R2/MinIO
- Query DB in dev con timeout 5 s (`withTimeout` in `categories.ts` / `photos.ts`; `connectionTimeoutMillis` nel pool pg)
- `npm run dev` usa `--webpack` (evita freeze in compilazione locale)

---

## Sicurezza

- Signup disabilitato (`disableSignUp: true`)
- Proxy cookie sessione su admin
- Rate limit login: 10 tentativi / 15 min per IP (`src/lib/rate-limit.ts`)
- Security headers in `next.config.ts`
- `trustedOrigins` in Better Auth
- URL storage consentiti solo sotto `R2_PUBLIC_DOMAIN` configurato
- Env obbligatorie in prod runtime (`validateRuntimeEnv`, `requireAdminEnv`, `requireStorageEnv`)

---

## SEO e asset

- `opengraph-image.tsx` dinamico; favicon statico `src/app/icon.svg` (sostituisce `icon.tsx` per compatibilità build)
- JSON-LD con `sameAs` e `image`
- `generateMetadata` per `/portfolio/[slug]` (OG da `coverUrl`)
- Sitemap: `/`, `/portfolio`, `/servizi`, `/portfolio/[slug]`, `/contatti`
- `robots.txt` disallow `/admin`
- `not-found.tsx` con `noindex`
- Link social reali in `src/lib/site.ts` (Instagram, Facebook, WhatsApp)

---

## UI / UX recenti

- Pulsante WhatsApp fisso (`WhatsAppFloat` in layout root)
- Mappa Google Maps nella sezione contatti
- Layout showcase/servizi con copertine sfalsate
- `theme-init.js` + `suppressHydrationWarning` per tema (fix hydration)
- Skip link “Vai al contenuto”
- Menu mobile con body scroll lock

---

## File chiave

| Path | Ruolo |
|------|-------|
| `src/lib/r2.ts` | Client S3 ibrido, URL pubblici, put/delete |
| `src/lib/storage/upload.ts` | `putImageBuffer`, `deleteStorageObject` |
| `src/lib/storage/photos.ts` | Object keys, MIME, fetch con retry |
| `src/lib/admin/persist-uploads.ts` | Persistenza foto e copertine |
| `src/lib/revalidate-public.ts` | Revalidazione cache pagine pubbliche |
| `src/lib/prisma.ts` | Singleton Prisma + `requirePrisma()` |
| `src/lib/env.ts` | Unico accesso env; helper auth/admin/storage |
| `src/proxy.ts` | Gate admin (cookie sessione) |
| `src/components/SafeImage.tsx` | next/image con `unoptimized` |
| `src/actions/admin/categories.ts` | CRUD categorie + cover |
| `src/actions/admin/photos.ts` | Delete/bulk, register (SA legacy) |

---

## Rimosso

- **Forest Admin** (agent, schema, route `/forest`) — sostituito da admin interno
- **Vercel Blob** (`@vercel/blob`, `/api/admin/upload`, token HMAC upload)
- **`src/lib/blob/`** — sostituito da `src/lib/r2.ts` + `src/lib/storage/`
- **`icon.tsx`** — sostituito da `icon.svg` statico

---

## Revisione base (2026-07-08)

Contenuti ancora validi dalla revisione iniziale:

- Sharp single-pass con `.clone()` dove servono varianti multiple
- Lightbox: HD lazy dopo web ready; `next/dynamic`
- `priority` su prima immagine gallery e prima card showcase
- Gallery: filtri URL `?categoria=`, categoria visibile su touch
- Card admin mobile (no tabella orizzontale)
- Footer con link social

---

## Changelog 2026-07-09 → 2026-07-11

- Categorie dinamiche in DB con admin CRUD e copertine
- Pagina `/servizi` e route `/portfolio/[slug]`
- Riscrittura pipeline upload (handleUpload + API dedicate register/cover)
- Fix multipli upload conflitti, build, hydration, link social, layout copertine
- Dev: timeout DB, `--webpack`, fallback senza Neon
- Formattazione titoletti MAIUSCOLI nelle descrizioni pagina
- Migrazione storage Vercel Blob → R2/MinIO (upload server-side multipart)
- `SafeImage` per evitare doppia ottimizzazione Vercel

---

## Env richieste

Vedi [`.env.example`](.env.example).

| Variabile | Dev | Prod |
|-----------|-----|------|
| `DATABASE_URL` | Opzionale (fallback demo) | Obbligatoria |
| `BETTER_AUTH_SECRET` | Opzionale (secret dev) | Obbligatoria |
| `BETTER_AUTH_URL` | Opzionale | Obbligatoria |
| `R2_ACCESS_KEY_ID` | Per admin/upload | Obbligatoria |
| `R2_SECRET_ACCESS_KEY` | Per admin/upload | Obbligatoria |
| `R2_BUCKET_NAME` | Per admin/upload | Obbligatoria |
| `R2_ENDPOINT_LOCAL` | MinIO (default `127.0.0.1:9000`) | — |
| `R2_ACCOUNT_ID` | — | Obbligatoria |
| `R2_PUBLIC_DOMAIN` | MinIO bucket URL | Obbligatoria (pub R2 o custom) |
| `NEXT_PUBLIC_SITE_URL` | Consigliata | Consigliata (SEO) |

MinIO dev: creare bucket e policy lettura pubblica. Prod: abilitare public access su R2 o dominio custom.

## Comandi

```bash
npm run dev          # next dev --webpack
npm run build        # prisma generate && next build
npm run lint
npm run admin:create # richiede ADMIN_EMAIL + ADMIN_PASSWORD
npx prisma migrate dev
npx prisma db seed   # opzionale: 12 foto demo
```
