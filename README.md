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

## Crests, links and copy

All three live at the top of `src/ComingSoon.tsx`, as `CRESTS` and `TEAMS`, so they can
be edited without reading the layout.

### The crests

| File | Club | Notes |
| --- | --- | --- |
| `public/images/bantams.webp` | East Leake Bantams F.C. | 300×381, transparent surround |
| `public/images/robins.png` | East Leake Robins Football Club | 270×268, transparent surround |

They are shown side by side as equals. Because a hexagon and a circle of the same
*height* do not read as the same size — a circle fills its box far more — they are
matched on **width** instead: heights of 168 and 134 give 132px against 135px. If you
swap either file, keep that width match rather than the heights, or one crest will
visually dominate.

`public/images/favicon.svg` is deliberately **neither crest** — a plain orange hexagon
with no lettering, used for the favicon, apple-touch-icon and link preview. The page
gives both clubs equal billing, so the tab icon picks neither. Replace it if a
club-wide mark ever exists; all three references update together.

Two constraints worth knowing:

- Crests must be served from this origin. `public/_headers` sets `img-src 'self' data:`,
  so artwork hotlinked from elsewhere will be blocked.
- If a path is ever wrong that crest hides itself, and the page falls back to a football
  glyph only if both fail — never a broken image.

### The team links

Three teams, two crests: there is no Ladies artwork. That is why the links are a flat
row of three rather than hung off the crests — every team gets identical treatment, so
the Ladies are not visibly second-class for lacking a badge. Edit `TEAMS` to change
them; the tests assert the exact URLs.

The copy is a handful of plain strings in the same file.

## Deploying

Cloudflare Pages is connected to this repository through its **Git integration**. It
clones, builds and deploys `main` on every push, on its own.

**All build settings live in the Cloudflare dashboard**, under *Settings → Build*:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | *(blank — the repo root)* |

Node comes from `.nvmrc`. Pages' build image defaults to Node 22 anyway, but the file pins
it; override with a `NODE_VERSION` build variable if that ever needs to change.

**There are no Cloudflare credentials in this repository, and none are needed.** Cloudflare
holds its own authorization for the repo, so there is no `CLOUDFLARE_API_TOKEN`, no account
ID, and no deploy workflow. `.github/workflows/test.yml` only type-checks, tests and builds
— it never deploys.

### Reaching the site

The public address is **https://eastleakefc.co.uk**, set up under *Custom domains* on the
Pages project.

Cloudflare also serves the same build on the `*.pages.dev` hostname it assigns, and Pages
offers **no dashboard setting to switch that hostname off**. So `functions/_middleware.ts`
does it: a 301 from `<project>.pages.dev` to the custom domain, carrying the path and query
across so existing links still land where they pointed.

Preview deployments are deliberately exempt. They sit one label deeper
(`<version>.<project>.pages.dev`) and are protected with Access, so the middleware separates
them by label count — three means production and gets redirected, four means a preview and is
served as normal. `functions/_middleware.test.ts` pins that in both directions, because
getting it wrong either way is silent.

`public/_headers` additionally marks the `pages.dev` hostnames `X-Robots-Tag: noindex`. With
the redirect in place that matters mainly for previews, which are served rather than
redirected; on the production hostname it is a backstop should the middleware ever be removed.
The rules are scoped by hostname, so `eastleakefc.co.uk` is unaffected and stays indexable.

**Security headers survive the middleware.** Cloudflare warns that `_headers` does not apply
to Pages Functions, but that covers responses a Function *generates* — not static assets
served through `next()`. Verified with `wrangler pages dev`: with the middleware active, a
request to the custom domain still returns the full CSP, HSTS, `X-Frame-Options` and
`Referrer-Policy`. If this middleware ever starts building its own asset responses, those
headers have to be attached by hand.

**Deliberately not a `robots.txt`.** That file is served from the same build output to every
hostname, so a blanket `Disallow` in it would deindex the real site along with `pages.dev`. A
host-scoped `X-Robots-Tag` is the only one of the two that can tell the addresses apart.

### Why there is no wrangler.toml

There was one, and it caused more trouble than it was worth. A Wrangler file that sets
`pages_build_output_dir` becomes the
[source of truth](https://developers.cloudflare.com/pages/functions/wrangler-configuration/)
for the settings it declares, which locks the matching dashboard fields and makes the
build fail if its `name` does not exactly match the Pages project — something Cloudflare
[calls a top cause of build failures](https://developers.cloudflare.com/changelog/post/2025-02-20-builds-name-conflict/).

That file earns its place when a project has Pages Functions or bindings to declare. This
site is static — no Functions, no D1, no KV — so it had nothing to configure and only a
failure mode to contribute. If Functions are ever added, reintroduce it then, and make sure
`name` matches the Pages project exactly.
