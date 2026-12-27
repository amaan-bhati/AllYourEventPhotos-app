# AllYourEventPhotos core

Upload every photo from an event once. Guests open a link, enter a PIN and take a selfie to get the photos they are in.

Self-hosted, open source (AGPL-3.0), runs on one machine with `docker compose up`.

## What it does

- **Events and sub-events.** A wedding can hold Haldi, Sangeet and Reception. Nesting goes 3 levels deep.
- **Two share links per event or sub-event**, both behind a 4 digit PIN:
  - **Find my photos**: guests see only the photos they appear in.
  - **Full gallery**: guests browse everything and can also search with a selfie.
- **Selfie search.** Faces are indexed on upload. A selfie is matched in memory and never stored.
- **Downloads.** One photo, a selection, or a whole event as a zip.
- **Photos and videos.** HEIC, JPG, PNG, WebP, MP4, MOV and more. Videos get a poster frame, and faces on it are indexed too.
- **Accounts only for hosts.** Guests never sign up.

## How it works

```mermaid
flowchart LR
  host([Host]) -->|sign in, create events, upload| web
  guest([Guest]) -->|link + PIN, selfie| web
  subgraph stack[docker compose]
    web[Web app<br/>Next.js]
    face[Face service<br/>Python + InsightFace]
    db[(Postgres<br/>+ pgvector)]
    s3[(S3-compatible<br/>storage)]
  end
  web -->|events, photos, faces| db
  web -->|originals| s3
  web -->|selfie: /embed| face
  face -->|claims pending photos| db
  face -->|reads originals, writes previews| s3
  guest -.->|short-lived signed URLs| s3
```

| Part | Job |
|---|---|
| `src/` | Next.js app: admin dashboard, guest pages, all HTTP APIs |
| `services/face/` | Python worker: decodes HEIC, makes previews, finds faces, stores 512-d ArcFace embeddings. Also serves `/embed` for selfies |
| Postgres + pgvector | Users, events, photos, face embeddings, rate limits |
| S3-compatible storage | Originals plus `thumb.webp` and `preview.webp` per photo |

### Upload pipeline

```mermaid
sequenceDiagram
  participant B as Host browser
  participant W as Web app
  participant S as Storage
  participant D as Postgres
  participant F as Face worker
  B->>W: POST /api/events/:id/photos (raw file, 3 in parallel)
  W->>S: stream original (hashing on the way)
  W->>D: photo row, status=pending (same bytes in same event: dropped)
  loop every 2s
    F->>D: claim one pending photo (FOR UPDATE SKIP LOCKED)
  end
  F->>S: read original
  F->>F: decode, rotate, detect faces
  F->>S: write thumb.webp + preview.webp
  F->>D: faces + status=ready
```

### Selfie search

```mermaid
sequenceDiagram
  participant G as Guest
  participant W as Web app
  participant F as Face service
  participant D as Postgres
  G->>W: POST /api/share/:token/search (selfie)
  W->>W: check PIN cookie, rate limit (30 / 15 min)
  W->>F: /embed (in memory, not saved)
  F-->>W: largest face, 512-d vector
  W->>D: cosine similarity over faces in this event and its sub-events
  D-->>W: photos with similarity >= MATCH_THRESHOLD
  W-->>G: matches with signed thumb, preview and download URLs
```

### Access model

```mermaid
flowchart TD
  L[Share link /s/token] --> P{PIN cookie<br/>for this link?}
  P -- no --> E[Enter PIN<br/>5 wrong tries = 15 min lock]
  E --> P
  P -- yes --> T{Which link?}
  T -- Find my photos --> M[Selfie search only]
  T -- Full gallery --> A[Browse all + selfie search]
  M --> U[Signed media URLs<br/>for matched photos only]
  A --> U2[Signed media URLs<br/>for everything in scope]
```

- A link covers its event and every sub-event below it.
- A sub-event uses its parent's PIN unless it has its own.
- Links work only after the top-level event is published.
- "New links" rotates both tokens; old links stop working at once.
- Every image URL is signed and expires in 6 hours. A match-only guest never receives a URL for a photo they are not in.

### Data model

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ events : owns
  events ||--o{ events : "sub-events"
  events ||--o{ photos : contains
  photos ||--o{ faces : has
  events {
    uuid id
    uuid parent_id
    text pin_hash
    text match_token
    text full_token
    bool published
  }
  photos {
    uuid id
    text kind
    text status
    text storage_key
    text sha256
  }
  faces {
    uuid photo_id
    uuid event_id
    vector embedding
    jsonb bbox
  }
```

## Run it

Needs Docker and about 4 GB of RAM.

```bash
git clone https://github.com/amaan-bhati/AllYourEventPhotos-core.git
cd AllYourEventPhotos-core
cp .env.example .env
# set SESSION_SECRET and FACE_SERVICE_TOKEN: openssl rand -hex 32
docker compose up -d --build
```

Open http://localhost:3000, create your admin account, then set `ALLOW_SIGNUP=false` in `.env` and run `docker compose up -d` to block other sign ups.

On first start the face service downloads its model (about 300 MB) into the `models` volume. The web app applies database migrations on every start.

### Use your own storage

Any S3-compatible service works. Point the web app and face service at it and drop the bundled `storage` service:

| Provider | `S3_ENDPOINT` | Notes |
|---|---|---|
| Cloudflare R2 | `https://<account>.r2.cloudflarestorage.com` | `S3_REGION=auto`, no egress fees |
| AWS S3 | `https://s3.<region>.amazonaws.com` | `S3_FORCE_PATH_STYLE=false` |
| Backblaze B2 | `https://s3.<region>.backblazeb2.com` | |

`S3_PUBLIC_ENDPOINT` must be reachable from guests' browsers; downloads redirect there. The bucket is created on first upload if missing. No CORS setup is needed: uploads go through the web app.

## Develop

```bash
pnpm install
cp .env.example .env                              # fill the two secrets
docker compose -f docker-compose.dev.yml up -d    # Postgres on 5433, storage on 9000
pnpm db:migrate
pnpm dev                                          # http://localhost:3000
```

Face service, in a second terminal (Python 3.11):

```bash
cd services/face
python3.11 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
set -a; . ../../.env; set +a
uvicorn app.main:app --port 8000
```

Checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `APP_URL` | `http://localhost:3000` | Base of share links |
| `SESSION_SECRET` | required | Signs sessions, PIN cookies and media URLs (32+ chars) |
| `ALLOW_SIGNUP` | `true` | Set `false` after creating your account |
| `DATABASE_URL` | required | Postgres with pgvector |
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | required | Storage |
| `S3_PUBLIC_ENDPOINT` | `S3_ENDPOINT` | Storage host as seen by browsers |
| `S3_REGION`, `S3_FORCE_PATH_STYLE` | `us-east-1`, `true` | Storage addressing |
| `FACE_SERVICE_URL` | `http://localhost:8000` | Face service |
| `FACE_SERVICE_TOKEN` | empty | Shared secret between web and face service |
| `MATCH_THRESHOLD` | `0.4` | Cosine similarity to count as a match. Raise for fewer false matches |
| `MAX_UPLOAD_MB` | `1024` | Largest single file |
| `MIGRATE_ON_START` | `true` | Apply migrations when the web app boots |
| `WORKER_CONCURRENCY` | `1` | Face worker threads (face service) |
| `MIN_FACE_PX`, `MIN_SCORE` | `40`, `0.6` | Skip faces that are too small or unclear (face service) |

## API

Admin routes need the session cookie. Share routes need the PIN cookie for that link.

| Method | Path | Does |
|---|---|---|
| POST | `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout` | Admin accounts |
| GET, POST | `/api/events` | List top-level events, create an event or sub-event |
| GET, PATCH, DELETE | `/api/events/:id` | Detail with links and counts, edit (name, date, PIN, publish), delete with files |
| POST | `/api/events/:id/rotate-links` | New share tokens |
| GET, POST | `/api/events/:id/photos` | List, upload one file (`?name=`, raw body) |
| DELETE | `/api/photos/:id` | Delete a photo |
| GET | `/api/share/:token` | Link info; folders when unlocked |
| POST | `/api/share/:token/unlock` | Check PIN, set access cookie |
| GET | `/api/share/:token/photos?e=` | Full links: photos of one event |
| POST | `/api/share/:token/search` | Selfie search (form field `selfie`) |
| GET | `/api/share/:token/zip?e=` | Full links: zip of one event |
| POST | `/api/zip` | Zip of selected photos (signed items) |
| GET | `/api/media/:id/:variant` | Signed redirect to `thumb`, `preview`, `original` or `download` |

## Privacy and licensing

- Selfies are processed in memory and discarded. Face embeddings are stored only for uploaded event photos and are deleted with the photo or event.
- Face data is biometric data in many places (India's DPDP Act, GDPR). Tell guests their photos are indexed, and delete events you no longer need.
- Code: AGPL-3.0. If you run a modified version as a service, publish your changes.
- The default face model, InsightFace `buffalo_l`, is licensed for **non-commercial research only**. Fine for personal and self-hosted use. For a commercial service, get a license from InsightFace or swap the model in `services/face/app/faces.py`.

## Build on it

This repo is meant to be forked. Keep your product in its own folders so upstream updates merge cleanly:

```bash
git remote add upstream https://github.com/amaan-bhati/AllYourEventPhotos-core.git
git fetch upstream && git merge upstream/main
```

[AllYourEventPhotos-app](https://github.com/amaan-bhati/AllYourEventPhotos-app) is the reference fork: a hosted event platform built on this core.

## Not done yet

- Grouping faces per person, so side angles match through the person's other photos
- "Not me" feedback on search results
- Face search inside videos beyond the poster frame
- Resumable uploads for flaky connections
- Storage quotas and event expiry (the app fork adds these)
