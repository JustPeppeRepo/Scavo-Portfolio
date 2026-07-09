# Simona Scavo — Memoria di progetto

Ultimo aggiornamento: 2026-07-08

## Regola implementazione

**Non usare mai API o funzioni sperimentali** (né flag `experimental_*` in Next.js, né React experimental, né Node `--experimental-*`). Solo API stabili e documentate.

---

## Stato attuale

| Area | Stato |
|------|-------|
| Frontend portfolio | ✅ |
| Admin `/admin` (Better Auth) | ✅ |
| Pipeline HD → web (sharp + Blob) | ✅ |
| Sicurezza admin (token upload, rate limit, headers) | ✅ |
| SEO (OG, JSON-LD, sitemap categorie) | ✅ |
| Performance (lightbox lazy HD, dynamic import) | ✅ |
| Responsività + a11y (gallery URL, touch, skip link) | ✅ |
| Build + lint | ✅ |

---

## Revisione finale (2026-07-08)

### Sicurezza
- Signup disabilitato (`disableSignUp: true`)
- Proxy su `/admin/*` e `/api/admin/*` (cookie sessione)
- Sessione validata su layout, Server Actions e upload API
- Token HMAC upload (`issueUploadToken` + `verifyUploadToken` in `registerPhoto`)
- Rate limit login: 10 tentativi / 15 min per IP
- Security headers (`X-Frame-Options`, `nosniff`, `Referrer-Policy`, …)
- `trustedOrigins` in Better Auth
- Origin check su `/api/admin/upload`
- Fetch blob con limite 50 MB
- Env obbligatorie in prod runtime (`validateRuntimeEnv`)

### Efficienza
- Sharp single-pass con `.clone()`
- Lightbox: HD caricato solo dopo web ready
- `next/dynamic` per Lightbox
- `priority` su prima immagine gallery e prima card showcase
- `revalidatePath` post-mutazioni admin

### Responsività
- Gallery: filtri sincronizzati con URL `?categoria=`
- Categoria visibile su touch (non solo hover)
- Card admin mobile (no tabella orizzontale)
- Menu mobile: body scroll lock
- Skip link “Vai al contenuto”

### SEO
- `opengraph-image.tsx`, `icon.tsx`
- JSON-LD con `sameAs` e `image`
- `generateMetadata` per categorie portfolio (`/portfolio/[slug]` e `?categoria=`)
- Sitemap con URL `/portfolio/[slug]` per categoria da DB
- Footer con link social reali
- `not-found.tsx` con `noindex`
- `robots.txt` disallow `/admin`

---

## Env richieste

Vedi [`.env.example`](.env.example). In produzione: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BLOB_READ_WRITE_TOKEN`.

## Comandi

```bash
npm run dev
npm run build
npm run lint
npm run admin:create
npx prisma migrate dev
```
