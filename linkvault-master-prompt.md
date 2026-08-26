# LinkVault — Master Build Prompt

**Stack:** Next.js (App Router) + Supabase (Postgres, Auth, Storage) + Tailwind + Framer Motion
**Hosting:** Vercel (free tier) + Supabase (free tier)
**Theme:** Manga / Neo-Brutalist (see Phase 4 for full token spec)
**Rule:** No hardcoded domain terms anywhere in code — all categories, types, and labels are data/config-driven, not hardcoded strings scattered through components.

Feed each phase to the agent one at a time. Do not start Phase N+1 until Phase N is working end-to-end.

---

## PHASE 0 — Project Scaffold

Set up a Next.js 14+ App Router project with TypeScript, Tailwind, and Supabase client.

Requirements:
- `npx create-next-app` with TypeScript, App Router, Tailwind enabled
- Install `@supabase/supabase-js`, `@supabase/ssr`, `framer-motion`, `cmdk` (command palette), `react-force-graph-2d`
- Set up Supabase project; store `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`
- Basic Supabase auth (email/password or magic link) — single-user app, but auth still gates writes
- Folder structure: `/app`, `/components`, `/lib/supabase`, `/lib/types`, `/config`

Deliverable: a running app with login and an empty authenticated dashboard route.

---

## PHASE 1 — Data Model & Schema

Design the schema so `sites`, `skills`, and `workflows` share a common base rather than being three unrelated tables — this keeps search, tagging, and the graph view generic instead of type-specific.

Tables:
- `items` — id, user_id, type (`site` | `skill` | `workflow`), title, summary, category, tags (text[]), source_url (nullable), created_at, updated_at
- `item_content` — item_id (FK), body (jsonb) — holds type-specific payload:
  - site: `{ url, favicon, screenshot_url }`
  - skill: `{ instructions, model_target, example_usage }`
  - workflow: `{ steps: [{ order, title, description, linked_item_id }] }`
- `item_links` — from_item_id, to_item_id, relationship (e.g. `depends_on`, `related_to`) — this powers the graph view
- `collections` — id, user_id, name, description
- `collection_items` — collection_id, item_id

Categories and relationship types should live in a `config/taxonomy.ts` file, not hardcoded in queries or components, so new types can be added later without touching schema logic.

Deliverable: Supabase tables created via migration, with TypeScript types generated/mirrored in `/lib/types`.

---

## PHASE 2 — Import Pipeline

Build the bulk import flow:
- Import screen accepts pasted URLs (newline-separated), pasted JSON, or pasted freeform text (for skills/workflows)
- For each entry, call an LLM (via API route `/api/categorize`) to determine: type, category, tags, one-line summary
- Show live per-item status as processing happens (queued → categorizing → saved), not a blocking spinner
- Deduplicate against existing `source_url` before inserting
- Batch requests to avoid rate limits; cache results so re-importing the same content doesn't re-call the LLM

Deliverable: paste 10 mixed URLs/notes, watch them get classified and land in the database with correct type/category/tags.

---

## PHASE 3 — Core Pages & Navigation

Build these routes:
1. `/dashboard` — recent items, stat strip (total items, items by type, streak), quick-add
2. `/library` — filterable grid (by type, category, tag), search bar, command palette (Cmd+K) for fuzzy search
3. `/library/[id]` — item detail: full content, related items (via `item_links`), edit/delete
4. `/graph` — full-screen force-directed graph of all items and their `item_links`
5. `/collections` and `/collections/[id]` — curated groupings
6. `/import` — the Phase 2 flow
7. `/settings` — LLM API key entry, export (JSON download of all data), account

Deliverable: full navigation working with real data from Phase 1/2, no styling polish yet.

---

## PHASE 4 — Manga / Neo-Brutalist Theme

Apply this design system across every page built in Phase 3.

### Tokens (`tailwind.config.js`)
```js
colors: {
  'comic-bg': '#F4EFEA',
  'comic-surface': '#FFFFFF',
  'comic-ink': '#111111',
  'comic-red': '#D32F2F',
  'comic-tone': '#E5DFD6',
},
boxShadow: {
  'neo-sm': '2px 2px 0px #111111',
  'neo-md': '4px 4px 0px #111111',
  'neo-lg': '6px 6px 0px #111111',
},
borderWidth: { '3': '3px' }
```

### Fonts
- Headers/brand: Anton or Bebas Neue, uppercase, bold/900
- Section titles: Archivo Black or Syne, uppercase, 800-900
- Body: Inter or Plus Jakarta Sans, sentence case, medium
- Pills/metadata: JetBrains Mono, uppercase, bold

### Core components to build
- `.manga-card` — white surface, 2.5px solid ink border, `neo-md` shadow; on hover, translate `-2px,-2px` and shadow grows to `neo-lg`. Used for all item cards, stat tiles, and dashboard widgets.
- `.manga-chip` — skewX(-10deg) container with counter-skewed inner `<span>` to keep text upright; active state fills `comic-red` with white text. Used for category filters and type tabs.
- `.manga-screentone` — radial-gradient halftone pattern (`radial-gradient(#111111 15%, transparent 16%)`, `background-size: 6px 6px`). Used as texture in empty states, loading screens, and detail-page header bands.
- Bottom nav (if mobile breakpoint) — 3px top border, active tab gets inverted `comic-red` block.

### Constraints (do not violate)
- Zero border-radius anywhere — strict angular geometry
- Zero blur, ever — no `backdrop-blur`, no soft shadows, no gradient overlays
- All shadows are hard offset shadows only (`Npx Npx 0px #111111`)
- All headers/labels uppercase; body copy sentence case

Deliverable: every page from Phase 3 restyled with these tokens and components, visually consistent.

---

## PHASE 5 — Motion Layer

Add Framer Motion on top of the neo-brutalist base — motion should feel **snappy and discrete**, matching the hard-edge aesthetic, not smooth/soft.

- Page transitions: quick slide/translate (100-200ms), no fade-through-blur
- Card hover/tap: the manga-card translate+shadow-grow effect, spring-based but fast
- Graph view: force-graph physics for node layout; nodes rendered as small manga-card-style rectangles (white fill, black stroke, offset shadow) rather than circles; selected node and its edges highlight in `comic-red`
- Import screen: per-item status changes animate as a quick state-swap, not a cross-fade

Deliverable: the app feels alive without ever using blur or soft easing.

---

## PHASE 6 — Deployment

- Push to GitHub, connect repo to Vercel (free tier)
- Supabase project on free tier — confirm you're within 500MB DB limit
- Environment variables set in Vercel dashboard
- Confirm auth redirect URLs are set for the production domain

Deliverable: live URL, fully functional, free to run.

---

## Notes for the agent
- Follow phases strictly in order; each phase's deliverable should be verifiable before moving on
- No hardcoded category/type strings in components — pull from `config/taxonomy.ts`
- Keep LLM categorization calls cached/batched to control cost
- Match the constraints in Phase 4 exactly — this is a deliberately flat, hard-edged aesthetic; do not "soften" it with rounded corners or shadows out of habit
