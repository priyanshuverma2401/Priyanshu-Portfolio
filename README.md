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
cp .env.example .env          # fill in MONGODB_URI and JWT_SECRET
npm install
npm run set-password -- "your-admin-password"   # writes ADMIN_PASSWORD into .env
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
| `/` | Hero, the two-audience fork (hire me / hire me for a project), work, approach, capabilities, stack, latest writing |
| `/about` | Long-form bio, experience timeline, achievements, full work archive, skills |
| `/writeups` | Field notes from shipped systems |
| `/learn` | Structured deep-dive tracks + all Learn articles |
| `/services` | **Freelance only** — offerings, engagement tiers, process, FAQ |
| `/files` | Downloadable PDFs (résumé, writeups), grouped by category |
| `/contact` | Call-request form (stored in MongoDB) + email / LinkedIn / GitHub |
| `/admin` | Password-protected control panel (`noindex`) |
| `/sitemap.xml` | Generated per request, includes admin-published posts |
| `/robots.txt` | Allows all, disallows `/admin`, points at the sitemap |

---

## Admin credentials

`ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`. To change the password:

```bash
cd server
npm run set-password -- "new-password"
```

**The API reads env vars once, at startup.** `npm run dev` watches `.env` and
restarts itself; under `npm start` you must restart it manually, or the old
password keeps working and the new one is rejected.

The boot log prints which credential source is live:

```
Admin login: you@example.com — via ADMIN_PASSWORD (plain text)
```

Setting `ADMIN_PASSWORD_HASH` to a bcrypt hash overrides `ADMIN_PASSWORD` if
you prefer that in production. `set-password` deletes any existing hash so a
stale one cannot silently keep the old password alive.

---

## The admin panel

`/admin` → sign in with `ADMIN_EMAIL` and your password. Five tabs:

- **Messages** — call requests from the contact form, newest first. The tab
  shows an unread count; set each one to read / replied / archived.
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

All collections land in one database, named by `DB_NAME` (default
`priyanshu_verma`). That value overrides whatever database appears in the URI,
so the cluster stays tidy no matter what connection string you paste in.
Collections created: `posts`, `projects`, `stats`, `filedocs`, `contacts`, plus
`uploads.files` / `uploads.chunks` for GridFS.

### 2. API → Render
Import the repo. [`render.yaml`](render.yaml) configures the service, or set it
manually: **Root directory** `server`, **Build** `npm ci`, **Start** `npm start`.

Environment variables:

| Key | Value |
|---|---|
| `MONGODB_URI` | Your Atlas connection string |
| `JWT_SECRET` | `openssl rand -hex 32` |
| `ADMIN_EMAIL` | Your email |
| `ADMIN_PASSWORD` | Your admin password |
| `DB_NAME` | `priyanshu_verma` |
| `CORS_ORIGINS` | `https://yourdomain.com,https://your-project.workers.dev` |
| `SUPABASE_URL` | `https://your-project.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `RESEND_API_KEY` | resend.com → API Keys |
| `NOTIFY_FROM` | `Portfolio <notify@yourdomain.com>` — must be a verified domain |
| `NOTIFY_TO` | Where call-request alerts land (defaults to `ADMIN_EMAIL`) |
| `ADMIN_URL` | Optional — linked from the alert email |

The last six drive the contact form; see [Contact form verification](#contact-form-verification).

### 3. Frontend → Cloudflare Workers

> **Not Pages.** `@astrojs/cloudflare` v14 targets **Cloudflare Workers**, which
> is what Cloudflare now recommends for new projects (Pages no longer gets new
> features). The build emits `dist/client` for static assets and `dist/server`
> for the worker, plus a generated `wrangler.json`. Workers Builds gives you the
> same connect-a-repo-and-auto-deploy flow Pages had.

**Deploy from your machine:**

```bash
npx wrangler login
npm run deploy          # builds, then wrangler deploy
```

**Or connect the repo** in the Cloudflare dashboard → Workers & Pages →
Create → Import a repository. Settings:

| Field | Value |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy -c dist/server/wrangler.json` |

**Environment variables — these must be BUILD variables, not runtime secrets:**

| Key | Value |
|---|---|
| `PUBLIC_API_URL` | `https://your-api.onrender.com` (no trailing slash) |
| `PUBLIC_SITE_URL` | `https://your-worker.workers.dev` or your domain |
| `PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` |
| `PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key — a client credential, safe to publish |

Astro inlines every `PUBLIC_*` variable into the bundle at build time. Setting
them only as runtime secrets silently leaves the old value compiled in — the
deployed site will keep calling `localhost:8080` and every page will fall back
to static content. **Changing either value requires a rebuild, not just a
redeploy.**

Preview the real worker runtime locally with `npm run cf:preview`.

> Astro sessions are switched off in `astro.config.mjs` (`session: false`). The
> site is stateless, and leaving them on would make the adapter demand a
> Cloudflare KV namespace binding at deploy time.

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

## Post images

Images embedded in a post go to **Cloudinary** when it is configured, and to
MongoDB GridFS when it is not. Both work; Cloudinary is strongly preferred in
production because GridFS images are served by the API, so they inherit
Render's cold start.

To switch, set these in Render (Dashboard → Settings → API Keys in Cloudinary):

```
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

The API prints which store is live at boot:

```
Post images: Cloudinary CDN
```

Delivery URLs carry `f_auto,q_auto,w_1600,c_limit`, so Cloudinary serves AVIF
or WebP per browser at a sensible quality and never wider than the article
column needs. That usually more than halves image weight, which is the biggest
single lever on Largest Contentful Paint.

**Sharing the account with another project is fine.** Uploads go into
`CLOUDINARY_FOLDER` (default `priyanshu-portfolio/posts`), and deletion is
fenced to that folder: `destroyImage()` refuses any public id outside it and
logs the refusal. Even a bug or a corrupted row cannot reach another project's
assets. Give each project its own folder and they stay isolated.

Note the free tier's 25 credits are **per account**, so projects sharing one
account share the storage and bandwidth pool.

Existing GridFS URLs keep resolving after the switch — `/api/images/:id` is
still served — so turning Cloudinary on is safe with posts already published.

**Cleanup.** Images are reclaimed automatically when a post is created, updated
or deleted: the referenced set is re-derived from post bodies and anything
unreferenced is destroyed in whichever store holds it. A 30-minute grace window
(`IMAGE_GRACE_MINUTES`) protects freshly uploaded images that may still be in an
unsaved draft. `POST /api/images/prune` triggers it manually.

---

## Contact form verification

A visitor cannot reach the inbox without proving they own their email address.
`/contact` runs in three steps: Supabase mails a one-time code, the browser
trades that code for an access token, and the token rides along with the actual
request. The API resolves the token back to an address and stores **that**,
never the one in the request body — otherwise anyone could confirm their own
inbox and then write under someone else's name.

When the request lands, [`server/src/mailer.js`](server/src/mailer.js) pings you
through Resend, so the admin panel does not have to be checked on spec. That
call is deliberately not awaited: the request is already in MongoDB, so a Resend
outage can never turn a captured lead into a failed submit.

**Both integrations degrade to off.** With no `SUPABASE_*` set the form
collapses to its original single step and the API accepts anything; with no
`RESEND_*` set notifications are skipped. Local development needs neither.
Boot logs which mode is live:

```
Contact gate: Supabase email OTP
Notifications: Resend → you@yourdomain.com
```

### Setting it up

The two mails have different requirements, because they go to different people.

1. **The alert to you** needs nothing but a Resend account. Its shared
   `onboarding@resend.dev` sender is allowed to deliver to the address the
   account was signed up with, so `NOTIFY_FROM=Portfolio <onboarding@resend.dev>`
   and `NOTIFY_TO=<your signup address>` works with no DNS at all. With a
   domain verified in Resend (Domains → add → SPF/DKIM at your registrar), move
   `NOTIFY_FROM` to `notify@yourdomain.com` for better deliverability and the
   freedom to notify any address.
2. **The code to the visitor** needs custom SMTP in Supabase, and this is not
   optional. Supabase locks email templates until an SMTP provider is
   configured, and the whole flow depends on editing them (step 3) — the stock
   templates send a magic link, which a code input has no way to accept.
   Its built-in mailer is therefore a dead end here, regardless of its
   two-per-hour cap.

   Any SMTP provider works. It does **not** have to be Resend, and it does not
   require a domain:

   | Provider | Host / port | Needs a domain? |
   |---|---|---|
   | Gmail | `smtp.gmail.com` : `587` | no — 2FA app password, ~500/day |
   | Brevo | `smtp-relay.brevo.com` : `587` | no — verifies one sender address, 300/day |
   | Resend | `smtp.resend.com` : `465` | **yes** — username `resend`, password an API key |

   Resend still sends the alert to you either way; this choice only governs the
   codes going out to visitors.
3. **Switch the email templates to a code.** Auth → Email Templates: replace
   `{{ .ConfirmationURL }}` with `{{ .Token }}` in **both** *Confirm signup*
   (first-time addresses) and *Magic Link* (returning ones). Miss this and
   people receive a link the form has no way to accept.
4. **Tighten the limits.** Auth → Rate Limits governs how fast codes can be
   requested — the anon key is public, so this is what stops someone scripting
   mail to arbitrary addresses on your Resend quota. Auth → Providers → Email
   sets the code's lifetime; an hour is the default, ten minutes is plenty.

Verified requests are flagged `emailVerified` and carry the Supabase user id.
The admin panel shows a **verified** badge on those, so rows that predate this
gate stay visibly unverified rather than being quietly relabelled.

## SEO

- Per-page `<title>`, meta description, canonical and Open Graph tags.
- A JSON-LD `@graph` on every page cross-referencing `Person` and `WebSite`,
  plus `BreadcrumbList` on inner pages, `BlogPosting` on articles,
  `ProfessionalService` + `FAQPage` on `/services`, `ContactPage` on `/contact`.
- `/sitemap.xml` is generated per request, so a post published from `/admin` is
  in the sitemap immediately rather than at the next build.
- `public/og.png` (1200×630) is the social preview card. Regenerate it if the
  headline changes.
- `/admin` is `noindex, nofollow` and disallowed in robots.txt.

---

## Before you go live

- [ ] **Replace the placeholder LinkedIn and GitHub URLs** in `identity`
      ([`src/data/site.ts`](src/data/site.ts)) — these are guesses
- [ ] Set `PUBLIC_SITE_URL` to your real domain (it feeds canonical, OG and the sitemap)
- [ ] Upload your résumé PDF via `/admin` → Files, so `/files` and the
      "Download résumé" links have something to serve
- [ ] Publish a first writeup — `/writeups` currently shows an honest empty state
- [ ] Submit the sitemap in Google Search Console
