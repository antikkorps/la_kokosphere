# CLAUDE.md

@AGENTS.md

## Project

Static marketing site for La Kokosphère (Cécile Pascual, hypnotherapist in
Le Mans). Astro 7 + Tailwind 4 (Vite plugin) + Vue 3 islands, content in
Sanity, deployed on Netlify (Node 22). The client edits content herself in the
Sanity Studio: anything she is expected to change belongs in a Sanity schema,
not in code.

`README.md` is partly outdated (it lists pages and components that no longer
exist): trust the code and `AGENTS.md` over it.

## Commands

```bash
npm ci                 # install (root); studio-sanity/ has its own npm ci
npm run dev            # Astro dev server
npm run dev:all        # Astro + Sanity Studio
npm run build          # static build to dist/ (fetches Sanity at build time)
npm test               # tests on an existing dist/
npm run test:ci        # build, then tests (what CI runs)
npm run studio:build   # build the Studio (run after any schema change)
npm run studio:deploy  # publish the Studio for the client
npm run kiff:seed      # one-off: create the Kiff au Taf Sanity document (SANITY_TOKEN)
```

Single test file: `node --test tests/kiff-content.test.js`.

## Before pushing

```bash
npm run test:ci
```

If `studio-sanity/` changed, also: `cd studio-sanity && npm run build`.

## Workflow

- Plan first, then TDD: write the failing test and show the RED output before
  implementing; re-run and show the GREEN output after.
- One function, one responsibility. Functions under 30 lines, files under ~200
  lines; split by responsibility, never arbitrarily.
- DRY with judgement: factor out on the third repetition; no abstraction with a
  single caller. Flag DRY violations.
- Use current best practices for the versions already installed. No deprecated
  APIs. Never add a dependency without saying so and why.
- Comments in English, explaining why, not what.
- At the end of each feature, delegate a code review to a subagent that
  receives only the diff and the spec.
- Before every push: run the "Before pushing" command from the repo's
  CLAUDE.md; do not push if it fails; never use `--no-verify`; paste the test
  output in the summary.

## Code structure

- `src/pages/` — one file per route; URLs end with a trailing slash.
- `src/components/` — shared components; `src/components/kiff/` belongs to the
  Kiff au Taf page only.
- `src/lib/` — Sanity client and GROQ queries (`sanity.ts`, `kiffAuTaf.js`).
- `src/utils/`, `src/data/` — pure logic and fixed data, unit-tested at source.
- `src/styles/global.css` — site-wide styles; page-specific CSS must be scoped
  under a page class (see `kiff-au-taf.css`).
- `studio-sanity/` — Sanity Studio, separate `package.json`; schemas in
  `schemaTypes/`, singletons declared in `sanity.config.ts` (`SINGLETONS`).
- `netlify/functions/` — serverless functions, ESM only.
- `tests/` — `node:test`; most assertions run on the built `dist/`.
- `scripts/` — one-off maintenance scripts, never run at build time.

## Project-specific rules

- Language: user-facing text is French. Comments in new code are English;
  existing French comments stay as they are, do not translate them in passing.
  Commit messages: French Conventional Commits (`fix(audios): …`), as in
  `git log`. No AI attribution trailers or session links.
- Tests assert on `dist/`, not on sources: SEO regressions (several H1, broken
  sitemap, redirecting links) compile fine. Extend `tests/*.test.js` instead
  of checking by hand. Add new routes to `ROUTES` in `tests/helpers.js`.
- Build-time content comes from live Sanity: tests on `dist/` must assert
  structure, never exact counts or values the client can edit.
- One stylesheet for the whole site (`cssCodeSplit: false`, tested). Page
  fonts are loaded with a `<link>` in the page's `head` slot, not in
  `global.css`.
- The CSP lives only in `netlify.toml` and is tested against every resource
  the pages load. A new third-party origin (script, frame, image, font) needs
  a CSP update in the same change.
- `global.css` forces heading fonts with `!important` inside `@layer base`;
  an unlayered `!important` loses against it. Override inside `@layer base`
  with higher specificity.
- No scheduled rebuilds: the site is rebuilt only by the Sanity → Netlify
  webhook on any publish. Anything time-sensitive (past dates) must also be
  handled in the browser.
- When a Sanity document exists it is authoritative: an emptied field stays
  empty (Sanity drops it, GROQ returns null), never fall back to defaults.
- Secrets (`SANITY_TOKEN`, R2, Brevo, `CLEANUP_SECRET`) live in Netlify env
  vars; `env.example` lists the names. Never commit a `.env`.
- Check Sanity local vs runtime versions when touching `studio-sanity/`.
