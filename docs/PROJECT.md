# Simona Scavo — Memoria di progetto

Documento di riferimento per tenere traccia di architettura, decisioni e stato del lavoro.

Ultimo aggiornamento: 2026-07-08

---

## Cos'è questo progetto

Portfolio fotografico editoriale per **Simona Scavo**:

- griglia masonry con filtri per categoria
- lightbox con zoom progressivo `foto_web` → `foto_hd`
- admin interno su **`/admin`** (Better Auth + upload bulk HD)

Stack: Next.js 16, React 19, TypeScript strict, Prisma 7 + Neon, Vercel Blob, Better Auth, sharp, Tailwind CSS 4, Motion, Zod, deploy Vercel.

---

## Stato attuale

| Area | Stato |
|------|-------|
| Frontend portfolio | ✅ Completo |
| Schema Prisma `PortfolioPhoto` + auth | ✅ Migration applicata |
| Admin `/admin` (Better Auth) | ✅ Implementato |
| Pipeline HD → web (sharp + Blob) | ✅ Implementata |
| Forest Admin | ❌ **Rimosso** (2026-07-08) |
| Build produzione | ✅ Passa |
| Lint | ⚠️ 1 errore preesistente in `theme-provider.tsx` |

**Senza `DATABASE_URL`** il sito pubblico usa foto demo in `src/lib/photos.ts`. L'admin richiede DB + Blob.

---

## Cosa è stato cancellato (Forest Admin — 2026-07-08)

| Rimosso | Motivo |
|---------|--------|
| `src/app/forest/`, `src/lib/forest/` | Sostituiti da admin interno |
| `scripts/forest-agent.ts`, `scripts/generate-forest-schema.ts` | Non più necessari |
| `.forestadmin-schema.json`, `forest-introspection.json`, `typings.ts` | Artefatti Forest |
| `@forestadmin/*`, `express` | Dipendenze Forest |
| `FOREST_ENV_SECRET`, `FOREST_AUTH_SECRET` | Env obsolete |
| `next-auth`, `bcrypt` | Legacy, sostituiti da Better Auth |

---

## Architettura

```mermaid
flowchart TB
  subgraph publicSite [Sito pubblico]
    Pages["/, /portfolio"]
    PhotosLib["src/lib/photos.ts"]
    Pages --> PhotosLib
    PhotosLib --> Neon[(PortfolioPhoto)]
  end

  subgraph adminArea [Admin /admin]
    Login["/admin/login"]
    Dashboard["/admin dashboard"]
    AuthAPI["/api/auth/*"]
    UploadAPI["/api/admin/upload"]
    Login --> AuthAPI
    Dashboard --> UploadAPI
    Dashboard --> Actions["Server Actions photos"]
  end

  subgraph storage [Storage]
    Blob[(Vercel Blob)]
    Neon
  end

  Actions --> Neon
  Actions --> Blob
  UploadAPI --> Blob
  AuthAPI --> Neon
```

### Flusso immagini

| Campo | Uso | Generazione |
|-------|-----|-------------|
| `foto_web` | Griglia, thumbnail, base lightbox | `sharp` → WebP ~1400px da upload HD |
| `foto_hd` | Lightbox zoom | JPEG normalizzato da upload HD |

1. Client autenticato carica HD su Blob (`handleUpload`)
2. Server Action `registerPhoto` elabora con sharp, salva web+hd su Blob, crea riga Neon
3. Sito pubblico legge solo URL da Neon

---

## Sicurezza admin

| Livello | Implementazione |
|---------|-----------------|
| Signup | `disableSignUp: true` — un solo admin via `npm run admin:create` |
| Middleware | Cookie sessione su `/admin/*` (escluso login) |
| Layout dashboard | `getAdminSession()` server-side |
| Server Actions | `guardAdmin()` su ogni mutazione |
| Upload Blob | Sessione valida in `onBeforeGenerateToken` |
| URL HD | Solo host `*.public.blob.vercel-storage.com` |
| Segreti | `BETTER_AUTH_SECRET` obbligatorio in runtime produzione |
| SEO | `robots.txt` disallow `/admin` |

**Non implementato (opzionale):** rate limit login, Vercel Deployment Protection.

---

## Struttura file

```
prisma/
  schema.prisma
  migrations/
  seed.ts

scripts/
  create-admin.mjs       # bootstrap utente admin

src/
  app/
    admin/
      login/page.tsx
      (dashboard)/page.tsx
    api/
      auth/[...all]/route.ts
      admin/upload/route.ts
  actions/admin/photos.ts
  components/admin/
  lib/
    auth.ts, auth-client.ts
    admin/session.ts
    blob/photos.ts
    images/process-photo.ts
  middleware.ts
```

---

## Variabili d'ambiente

```bash
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET=""           # min 32 char, obbligatorio in prod runtime
BETTER_AUTH_URL="https://..."   # URL app
BLOB_READ_WRITE_TOKEN=""        # Vercel Blob
NEXT_PUBLIC_SITE_URL=""         # SEO (opzionale dev)

# Solo per npm run admin:create (non committare password)
ADMIN_EMAIL=""
ADMIN_PASSWORD=""
```

---

## Comandi

```bash
npm run dev
npm run build
npm run lint
npm run admin:create

npx prisma migrate dev
npx prisma db seed
```

---

## Prossimi passi

1. Configurare env su Vercel (incluso `BETTER_AUTH_SECRET`, Blob token)
2. Eseguire `npm run admin:create` in locale o via script deploy
3. Caricare foto reali via `/admin`
4. Aggiornare copy footer / email
5. Opzionale: rate limit login, Vercel Deployment Protection
