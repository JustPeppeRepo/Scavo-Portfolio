# Simona Scavo — Memoria di progetto

Ultimo aggiornamento: 2026-08-05

## Regola implementazione

**Non usare mai API o funzioni sperimentali** (né flag `experimental_*` in Next.js, né React experimental, né Node `--experimental-*`). Solo API stabili e documentate.

**Indice rotte e struttura:** [`PROJECT_STRUCTURE.md`](../PROJECT_STRUCTURE.md)

---

## Stato attuale

| Area | Stato |
|------|-------|
| Frontend portfolio | ✅ |
| Pagina `/servizi` | ✅ |
| Pagine categoria `/portfolio/[slug]` | ✅ |
| Pagina `/privacy` | ✅ |
| Categorie dinamiche da DB | ✅ |
| Admin `/admin` (Better Auth) | ✅ |
| Gestione categorie + copertine | ✅ |
| Pipeline upload HD → web (sharp + R2/MinIO) | ✅ |
| Upload presigned R2 per file > 4 MB | ✅ |
| Widget spazio R2 in admin (10 GB free) | ✅ |
| Storage Cloudflare R2 (MinIO dev) | ✅ |
| Sicurezza (sessione, rate limit, CSP, HSTS, headers) | ✅ |
| SEO copy allineato (maternity/newborn/smash cake) | ✅ |
| SEO tecnico (OG, JSON-LD, sitemap, robots, canonical) | ✅ |
| Web manifest PWA (`manifest.ts`) | ✅ |
| Documentazione struttura (`PROJECT_STRUCTURE.md`) | ✅ |
| Recensioni Google in homepage (Places API) | ✅ codice · ⏳ env prod |
| Performance (lightbox lazy HD, dynamic import) | ✅ |
| Responsività + a11y (gallery URL, touch, skip link) | ✅ |
| Dev locale senza DB (fallback demo) | ✅ |
| Build + lint | ✅ |
| JSON-LD recensioni (`AggregateRating`) | ❌ non previsto (policy Google) |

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
| `/` | Hero, about, showcase categorie da DB, **recensioni Google** (se env configurate), footer |
| `/portfolio` | Gallery con filtro `?categoria=` sincronizzato all'URL |
| `/portfolio/[slug]` | Dettaglio categoria: copertina, `pageDescription`, anteprima foto, link alla gallery filtrata |
| `/servizi` | Lista servizi da categorie con almeno 1 foto (`pageSections` da `pageDescription`) |
| `/contatti` | Email, social, mappa Google Maps embed |

**Titoletti / sezioni in `pageDescription`**: ogni riga interamente MAIUSCOLA apre una sezione (`splitDescriptionSections` in `src/lib/rich-text.ts`). La prima resta accanto alla foto; le successive vanno in una strip flex full-width con sfondi dalla palette. Parole MAIUSCOLE nel body usano lo stile etichetta via `FormattedDescription`.

**Lightbox**: in griglia solo `foto_web`; HD caricato on-demand all'apertura.

---

## Admin (`/admin`)

### Widget storage R2 (`admin-storage-usage`)

- Mostra spazio usato / 10 GB gratuiti Cloudflare R2, barra progresso e avvisi al 75% / 90%
- Stima da **database** (`storageBytes` / `coverStorageBytes`) con **cache 2 min** — zero operazioni R2 in lettura normale
- Pulsante **Sincronizza da R2** esegue `ListObjectsV2` (Class A) e allinea i totali nel DB; invalida cache tag `r2-bucket-usage`
- Dopo upload/eliminazione foto i totali DB si aggiornano e la cache usage viene invalidata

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

### Recensioni Google (`admin-google-reviews`)

- Mostra conteggio recensioni in homepage e media, se `GOOGLE_PLACES_*` configurati
- Pulsante **Aggiorna** invalida cache (`google-reviews` tag, 24 h)
- Senza env: messaggio guida in dashboard (il codice è già pronto)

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

## Recensioni Google (Places API)

Integrazione **già implementata** — attivazione solo via env (Google Cloud Console).

### Flusso

```
Google Business Profile (recensioni utenti)
        ↓
Places API (New) — server-side, cache 24 h
        ↓
Homepage: widget GoogleReviews (testo + stelle + link Maps)
        ↓
Admin: widget stato + refresh manuale cache
```

### File

| Path | Ruolo |
|------|-------|
| `src/lib/google-reviews.ts` | Fetch Places API, Zod, cache `unstable_cache` |
| `src/components/google-reviews.tsx` | UI carousel recensioni in homepage |
| `src/components/admin/admin-google-reviews.tsx` | Stato in dashboard |
| `src/actions/admin/reviews.ts` | Invalidazione cache |

### Cosa fa / non fa

| Effetto | Sì / No |
|---------|---------|
| Mostra recensioni reali in homepage | ✅ (con env) |
| Testo recensioni nel HTML indicizzabile | ✅ |
| Link al profilo Google Maps | ✅ |
| Stelline rich snippet su `simonascavo.com` in Google Search | ❌ (policy “self-serving”) |
| Stelline su Google Maps / Business Profile | ✅ (profilo GBP, non il sito) |
| JSON-LD `AggregateRating` sul sito | ❌ **non previsto** — basso ROI, rischio policy |

> **Nota:** collegare Google Cloud Console **non** cambia strategia: abilita l’API già usata dal codice. Non confondere con markup schema recensioni (backlog esplicitamente escluso).

---

## SEO e asset

- Copy centralizzato in `src/lib/site.ts` (`description`, `tagline`, `specialty`, `keywords`, `knowsAbout`)
- Posizionamento: **specializzata in maternity, newborn e smash cake** + altre categorie portfolio
- `opengraph-image.tsx` dinamico con `siteConfig.tagline`
- Favicon light/dark: `public/favicon-light.svg`, `public/favicon-dark.svg`
- JSON-LD `@graph`: `Person` + `LocalBusiness`/`ProfessionalService` (`src/components/json-ld.tsx`)
- `createPageMetadata()` — canonical, OG, Twitter, robots
- `generateMetadata` per `/portfolio/[slug]` (OG da `coverUrl`)
- `/portfolio?categoria=` → **noindex** + canonical verso `/portfolio/[slug]`
- Sitemap: `/`, `/portfolio`, `/servizi`, `/portfolio/[slug]`, `/contatti`
- `robots.txt` disallow `/admin` e `/api/admin`
- `not-found.tsx` con `noindex`
- Link social in `src/lib/site.ts` (Instagram, Facebook, WhatsApp)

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
| `src/lib/storage/usage.ts` | Usage R2 da DB + sync manuale LIST + cache |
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
| `src/lib/site.ts` | Config sito + SEO copy |
| `src/lib/metadata.ts` | Helper metadata pagine |
| `src/lib/google-reviews.ts` | Recensioni Google Places API |
| `src/components/json-ld.tsx` | Structured data Person + LocalBusiness + WebSite |
| `PROJECT_STRUCTURE.md` | Indice rotte / API / Server Actions |

---

## Roadmap — piano operativo (2026-08-05)

### Completato di recente (codice)

- [x] SEO Metadata API + title template senza doppio brand
- [x] `sitemap.ts`, `robots.ts`, `manifest.ts`, JSON-LD Person/LocalBusiness/WebSite
- [x] Privacy Policy `/privacy` in sitemap
- [x] Rate limiting contatto / login (burst + finestra) / API admin + HSTS
- [x] Guard sessione su tutte le mutazioni admin (incl. refresh recensioni)
- [x] Documentazione struttura: `PROJECT_STRUCTURE.md` + JSDoc sulle pagine

### Fase 1 — Recensioni Google (tu, ~30 min) — ⏳ env

Obiettivo: far comparire le recensioni in homepage (codice già pronto).

1. **Google Cloud Console** → progetto → **API e servizi** → **Libreria**
2. Abilita **Places API (New)** (non la vecchia “Places API”)
3. **Credenziali** → **Crea credenziali** → **Chiave API**
4. Restringi la chiave (consigliato):
   - Applicazione: IP server (Vercel) o nessuna restrizione IP se problematico
   - API: solo **Places API (New)**
5. **Place ID** dell’attività “Simona Scavo Fotografia”:
   - [Place ID Finder](https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder) oppure da URL Maps
6. Aggiungi env **localmente** (`.env`) e su **Vercel**:
   ```
   GOOGLE_PLACES_API_KEY="AIza..."
   GOOGLE_PLACES_ID="ChIJ..."
   ```
7. Redeploy su Vercel
8. Verifica:
   - Homepage → sezione “Recensioni” con stelle e testi
   - `/admin` → widget “Recensioni Google” con conteggio
   - Dopo nuova recensione su Google → **Aggiorna** in admin (cache 24 h)

**Billing:** Places API è a consumo; per un sito vetrina il costo è di solito trascurabile. Imposta budget/alert in Cloud Console.

---

### Fase 2 — Indicizzazione sito (tu + verifica, ~1 h) — ⏳

Obiettivo: massimizzare visibilità organica del dominio (non confondere con stelline recensioni in SERP).

#### 2a. Search Console (obbligatorio)

1. [Google Search Console](https://search.google.com/search-console) → aggiungi proprietà `https://simonascavo.com`
2. Verifica dominio (DNS TXT su registrar, o URL prefix)
3. Invia sitemap: `https://simonascavo.com/sitemap.xml`
4. Controlla **Copertura** / **Pagine** dopo 3–7 giorni
5. Verifica che `/admin` non sia indicizzato

#### 2b. Env produzione SEO / sicurezza

| Variabile | Valore | Perché |
|-----------|--------|--------|
| `NEXT_PUBLIC_SITE_URL` | `https://simonascavo.com` | canonical, sitemap, OG |
| `UPSTASH_REDIS_REST_URL` + `TOKEN` | da Upstash | rate limit distribuito su Vercel |

#### 2c. Google Business Profile (SEO locale — impatto alto)

Le stelline in ricerca locale arrivano **qui**, non dal markup recensioni sul sito.

1. Rivendica/gestisci profilo “Simona Scavo Fotografia”
2. Allinea **nome, indirizzo, telefono** con `src/lib/site.ts` (Via Cavour 7, Carini)
3. Categorie: fotografo, fotografia newborn, maternity, ecc.
4. Foto, orari, descrizione con keyword naturali
5. Chiedi recensioni ai clienti **su Google** (non solo sul sito)
6. Collega sito web nel profilo GBP

#### 2d. Contenuti admin (impatto medio)

Per ogni categoria in `/admin`:

- **Descrizione breve** (home/showcase): testo unico, keyword categoria
- **Descrizione pagina** (`pageDescription`): sezioni separate da righe TUTTE in MAIUSCOLO
- **Copertina** per ogni categoria con foto rappresentativa
- Almeno 6–12 foto per categoria principale (maternity, newborn, smash cake)

Google indicizza soprattutto `/portfolio/[slug]` e `/servizi`, non le URL filtrate `?categoria=`.

#### 2e. Link e social

- Profili Instagram/Facebook in `site.ts` già valorizzati — verificare bio e link al sito
- Link al sito da Instagram/Facebook bio

---

### Fase 3 — Verifica post-deploy (checklist)

- [ ] `https://simonascavo.com/robots.txt` → sitemap presente
- [ ] `https://simonascavo.com/sitemap.xml` → tutte le categorie con foto + `/privacy`
- [ ] `https://simonascavo.com/manifest.webmanifest` → OK
- [ ] View source homepage → `<html lang="it">`, JSON-LD, testo recensioni (se env ok)
- [ ] [Rich Results Test](https://search.google.com/test/rich-results) → LocalBusiness/Person validi
- [ ] [PageSpeed Insights](https://pagespeed.web.dev/) → mobile OK
- [ ] Search Console → nessun errore canonical duplicati su `/portfolio?categoria=`
- [ ] Login admin: dopo ~5 tentativi errati → 429

---

### Backlog codice (bassa priorità, opzionale)

| Task | Priorità | Note |
|------|----------|------|
| `googleMapsUri` in JSON-LD `sameAs` | Bassa | Solo se recensioni attive |
| Fix touch target (theme toggle, filter chips) | Media UX | Non SEO |
| `background-attachment: fixed` su mobile | Media UX | Performance iOS |
| Cleanup dead code (DemoRunner, dump Lighthouse, script one-shot) | Bassa | Vedi chat cleanup |
| JSON-LD `AggregateRating` recensioni | **Escluso** | Policy Google self-serving |

---

## Rimosso

- **Forest Admin** (agent, schema, route `/forest`) — sostituito da admin interno
- **Vercel Blob** (`@vercel/blob`, `/api/admin/upload`, token HMAC upload)
- **`src/lib/blob/`** — sostituito da `src/lib/r2.ts` + `src/lib/storage/`
- **`icon.tsx`** — sostituito da `icon.svg` statico
- **Server Actions legacy** `registerPhoto` / `updateCategoryCover` — sostituite da API multipart/presigned

---

## Changelog 2026-08-05

- SEO: title template corretto, `manifest.ts`, JSON-LD WebSite, a11y heading/form
- Security: HSTS, rate limit login burst + API admin, guard su `refreshGoogleReviewsCache`, no leak errori storage
- Docs: `PROJECT_STRUCTURE.md`, JSDoc indice su ogni `page.tsx`, roadmap aggiornata

## Changelog 2026-07-17

- Audit SEO + responsività; allineamento copy su maternity/newborn/smash cake (`site.ts`, metadata pagine, about, contatti)
- JSON-LD arricchito: `Person` + `LocalBusiness` in `@graph`
- Portfolio filtrato `?categoria=` → noindex + canonical verso slug categoria
- Roadmap operativa: Places API, Search Console, Google Business Profile
- Documentate recensioni Google (codice esistente vs attivazione env vs schema markup)

## Changelog 2026-07-12

- Upload ibrido multipart + presigned R2 (> 4 MB) per foto e copertine
- Widget admin spazio R2 con cache e pulsante Aggiorna
- CSP, validazione immagini con sharp metadata, env centralizzata in `r2.ts`
- Rate limit login con Upstash opzionale
- Rollback storage migliorato; delete foto DB-first
- `.env.example`, template CORS produzione

---

## Env richieste

Vedi [`.env.example`](../.env.example).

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
| `NEXT_PUBLIC_SITE_URL` | Consigliata | **Obbligatoria** (canonical, sitemap, OG) |
| `GOOGLE_PLACES_API_KEY` | Opzionale | Consigliata (recensioni homepage) |
| `GOOGLE_PLACES_ID` | Opzionale | Consigliata (Place ID attività Maps) |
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
