# East Leake FC — coming soon

A single-page holding site for East Leake FC, to sit at the club's domain until the
full club site lands.

It is built on the same stack and the same design tokens as
[touchlineHQ/clubsPlatform](https://github.com/touchlineHQ/clubsPlatform) — React 19,
Vite 5, Mantine 9, TypeScript, deployed to Cloudflare Pages — so the club's first
impression already matches the site that replaces it. The colours and fonts in
`src/theme.ts` are copied verbatim from the platform's `website/src/theme.ts`.

Everything the holding page has no use for is left out: no router, no analytics, no
auth, no Pages Functions, no database.

## Running it

Node 22+ (see `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:5173
```

Other scripts:

```bash
npm test         # vitest — smoke test over the page
npm run build    # tsc && vite build → dist/
npm run preview  # serve the built output with Vite
```

To check the build the way Cloudflare will actually serve it — including the
security headers in `public/_headers`, which `vite preview` ignores:

```bash
npm run build
npx wrangler pages dev dist
```

## Replacing the crest

`public/images/badge.svg` is a **placeholder** — a plain hexagonal `ELFC` monogram in
the platform orange. Drop the club's official artwork in its place.

Keeping the filename is the easy path: `index.html` points the favicon, the
apple-touch-icon and the Open Graph image at it, and `src/ComingSoon.tsx` renders it.
If you'd rather use a PNG or WebP, update `BADGE_SRC` in `src/ComingSoon.tsx` and the
three `href`/`content` references in `index.html`.

Two constraints worth knowing:

- The crest must be served from this origin. `public/_headers` sets
  `img-src 'self' data:`, so a crest hotlinked from elsewhere will be blocked.
- If the path is ever wrong, the page falls back to a football glyph rather than
  showing a broken image.

The copy lives in `src/ComingSoon.tsx` and is a handful of plain strings.

## Deploying

`.github/workflows/deploy.yml` builds and deploys on every push to `main`, and can be
run by hand from the Actions tab.

Before the first deploy:

1. **Create the Cloudflare Pages project.** Name it `eastleakefc`, as a *direct upload*
   project — not a Git integration. The workflow uploads `dist/` itself; Cloudflare's
   own build settings are never used.
2. **Add two repository secrets** (Settings → Secrets and variables → Actions):
   `CLOUDFLARE_API_TOKEN` (with the *Cloudflare Pages: Edit* permission) and
   `CLOUDFLARE_ACCOUNT_ID`.
3. **Make sure `main` exists.** This repository was empty before this branch, so
   whichever branch was pushed first became the default. The workflow triggers on
   `main`, so merge into `main` (or rename the branch) before expecting a deploy.
4. Point the club's domain at the Pages project under *Custom domains*.
