# priyanshuverma.dev

Personal site, portfolio and writing hub for **Priyanshu Kumar Verma** — Software
Development Engineer, backend architecture and applied GenAI.

| Layer | Stack | Host |
|---|---|---|
| Frontend | Astro 7 (SSR) + Tailwind CSS 4 | Cloudflare Workers |
| API | Express 5 + Mongoose 8 | Render |
| Database | MongoDB + GridFS (PDF storage) | MongoDB Atlas |

---

## Quick start

```bash
# 1. API  (needs a MongoDB connection string)
cd server
cp .env.example .env          # fill in MONGODB_URI, JWT_SECRET, admin creds
npm install
npm run hash -- "your-admin-password"   # paste the output into .env
npm run dev                   # → http://localhost:8080

# 2. Frontend  (separate terminal)
cd ..
npm install
npm run dev                   # → http://localhost:4321
```

The frontend works with the API switched off — it falls back to the static
content in [`src/data/site.ts`](src/data/site.ts). Start the API only when you
want to use `/admin`.

> Astro 7 detaches the dev server. Manage it with `npx astro dev status`,
> `npx astro dev logs`, `npx astro dev stop`.

---

## Pages

| Route | What it is |
|---|---|
| `/` | Hero, metrics, selected work, approach, capabilities, stack, latest writing |
| `/about` | Long-form bio, experience timeline, achievements, full work archive, skills |
| `/writeups` | Field notes from shipped systems |
| `/learn` | Structured deep-dive tracks + all Learn articles |
| `/services` | Independent engagements and the four-step process |
| `/files` | Downloadable PDFs (résumé, writeups), grouped by category |
| `/contact` | Direct channels |
| `/admin` | Password-protected control panel (`noindex`) |

---

## The admin panel

`/admin` → sign in with `ADMIN_EMAIL` and your password. Four tabs:

- **Posts** — write, edit and delete writeups and Learn articles. Set
  `category` to route a post to `/writeups/…` or `/learn/…`. Save as a draft
  and it stays invisible to the public API until you publish.
- **Projects** — add or edit project cards. `featured` controls whether a
  project shows on the homepage; everything appears on `/about`.
- **Stats** — the four hero counters. Numeric values animate on scroll.
- **Files** — upload PDFs (≤ 15 MB) straight into GridFS. They appear on
  `/files` immediately.

Because the frontend is server-rendered, anything you save is live on the next
page load. No rebuild, no deploy.

---

## Content model

Everything the admin panel writes lives in MongoDB. Everything else — hero copy,
about prose, services, principles, skills — lives in
[`src/data/site.ts`](src/data/site.ts), which doubles as the fallback whenever
the API is slow or asleep.

**This matters on Render's free tier.** A sleeping instance takes ~50s to wake.
Every API call in [`src/lib/api.ts`](src/lib/api.ts) is capped at
`PUBLIC_API_TIMEOUT` (3s default) and falls back to static content, so a cold
backend makes the site slightly stale, never broken.

---

## Deploying

### 1. MongoDB Atlas
Create a free M0 cluster, add a database user, and allow access from anywhere
(`0.0.0.0/0`) so Render can reach it. Copy the connection string.

### 2. API → Render
Import the repo. [`render.yaml`](render.yaml) configures the service, or set it
manually: **Root directory** `server`, **Build** `npm ci`, **Start** `npm start`.

Environment variables:

| Key | Value |
|---|---|
| `MONGODB_URI` | Your Atlas connection string |
| `JWT_SECRET` | `openssl rand -hex 32` |
| `ADMIN_EMAIL` | Your email |
| `ADMIN_PASSWORD_HASH` | Output of `npm run hash -- "password"` |
| `CORS_ORIGINS` | `https://yourdomain.com,https://your-project.pages.dev` |

### 3. Frontend → Cloudflare

The adapter targets **Workers with static assets** (Cloudflare's current model,
which supersedes classic Pages). The build emits `dist/client` for assets and
`dist/server` for the worker, plus a generated `wrangler.json`.

Deploy from your machine:

```bash
npx wrangler login
npm run deploy          # builds, then wrangler deploy
```

Or connect the repo in the Cloudflare dashboard (Workers → Import a repository).
Build command `npm run build`, deploy command
`npx wrangler deploy -c dist/server/wrangler.json`.

Set these in the Worker's variables (and locally in `.env`):
`PUBLIC_API_URL` (your Render URL, **no trailing slash**), `PUBLIC_SITE_URL`,
and optionally `PUBLIC_API_TIMEOUT`.

To preview the real worker runtime locally: `npm run cf:preview`.

> Set `CORS_ORIGINS` on Render **after** you know your workers.dev URL,
> otherwise the admin panel's browser requests will be blocked.

> Astro sessions are switched off in `astro.config.mjs` (`session: false`).
> The site is stateless, and leaving them on would make the adapter demand a
> Cloudflare KV namespace binding at deploy time. Turn it back on only if you
> add something that needs server-side sessions.

---

## Design

Dark-first, Vercel/Geist-inspired, with a full light theme. Tokens, typography
rules and motion specs are documented in [`DESIGN.md`](DESIGN.md).

Type is split by role and the split is enforced: **Inter** for anything a human
reads as a sentence, **JetBrains Mono** for anything machine-produced — eyebrows,
tech tags, buttons, dates, metrics, nav.

Motion is handled by [`src/scripts/motion.ts`](src/scripts/motion.ts): scroll
reveals with stagger, cursor spotlight on cards, animated stat counters, header
elevation, and cross-page view transitions. Everything respects
`prefers-reduced-motion`, and reveals fail open — if the script never boots, a
watchdog in `Base.astro` un-hides everything after 2.5s.

---

## Before you go live

- [ ] Replace the placeholder GitHub / LinkedIn URLs in `identity.socials`
- [ ] Confirm `identity.calendarUrl` or remove it
- [ ] Set `PUBLIC_SITE_URL` to your real domain
- [ ] Upload your résumé PDF via `/admin` → Files
- [ ] Move the seeded posts in `defaultPosts` to real entries via `/admin`
