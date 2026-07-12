# Simona Scavo — Memoria di progetto

Ultimo aggiornamento: 2026-07-12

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
| Upload presigned R2 per file > 4 MB | ✅ |
| Widget spazio R2 in admin (10 GB free) | ✅ |
| Storage Cloudflare R2 (MinIO dev provvisorio) | ✅ |
| Sicurezza admin (sessione, rate limit, CSP, headers) | ✅ |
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

### Widget storage R2 (`admin-storage-usage`)

- Mostra spazio usato / 10 GB gratuiti Cloudflare R2, barra progresso e avvisi al 75% / 90%
- Calcolo via `ListObjectsV2` con **cache 2 min**; pulsante **Aggiorna** invalida cache
- Si aggiorna anche dopo upload/eliminazione foto

### Gestione categorie (`admin-category-manager`)

- Crea / modifica / elimina categorie
- Campi: nome, descrizione breve, descrizione pagina (`pageDescription`), ordine (`sortOrder` 0–999)
- Upload copertina: multipart (≤ 4 MB) o presigned PUT su R2 (> 4 MB) → sharp web → `coverUrl` con cache-bust (`?v=`)
- Limiti campo in `src/lib/category-form.ts` (nome 80, descrizione 1000, pageDescription 2000)

### Upload foto (`admin-upload-zone`)

- Richiede almeno una categoria creata
- Batch multi-file con concorrenza 3
- Select categoria per batch (non testo libero)
- File ≤ 4 MB: multipart su Vercel; file > 4 MB: presigned PUT diretto su R2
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

Client ibrido in `src/lib/r2.ts` (`@aws-sdk/client-s3` + presigned PUT).

### CORS (obbligatorio per upload presigned in produzione)

In dev: `npm run storage:setup` configura CORS MinIO.

In prod: Cloudflare dashboard → bucket R2 → Settings → CORS. Template in [`docs/r2-cors-production.json`](./r2-cors-production.json) (sostituire origin con URL del sito). Methods: `GET`, `PUT`, `HEAD`.

---

## Pipeline upload (2026-07-12)

Flusso **ibrido** — multipart sotto 4 MB, presigned sopra (limite body Vercel):

```
≤ 4 MB:
  POST /api/admin/register-photo (multipart) → persistPortfolioPhotoFromBuffer()
  POST /api/admin/category-cover (multipart) → persistCategoryCoverFromBuffer()

> 4 MB:
  POST /api/admin/presign-photo → PUT R2 → POST register-photo (JSON) → persistPortfolioPhotoFromHdKey()
  POST /api/admin/presign-category-cover → PUT R2 → POST category-cover (JSON) → persistCategoryCoverFromSourceKey()
```

Validazione: metadati file + **sharp metadata** sui buffer (formato reale JPEG/PNG/WebP).

### Route API

| Route | Ruolo |
|-------|-------|
| `POST /api/admin/presign-photo` | URL presigned PUT per HD |
| `POST /api/admin/register-photo` | Multipart o completamento presigned |
| `POST /api/admin/presign-category-cover` | URL presigned PUT sorgente copertina |
| `POST /api/admin/category-cover` | Multipart o completamento presigned copertina |

### Logica condivisa (`src/lib/admin/persist-uploads.ts`)

- `processPhotoWeb` / `processCoverWeb` (sharp)
- `putImageBuffer` → `PutObjectCommand` su R2/MinIO (`src/lib/storage/upload.ts`)
- Rollback oggetti storage su errore DB; rollback HD se web fallisce
- Delete foto: prima Neon, poi cleanup R2
- Delete copertina precedente **dopo** update DB
- `isAllowedStorageUrl` — accetta solo URL sotto `R2_PUBLIC_DOMAIN`
- `safeRevalidatePublicPaths()` post-mutazione

### Object keys

| Tipo | Key |
|------|-----|
| Foto HD | `photos/{uploadId}/hd.{ext}` |
| Foto web | `photos/{uploadId}/web.webp` |
| Cover web | `categories/{categoryId}/cover.webp` |
| Cover sorgente (presigned) | `categories/{categoryId}/incoming/{uploadId}/source.{ext}` |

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
- Proxy cookie sessione su admin; sessione validata server-side su layout/API/SA
- Rate limit login: 10 tentativi / 15 min per IP (`src/lib/rate-limit.ts`)
  - **Upstash Redis REST** se `UPSTASH_REDIS_REST_*` configurati (distribuito su Vercel)
  - Altrimenti fallback in-memory per istanza
- Security headers + **Content-Security-Policy** in `next.config.ts`
- `trustedOrigins` in Better Auth
- URL storage consentiti solo sotto `R2_PUBLIC_DOMAIN` configurato
- Env obbligatorie in prod runtime (`validateRuntimeEnv`, `requireAdminEnv`, `requireStorageEnv`)

---

## SEO e asset

- `opengraph-image.tsx` dinamico; favicon statico `src/app/icon.svg` (sostituisce `icon.tsx` per compatibilità build)
- JSON-LD con `sameAs` e `image`
- `generateMetadata` per `/portfolio/[slug]` (OG da `coverUrl`)
- Sitemap: `/`, `/portfolio`, `/servizi`, `/portfolio/[slug]`, `/contatti`
- `robots.txt` disallow `/admin` e `/api/admin`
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
| `src/lib/r2.ts` | Client S3, URL pubblici, put/delete/presign |
| `src/lib/storage/upload.ts` | `putImageBuffer`, `deleteStorageObject` |
| `src/lib/storage/photos.ts` | Object keys, MIME |
| `src/lib/storage/usage.ts` | Calcolo spazio R2 + cache |
| `src/lib/admin/persist-uploads.ts` | Persistenza foto e copertine |
| `src/lib/admin/upload-validation.ts` | Limiti file, sharp metadata |
| `src/lib/revalidate-public.ts` | Revalidazione cache pagine pubbliche |
| `src/lib/prisma.ts` | Singleton Prisma + `requirePrisma()` |
| `src/lib/env.ts` | Unico accesso env; helper auth/admin/storage |
| `src/proxy.ts` | Gate admin (cookie sessione) |
| `src/components/SafeImage.tsx` | next/image con `unoptimized` |
| `src/components/admin/admin-storage-usage.tsx` | Widget quota R2 |
| `src/actions/admin/categories.ts` | CRUD categorie |
| `src/actions/admin/photos.ts` | Delete/bulk, update categoria |

---

## Rimosso

- **Forest Admin** (agent, schema, route `/forest`) — sostituito da admin interno
- **Vercel Blob** (`@vercel/blob`, `/api/admin/upload`, token HMAC upload)
- **`src/lib/blob/`** — sostituito da `src/lib/r2.ts` + `src/lib/storage/`
- **`icon.tsx`** — sostituito da `icon.svg` statico
- **Server Actions legacy** `registerPhoto` / `updateCategoryCover` — sostituite da API multipart/presigned

---

## Changelog 2026-07-12

- Upload ibrido multipart + presigned R2 (> 4 MB) per foto e copertine
- Widget admin spazio R2 con cache e pulsante Aggiorna
- CSP, validazione immagini con sharp metadata, env centralizzata in `r2.ts`
- Rate limit login con Upstash opzionale
- Rollback storage migliorato; delete foto DB-first
- `.env.example`, template CORS produzione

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
| `UPSTASH_REDIS_REST_URL` | — | Consigliata (rate limit distribuito) |
| `UPSTASH_REDIS_REST_TOKEN` | — | Consigliata (rate limit distribuito) |

MinIO dev: `npm run storage:setup` (bucket, policy lettura, CORS). Prod: public access + CORS su R2 (vedi `docs/r2-cors-production.json`).

## Comandi

```bash
npm run dev          # next dev --webpack
npm run build        # prisma generate && next build
npm run lint
npm run admin:create # richiede ADMIN_EMAIL + ADMIN_PASSWORD
npm run storage:setup # MinIO dev: bucket + CORS
npx prisma migrate dev
npx prisma db seed   # opzionale: 12 foto demo
```
