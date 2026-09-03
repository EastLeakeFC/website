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

Cloudflare Pages is connected to this repository through its **Git integration**. It
clones, builds and deploys `main` on every push, on its own:

- Build command `npm run build`, output directory `dist`.
- Node comes from `.nvmrc`. (Pages' build image defaults to Node 22 anyway, but the file
  pins it.)

**There are no Cloudflare credentials in this repository, and none are needed.** Cloudflare
holds its own authorization for the repo, so there is no `CLOUDFLARE_API_TOKEN`, no account
ID, and no deploy workflow. `.github/workflows/test.yml` only type-checks, tests and builds
— it never deploys.

To point the club's domain at the site, use *Custom domains* on the Pages project.

### wrangler.toml is the source of truth

Because `wrangler.toml` sets `pages_build_output_dir`, Cloudflare
[treats that file as authoritative](https://developers.cloudflare.com/pages/functions/wrangler-configuration/)
for the settings it declares — those fields can no longer be edited in the dashboard. Two
consequences worth remembering:

- Its `name` must stay `eastleakefc`, matching the Pages project. A mismatch fails the build.
- Change the build output directory here, not in the dashboard.
