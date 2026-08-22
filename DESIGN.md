# Design System — priyanshu.dev

A dark-first, engineering-native design language modelled on **Vercel / Geist**.
The rule behind every decision: *the interface should feel like a well-built
developer tool, not a marketing brochure.*

---

## 1. Principles

| # | Principle | What it means in practice |
|---|-----------|---------------------------|
| 1 | **Borders, not shadows** | Depth comes from 1px hairlines and near-black surface steps. No drop shadows, no glassmorphism. |
| 2 | **Dark is the default** | Pure `#000` canvas. Light is a full, equal theme — not an afterthought — reachable from the header toggle. |
| 3 | **Whitespace is structure** | Sections breathe at 96–160px vertical rhythm. Crowding reads as amateur. |
| 4 | **Two typefaces, one job each** | Sans for anything a human reads as a sentence. Mono for anything a machine produced. |
| 5 | **Motion is a hint, not a show** | 150–200ms, opacity + 2–4px translate. Nothing bounces. |
| 6 | **JavaScript only where it earns its place** | Theme, motion and the admin panel ship JS. Nothing else does. |

---

## 2. Color tokens

Defined as CSS custom properties in `src/styles/global.css`, exposed to Tailwind
through `@theme`.

Tokens are declared twice — once on `:root` / `[data-theme='dark']`, once on
`[data-theme='light']` — and aliased into Tailwind through `@theme`. Components
never reference a hex value directly, so both themes come for free.

### Surfaces (dark — default)
| Token | Hex | Use |
|-------|-----|-----|
| `--bg` | `#000000` | Page canvas |
| `--bg-subtle` | `#0A0A0A` | Alternating section bands |
| `--surface` | `#0E0E0E` | Cards, panels |
| `--surface-hover` | `#161616` | Card hover state |

### Borders
| Token | Hex | Use |
|-------|-----|-----|
| `--border` | `#1F1F1F` | Default hairline, card outline, dividers |
| `--border-strong` | `#2E2E2E` | Hover state, focused inputs |

### Text
| Token | Hex | Use |
|-------|-----|-----|
| `--fg` | `#EDEDED` | Headings, primary text |
| `--fg-muted` | `#A1A1A1` | Body prose, descriptions |
| `--fg-subtle` | `#7A7A7A` | Metadata, captions |
| `--fg-faint` | `#4D4D4D` | Decorative numerals **only** — never body or label text (2.4:1) |

### Accent
| Token | Hex | Use |
|-------|-----|-----|
| `--accent` | `#0072F5` | Links, focus rings, active nav |
| `--accent-fg` | `#52A8FF` | Accent text on dark |
| `--success` | `#0FCE7C` | "Available for work" status dot |

> **Primary CTA is inverted, not colored.** White background, black text — the
> Vercel signature. Blue is reserved for links and focus, never for buttons.

---

## 3. Typography

Both faces are **self-hosted variable fonts** (`@fontsource-variable`). No
Google Fonts request, no layout shift, no third-party origin.

### Sans — `Inter Variable`
Everything a person reads as language: headings, paragraphs, nav labels, project
titles.

| Role | Size | Weight | Tracking | Leading |
|------|------|--------|----------|---------|
| Display (H1) | `clamp(2.5rem, 6vw, 4.5rem)` | 600 | `-0.045em` | 1.05 |
| Section (H2) | `clamp(1.875rem, 3.5vw, 2.5rem)` | 600 | `-0.035em` | 1.15 |
| Card title (H3) | `1.125rem` | 550 | `-0.02em` | 1.3 |
| Lead paragraph | `1.125rem` | 400 | `-0.01em` | 1.6 |
| Body | `1rem` | 400 | `0` | 1.7 |

### Mono — `JetBrains Mono Variable`
**Strictly for machine-adjacent content.** Never for prose.

Permitted uses, and only these:
- Section eyebrows — `01 / SELECTED WORK`
- Technology tags — `React` `Azure` `Docker`
- Button labels
- Dates, read times, metrics, counters
- Nav links
- Anything resembling a file path, command, or identifier

| Role | Size | Weight | Tracking | Case |
|------|------|--------|----------|------|
| Eyebrow | `0.6875rem` | 500 | `0.14em` | UPPER |
| Tag | `0.75rem` | 450 | `0.01em` | as-is |
| Button | `0.8125rem` | 500 | `0.02em` | as-is |
| Metadata | `0.6875rem` | 450 | `0.08em` | UPPER |

---

## 4. Spacing & layout

- **Base unit:** 4px. Every value is a multiple.
- **Container:** `max-width: 1120px`, gutters `24px` mobile / `40px` desktop.
- **Section padding:** `96px` mobile → `160px` desktop, vertical.
- **Grid:** 12 columns conceptually; in practice `grid-cols-1 md:grid-cols-2
  lg:grid-cols-3` with `gap: 1px` on a `--border` background to produce
  hairline-joined card grids (the Vercel "sheet of tiles" pattern).

### Radii
`6px` tags and inputs · `8px` buttons · `12px` cards · `999px` status pills.

---

## 5. Components

### Card
`bg-surface` + `border border-[--border]` + `rounded-xl` + `p-6`.
Hover: border → `--border-strong`, background → `--surface-hover`, 160ms ease.
Never scales, never lifts.

### Button
| Variant | Fill | Text | Border |
|---------|------|------|--------|
| Primary | `#EDEDED` | `#000` | none |
| Secondary | `--surface` | `--fg` | `--border-strong` |
| Ghost | transparent | `--fg-muted` | none |

Height `40px`, padding `0 16px`, mono label, `rounded-lg`.

### Tag (tech stack)
Mono `12px`, `--fg-subtle` text, `--border` outline, transparent fill,
`rounded-md`, padding `2px 8px`. Tags never carry brand colors — a wall of
colored logos reads as clutter.

### Eyebrow
Mono, uppercase, `--fg-faint` number + `--fg-subtle` label, preceded by a 24px
`--border` rule. Establishes the numbered-section rhythm: `01 / ABOUT`.

---

## 6. Motion

```
--ease: cubic-bezier(0.16, 1, 0.3, 1)
```
- Hover transitions: `160ms`
- Scroll-reveal: fade `0 → 1` + `translateY(8px → 0)` over `500ms`, staggered `60ms`
- All motion wrapped in `@media (prefers-reduced-motion: reduce)` kill-switch.

---

## 7. Performance

The site is server-rendered on Cloudflare so admin edits go live instantly.
JavaScript is deliberately small and does exactly three jobs.

| Bundle | Purpose |
|--------|---------|
| Theme inline script | Resolves the theme before first paint — no flash |
| `motion.ts` | Scroll reveals, spotlight, counters, header, mobile nav |
| `ClientRouter` | Cross-page view transitions |
| `admin.ts` | Loaded only on `/admin` |

Rules that keep it fast:

- Both typefaces are self-hosted variable woff2, latin subset — no third-party
  origin, no layout shift.
- Every API call is capped at 3s and falls back to static content, so a cold
  backend can never stall a page.
- CSS is a single stylesheet, inlined when small enough.
- No analytics, no cookie banner, no tracking.

## 8. Accessibility

- Body text: `#A1A1A1` on `#000` = **9.2:1** (AAA).
- Label / metadata text: `#7A7A7A` on `#000` = **4.9:1** (AA). This is the floor
  for anything carrying meaning.
- `--fg-faint` (`#4D4D4D`, 2.4:1) is **decorative only** — section numerals and
  card indices, each either `aria-hidden` or redundant beside a legible label.
  Never use it for a heading, label, or sentence.
- Focus-visible ring: `2px solid --accent`, `2px` offset — never removed.
- Both themes are checked independently; light-mode `--fg-muted` (`#525252` on
  `#fff`) is 8.1:1.
- Motion is gated on `prefers-reduced-motion`, and scroll reveals fail open — a
  watchdog un-hides everything if the motion script never boots.
- Semantic order matches visual order; no positive `tabindex`.
