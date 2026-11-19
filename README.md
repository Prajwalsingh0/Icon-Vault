# IconVault

**173,000+ open-source icons. One local-first icon library.**

IconVault is a self-contained web app for browsing, searching, customizing, and
copying a large catalog of redistributable SVG icons — fully offline, no icon
API, no backend. Every icon is stored as a local file and lazy-loaded on demand.

## Highlights

- **173,364 unique icons** across **82 open-source packs** and **58 categories**
- Local inverted search index with exact, prefix, fuzzy (typo-tolerant), and
  multi-word matching — average search ~5 ms
- Search suggestions, recent searches, popular searches, synonym/natural-language
  queries (`"cloud server"`, `"filled heart"`, `"shopping cart"`)
- Live icon customizer: size, color, background, stroke width, rotation,
  opacity — copy or download customized SVG / PNG
- Copy snippets for SVG, HTML, React, Vue, and CSS (real code, no fake packages)
- Collections (curated + live-search groupings), favorites, and up-to-4 icon
  compare — all localStorage-backed
- Dark/light mode, keyboard shortcuts (`/` search, arrows/Enter/Esc), ARIA
  combobox semantics, responsive layouts

## Architecture

```
search index ──► matching icon indexes ──► metadata shard ──► SVG shard
```

- `src/icon-data/search/` — `directory.json`, `vocab.json`, `filters.json`
  (~13 MB, loaded once on library pages) + 16 lazy `postings-*.json` shards
- `src/icon-data/meta/` — 58 metadata shards (~670 KB each), fetched only for
  the icons on the visible page
- `src/icon-data/shards/` — 162 SVG shards (~163 MB), lazy-loaded and cached
- `src/icon-data/incoming/` + `catalog.json` — build-time sources, never
  fetched at runtime

The homepage loads **0 bytes** of icon data. Icon detail loads one metadata
shard + one SVG shard. The 37 MB `catalog.json` is never downloaded by the
browser.

## Tech stack

- React + TypeScript, TanStack Start / Router, Tailwind CSS
- Vite (rolldown-vite) + Nitro → `.vercel/output` for Vercel deployment
- Node test runner (`node --test`) for catalog/search/unit tests

## Development

```bash
npm install
npm run dev          # local dev server (Vite + Nitro)
npm run build        # production build → .vercel/output + db:migrate
npm run preview      # preview the production build
npm test             # product test suite
npm run typecheck    # TypeScript check
```

## Icon pipeline

```bash
npm run icons:compile        # incoming/ → shards/ + catalog.json
npm run icons:build-search   # catalog.json → search/ + meta/ runtime index
npm run icon-stats           # catalog statistics
```

- Sources live in `src/icon-data/incoming/<pack>/` (`pack.json` + `icons.json`)
- Dedupe is exact-SVG-hash based at compile time
- Licenses are tracked per pack in `src/data/packs.js` with attribution flags
  (MIT/Apache/ISC/CC0/CC-BY/CC-BY-SA/Unlicense); incompatible or ambiguous sets
  (e.g. GPL, OFL font-glyphs) were excluded at import

## Repository layout

| Path | Purpose |
|---|---|
| `src/components/pages/` | Home, Library, IconDetail, Collections, Favorites, Compare, Docs, Packs, Licenses |
| `src/components/icons/` | IconCard, IconGlyph, IconPreview, IconCustomizer, SearchBar, CopyButton, grids |
| `src/lib/` | `icon-registry.js` (index + lazy loaders), search, snippets, favorites/collections/compare |
| `src/icon-data/` | catalog sources + generated runtime index (see Architecture) |
| `src/data/` | categories, collections, packs, stats (generated from the real catalog) |
| `scripts/` | icon compile/search-index build steps, tests, env wrapper |
| `server/middleware/` | Nitro middleware (PWA install/manifest/OG identity) |
| `migrations/` | database migrations (`npm run db:migrate`) |

## Deployment

Configured for Vercel via `vercel.json` (`npm install --omit=dev`) and Nitro's
`.vercel/output` build. `DATABASE_URL` is optional — the app falls back to
PGLite, which migrates itself.

## Tests

`npm test` covers catalog integrity (unique IDs, exact-duplicate detection,
metadata↔SVG resolution, orphan shards, posting/filter index validity), the
search index, zip/write-atomic/migration helpers, and the TypeScript suite —
59+ tests, all passing.
