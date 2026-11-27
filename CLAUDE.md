# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Vite + React 19 + TypeScript, npm:

```bash
npm install
npm run dev            # dev server on :3000 (alias: npm start)
npm run build          # tsc -b, then vite build -> /dist
npm run preview        # serve the production build
npm run typecheck      # tsc -b only
npm run lint           # eslint (flat config, eslint.config.js)
npm test               # vitest run
npm run test:watch
npx vitest run src/lib/format.test.ts     # one file
npx vitest run -t 'formatNumber'          # one test by name
```

## Node version constraint

The toolchain is pinned to the newest releases that still run on **Node 20.12**:
Vite 6 (not 7/8), ESLint 9 (not 10), Vitest 3 (not 5), `@testing-library/jest-dom`
pinned to `~6.9.1` (6.10.0 is a broken release requiring Node ≥22).

Vite 7+, ESLint 10 and Vitest 5 all require Node `^20.19 || >=22.12`. Upgrading
Node to 22 LTS is the prerequisite for moving any of them — bump them together,
not piecemeal, and drop the `jest-dom` pin at the same time.

## Architecture

Single-page SWAPI browser. Function components and hooks only — no state
library, no class components.

```
main.tsx → BrowserRouter → App (routes) → Layout (chrome) → ResourceBrowser
```

**One page component, three resources.** `ResourceBrowser` is the whole of
`/planets`, `/people` and `/species`. Everything that differs between them lives
in `src/config/resources.ts` as a `ResourceDescriptor`: the SWAPI path, the
title, which stat fields to show and how to format each, and which link array
feeds the related rail. Adding a resource means adding a descriptor and mounting
a route — do not fork the page component.

Each collection is mounted twice (`path="planets"` and `path="planets/:id"`)
sharing **one element instance**, so moving between gallery and dossier updates
in place instead of remounting and refetching the index. `ResourceBrowser` then
renders in two modes off the URL:

- `/planets` — search bar + `RecordGrid` gallery of the whole collection
- `/planets/3` — back link + `DetailCard` dossier + `RelatedRail`

**Data layer** (`src/lib/swapi.ts` + `src/hooks/`):

- `fetchAll` walks SWAPI's `next` cursor to the end (capped at `MAX_PAGES`).
- **Ids always come from the record's own `url`** via `parseResourceUrl`, never
  from a list index. SWAPI's `people` collection skips id 17, so index-based ids
  are wrong from the 17th record on. This is covered by tests — keep it that way.
- The three fetching hooks (`useResourceIndex`, `useResourceDetail`,
  `useRelatedRecords`) share one shape: store **only settled results**, tagged
  with a `key` identifying the request, and derive `loading` by comparing that
  key with the current one. No `setState` runs synchronously inside an effect —
  `eslint-plugin-react-hooks` v7's `set-state-in-effect` rule enforces this, and
  it also prevents StrictMode double-invoke from duplicating data and stops a
  previous record's data showing under a fresh URL.

**Artwork** (`src/lib/images.ts`, `RecordArtwork`, `RecordSigil`): SWAPI serves
no images. The original app hotlinked `starwars-visualguide.com`, which has since
been sold and now 301-redirects every asset to an unrelated site — do not
reintroduce it. Images come from Wookieepedia's MediaWiki API, looked up **by
record name**, batched (≤40 titles per request, API cap is 50), memoised for the
session, and resolved through MediaWiki's `normalized`/`redirects` chains so the
map is keyed by the name that was asked for. Anything without a match falls back
to `RecordSigil`, a deterministic SVG schematic seeded from the record's
kind + id. `origin=*` is appended raw to the query string — MediaWiki matches it
literally for CORS, so it must not be percent-encoded.

## Design system

Tokens live in `@theme` in `src/index.css`; Tailwind v4 derives utilities from
them (`--color-saber` → `text-saber`, `bg-saber`, `border-saber`). Change a token
there and the whole UI follows.

- Custom utilities must be declared with `@utility`, **not** `@layer utilities` —
  only `@utility` generates variants, so `hover:glow-saber` depends on it.
  Multi-element patterns (`.panel`, `.readout`, `.rail`, `.field`) stay in
  `@layer components`.
- **`.wordmark` (Star Jedi) is for the "Star Wars" wordmark only.** The face is a
  logo, not an alphabet: its uppercase `I` and `V` carry decorative glyphs, so
  "ARCHIVE" renders as "ARCHHRE" and "SPECIES" as "SPECHES". All other headings
  use `.display` (Orbitron), which can spell arbitrary record names.
- Fonts are self-hosted via `@fontsource-variable/*` — no CDN at runtime. Star
  Jedi is served from `/public/fonts`; its filename casing is inconsistent
  (`StarJedi.woff2` vs `Starjedi.ttf`) and must be matched exactly.
- Portraits in the dossier use `fit="contain"` over a blurred copy of the same
  image: Wookieepedia photos are often full-body, and cropping them to a tall
  frame cuts the subject's head off.

## Environment

`VITE_SWAPI_BASE_URL` overrides the API base (see `.env.example`); it defaults to
`https://swapi.dev/api`. A mirror is noted there for when swapi.dev is down.

## Leftovers worth knowing

`src/images/` is ~16 MB of assets the rewrite no longer references (wallpapers,
and a personal PDF — `b-immatrikulation-*.pdf` — committed in the first commit
and present in git history).
