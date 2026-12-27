# AllYourEventPhotos

The hosted version of [AllYourEventPhotos core](https://github.com/amaan-bhati/AllYourEventPhotos-core).

Upload every photo from an event once. Guests open a link, enter a PIN and take a selfie to get the photos they are in.

This repo is the core plus the product layer: landing page, QR and WhatsApp sharing, a free storage limit and event expiry. Everything about events, uploads, face search and the API is documented in the [core README](https://github.com/amaan-bhati/AllYourEventPhotos-core#readme).

## What the app adds

| Feature | What it does | Where |
|---|---|---|
| Landing page | Product page at `/`. Signed in hosts go straight to the dashboard | `src/app-ext/components/landing.tsx` |
| QR and WhatsApp | Each share link gets a QR code (downloadable PNG) and a one tap WhatsApp share | `src/app-ext/components/share-extras.tsx` |
| Free storage limit | 1 GB per host by default. Uploads past it get `402` with a clear message. Usage bar on the dashboard | `src/app-ext/quota.ts`, `GET /api/usage` |
| Event expiry | Top-level events and everything under them are deleted after `EVENT_TTL_DAYS`. Hosts and guests see the date | `src/app-ext/expiry.ts`, `jobs.ts` |
| Guest page | Host picks a headline, description, cover and 6 to 8 showcase photos. Guests see a full-screen cover and a Pinterest-style wall before and after the PIN. Sub-events without their own borrow the parent's | `src/app-ext/showcase.ts`, `showcase-editor.tsx`, `showcase-hero.tsx` |
| Redesigned UI | Geist type, dark by default with a light toggle, mobile-first guest pages, masonry gallery, swipeable lightbox, skeleton loading | `src/components/`, `src/app/globals.css` |
| Guest footer | Small branded footer on guest pages | `src/app-ext/components/guest-footer.tsx` |
| HTTPS deploy | Caddy in front, automatic certificates, no other ports open | `docker-compose.prod.yml`, `Caddyfile` |

## How it sits on the core

```mermaid
flowchart TB
  subgraph core[Core: upstream repo]
    api[APIs, auth, events, uploads]
    ui[Admin and guest UI]
    face[Face service]
  end
  subgraph ext[src/app-ext: this repo only]
    brand[brand.ts]
    quota[quota.ts]
    expiry[expiry.ts + jobs.ts]
    comps[landing, share extras,<br/>usage meter, notices, footer]
  end
  ui -->|one-line imports| comps
  api -->|assertQuota on upload| quota
  inst[instrumentation.ts] -->|startAppJobs| expiry
```

Rule: product code lives in `src/app-ext/` and `src/app/api/app/`. Core files only get one-line hooks (an import and a component or function call). That keeps upstream merges small.

Core files touched:

- `src/app/page.tsx`, `src/app/layout.tsx`: landing page and brand metadata
- `src/app/dashboard/page.tsx`: usage meter
- `src/components/event-manager.tsx`: QR/WhatsApp, expiry notice
- `src/components/guest/guest-view.tsx`: expiry notice, footer
- `src/app/api/events/[id]/photos/route.ts`: quota check
- `src/instrumentation.ts`: starts the expiry job

## Hosted limits

```mermaid
flowchart LR
  up[Host uploads a file] --> q{used + file size<br/>over FREE_STORAGE_MB?}
  q -->|no| ok[stored, faces indexed]
  q -->|yes| full[402: storage full]
  ev[Top-level event created] --> t[EVENT_TTL_DAYS later]
  t --> del[hourly job deletes event,<br/>sub-events, photos, files]
```

- Both limits are off when set to `0`, which is what self-hosters want.
- The quota counts originals. Previews and thumbnails are small and not counted.
- Deleting photos or events frees quota immediately.

## Deploy

```mermaid
flowchart LR
  user([Browser]) -->|https| caddy[Caddy :443]
  caddy -->|APP_DOMAIN| web[web :3000]
  caddy -->|MEDIA_DOMAIN| s3[storage :9000]
  web --> db[(Postgres)]
  web --> face[face :8000]
  face --> db
  face --> s3
```

One VPS with 4 GB RAM and 2 vCPU is enough to start (face indexing is CPU only).

```bash
git clone https://github.com/amaan-bhati/AllYourEventPhotos-app
cd AllYourEventPhotos-app
cp .env.example .env
```

Fill `.env`:

| Variable | Value |
|---|---|
| `APP_DOMAIN` | e.g. `photos.example.com` |
| `MEDIA_DOMAIN` | e.g. `media.example.com` (presigned photo URLs) |
| `SESSION_SECRET`, `FACE_SERVICE_TOKEN` | `openssl rand -hex 32` each |
| `POSTGRES_PASSWORD`, `S3_SECRET_ACCESS_KEY` | long random strings |
| `ALLOW_SIGNUP` | `true` for a public product, `false` for a private install |
| `FREE_STORAGE_MB` | `1024` |
| `EVENT_TTL_DAYS` | e.g. `60` for the free tier |

Point both domains (A records) at the server, then:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

The first start downloads the face model (about 300 MB) into the `models` volume.

To use R2, S3 or B2 instead of the bundled storage, set the `S3_*` variables and `S3_PUBLIC_ENDPOINT` to the provider's endpoint, and remove the `MEDIA_DOMAIN` block from the `Caddyfile`. Details in the core README.

## Develop

Same as the core:

```bash
pnpm install
docker compose -f docker-compose.dev.yml up -d   # Postgres + storage
cp .env.example .env                              # fill the secrets
pnpm dev
```

Run the face service from `services/face` (see its section in the core README) to get selfie search locally.

Checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.

## Pull core updates

```mermaid
flowchart LR
  core[core main] -->|git fetch upstream| local[app main]
  local -->|resolve hooks, run checks| push[git push origin]
```

```bash
git remote add upstream https://github.com/amaan-bhati/AllYourEventPhotos-core.git  # once
git fetch upstream
git merge upstream/main
```

- Conflicts should only show up in the core files listed above. Keep the core change and re-add the one-line hook.
- `README.md` always conflicts. Keep this one: `git checkout --ours README.md`.
- The UI in `src/components/` is redesigned here, so core UI changes need porting by hand.
- The app has its own migration (`drizzle/0002_app_event_showcase.sql`, table `event_showcase`). If the core adds a migration with the same number, keep the core's, delete the app's, and run `pnpm db:generate --name app_event_showcase` to recreate it on top.
- Fixes that are not product specific belong in the core. Commit them there, then merge here.

## Guest page privacy

Showcase photos are public to anyone holding the link, before the PIN. That is the point (a beautiful first screen), so:

- Only photos the host picks appear. Nothing else is visible until the PIN.
- Before the PIN, only preview sizes are served. No originals, no downloads.
- The editor says this next to the Save button.

## Before charging money

- **Face model license.** InsightFace `buffalo_l` weights are for non-commercial research. A paid tier needs a commercial license from InsightFace, or a swap to a hosted API such as AWS Rekognition. The swap is contained in `services/face/app/faces.py` and the `/embed` endpoint.
- **Consent.** Face data is biometric data under India's DPDP Act and GDPR. Add a consent line on the guest selfie screen and a privacy policy page before launch.
- **Billing.** Not built. The quota check in `src/app-ext/quota.ts` is where a paid plan would raise the limit.

## License

AGPL-3.0, same as the core. If you run a modified version as a service, you must publish your changes.
