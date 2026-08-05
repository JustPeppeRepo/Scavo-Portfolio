# Simona Scavo — Struttura del progetto

Indice generale di rotte, API, Server Actions e cartelle principali.  
Per architettura, env e roadmap operativa vedi anche [`docs/PROJECT.md`](./docs/PROJECT.md).

Ultimo aggiornamento: **2026-08-05**

---

## Indice

1. [Pagine pubbliche](#1-pagine-pubbliche)
2. [Area admin](#2-area-admin)
3. [API routes](#3-api-routes)
4. [Server Actions](#4-server-actions)
5. [Metadata / SEO file-based](#5-metadata--seo-file-based)
6. [Layout e proxy](#6-layout-e-proxy)
7. [Albero cartelle `src/`](#7-albero-cartelle-src)
8. [Documentazione correlata](#8-documentazione-correlata)

---

## 1. Pagine pubbliche

| Rotta | File | Scopo |
|-------|------|--------|
| `/` | `src/app/page.tsx` | Homepage: hero, about, showcase categorie, recensioni Google (opz.), footer |
| `/portfolio` | `src/app/portfolio/page.tsx` | Galleria completa; filtro `?categoria=` (noindex + canonical verso slug) |
| `/portfolio/[slug]` | `src/app/portfolio/[slug]/page.tsx` | Dettaglio categoria (copertina, `pageDescription`, anteprime, link gallery) |
| `/servizi` | `src/app/servizi/page.tsx` | Lista servizi dalle categorie con almeno 1 foto |
| `/contatti` | `src/app/contatti/page.tsx` | Contatti, social, form mailto, mappa embed |
| `/privacy` | `src/app/privacy/page.tsx` | Privacy Policy (titolare, finalità, cookie tecnici) |
| _(404)_ | `src/app/not-found.tsx` | Pagina non trovata (`noindex`) |
| `/contact` | _(redirect)_ | Redirect permanente → `/contatti` (`next.config.ts`) |

Ogni `page.tsx` ha in cima un commento JSDoc con componenti, data fetch e API usate.

---

## 2. Area admin

| Rotta | File | Scopo |
|-------|------|--------|
| `/admin/login` | `src/app/admin/login/page.tsx` | Login Better Auth (credentials); rate limit su `/api/auth` |
| `/admin` | `src/app/admin/(dashboard)/page.tsx` | Dashboard: storage R2, recensioni, CRUD categorie, upload, tabella foto |

Protezione a cascata:

1. `src/proxy.ts` — cookie sessione su `/admin/*` e `/api/admin/*`
2. Layout dashboard — `getAdminSession()` + redirect
3. API / Server Actions — sessione validata prima della business logic

Signup disabilitato: un solo utente con `npm run admin:create`.

---

## 3. API routes

| Metodo + path | File | Scopo |
|---------------|------|--------|
| `GET/POST /api/auth/*` | `src/app/api/auth/[...all]/route.ts` | Better Auth; rate limit su `sign-in` (429) |
| `POST /api/admin/register-photo` | `…/register-photo/route.ts` | Upload foto multipart o complete presigned |
| `POST /api/admin/presign-photo` | `…/presign-photo/route.ts` | URL PUT presigned HD (> 4 MB) |
| `POST /api/admin/category-cover` | `…/category-cover/route.ts` | Upload / complete copertina categoria |
| `POST /api/admin/presign-category-cover` | `…/presign-category-cover/route.ts` | Presign sorgente copertina |

Tutte le route `/api/admin/*`: `guardAdminApi()` (sessione + rate limit).

---

## 4. Server Actions

| Modulo | Azioni principali | Usato da |
|--------|-------------------|----------|
| `src/actions/contact.ts` | `submitContactForm` | Form contatti (Zod, honeypot, rate limit) |
| `src/actions/admin/categories.ts` | create / update / delete categoria | Admin categorie |
| `src/actions/admin/photos.ts` | update categoria, delete (bulk) | Admin tabella foto |
| `src/actions/admin/storage.ts` | `refreshStorageUsageCache` | Widget quota R2 |
| `src/actions/admin/reviews.ts` | `refreshGoogleReviewsCache` | Widget recensioni admin |

---

## 5. Metadata / SEO file-based

| File | Output |
|------|--------|
| `src/app/sitemap.ts` | `/sitemap.xml` — home, portfolio, servizi, categorie DB, contatti, privacy |
| `src/app/robots.ts` | `/robots.txt` — allow `/`, disallow `/admin` e `/api/admin` |
| `src/app/manifest.ts` | `/manifest.webmanifest` — PWA base |
| `src/app/opengraph-image.png` | OG image default |
| `src/app/icon.png` | Favicon app |
| `src/lib/metadata.ts` | Helper `createPageMetadata` / `rootMetadata` |
| `src/components/json-ld.tsx` | JSON-LD Person + LocalBusiness + WebSite |

---

## 6. Layout e proxy

| File | Ruolo |
|------|--------|
| `src/app/layout.tsx` | Root: font, theme, skip-link, JSON-LD, WhatsApp float, Analytics |
| `src/app/admin/layout.tsx` | Metadata `noindex` area admin |
| `src/app/admin/login/layout.tsx` | Redirect a `/admin` se già autenticato |
| `src/app/admin/(dashboard)/layout.tsx` | Shell dashboard + check sessione |
| `src/proxy.ts` | Gate edge-style (ex middleware Next 16) su admin/API admin |

---

## 7. Albero cartelle `src/`

```
src/
├── app/                  # App Router (pagine, API, SEO files)
├── actions/              # Server Actions (contact + admin)
├── components/           # UI pubblica + admin/
├── lib/                  # env, auth, prisma, r2, metadata, rate-limit, …
│   ├── admin/            # session, api-guard, upload, persist
│   ├── images/           # sharp process web/cover
│   └── storage/          # path photo, usage R2, put/delete
└── proxy.ts              # protezione rotte admin
```

**Storage:** Cloudflare R2 in produzione; MinIO locale in development (`R2_ENDPOINT_LOCAL`).

---

## 8. Documentazione correlata

| Doc | Contenuto |
|-----|-----------|
| [`README.md`](./README.md) | Setup rapido |
| [`docs/PROJECT.md`](./docs/PROJECT.md) | Memoria completa, roadmap, changelog, env |
| [`docs/r2-cors-production.json`](./docs/r2-cors-production.json) | Template CORS bucket R2 |
| [`.cursorrules`](./.cursorrules) | Convenzioni stack per agenti |
| [`AGENTS.md`](./AGENTS.md) | Guida rapida agenti |
| [`.env.example`](./.env.example) | Variabili d’ambiente |
