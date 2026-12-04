# East Leake FC

Public site for the Bantams, Ladies and Robins. Fees, registration and team
admin are out of scope — they are moving to Team Fee Pay. Boundaries, the
decisions still required, and the todo list are in [docs/mvp.md](docs/mvp.md).

React 19, Vite 5, Mantine 9, TypeScript, Cloudflare Pages. No accounts, no
database, no analytics. Routes are real paths (`/teams/bantams`, not a hash).
The build writes each public page as a flat file (`dist/club.html`,
`dist/club/fees.html`) with that page's own title and canonical tag, which
Cloudflare serves at the address without a slash (`/club`). `/club/` and
`/club.html` 308 to it. Anything else falls through the SPA rewrite in
`public/_redirects`, and `functions/_middleware.ts` decides its status: a
side page (`/teams/bantams/{team_slug}`) is checked against the feed and gets
its own head, or a 404 if the feed has no such side. If the feed can't be read
it is served as it is, so an outage never turns a real side into a 404.
Every other unknown address is a 404.

The fonts (Inter, Plus Jakarta Sans, Caveat) are self-hosted from
`@fontsource` packages, imported in `src/fonts.ts`. No request goes to Google,
and the CSP's `font-src` is `'self'`. The build never inlines a font as a
`data:` URI, because that CSP would block it.

The header crest switches between two themes: Bantams (dark, orange) and Robins
(light, crest red `#a00008`). The Ladies are part of the Robins, so the Ladies
page uses the Robins theme, and an old `ladies` theme (saved or in a link) opens
as Robins. Opening a section page sets that theme. Moving around after that does
not.

The theme is also kept in the address as `?theme=bantams` or `?theme=robins`,
on every page, so any link copied from the address bar opens in
the same theme. A theme in the link beats both the section page and the saved
choice. Case does not matter, and an unknown value is ignored and replaced with
the theme actually in use.

## Running it

Node 22+ (see `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:5173
```

Other scripts:

```bash
npm test         # vitest
npm run build    # tsc && vite build → dist/
npm run preview  # serve the built output with Vite
```

To check the build the way Cloudflare will actually serve it — including the
security headers in `public/_headers`, which `vite preview` ignores:

```bash
npm run build
npx wrangler pages dev dist
```

## Crests and section facts

Public copy, slugs and URLs live in `src/content/copy.json`, `sections.json`
and `links.json`. `src/content/site.ts` only reads those files.
Fixtures are not stored in the repo. The source is chosen by `fixturesSource`
in `links.json` (see `src/content/fixturesSource.ts`). The browser reads
`/api/fixtures`, and
`functions/api/fixtures.ts` fetches
`https://fixtures.touchlinehq.co.uk/feeds/clubs/east-leake.json`. `npm run dev`
proxies that same path. U7 to U11 are listed on their section page. Their
fixtures are not. Any further training-only group would be listed from
`src/content/training.json`, not inferred from a match.
Each section has an age list in `sections.json`: U6 to U15 for the Bantams,
U16 and U18 for the Robins, and none for the Ladies. U6 is training only.
An age is shown even when the feed has no team for it. There is no fixtures
page. The next match is on the home page and on the team page, with one
latest result on the home page. The season stays on Full-Time. If the feed
does not answer, the browser shows the last card it loaded. It does not put
an outage message on the page.

`/club` is the club overview. Under it are Find a team (`/club/find-a-team`),
the 2026/27 committee (`/club/committee`), the public files
(`/club/documents`), welfare (`/club/welfare`), fees (`/club/fees`) and the
privacy notice (`/club/privacy`), with a club sub-nav on each. Phone numbers
are not published. A committee email has to be `@eastleakefc.co.uk`.
`admin@` and the Purelymail address are not on the page. Managers’ reps,
playing fields and football development have no mailbox yet.
The Bantams matchday sheet is shown on Find us. Home games for all three
sections are at East Leake Playing Fields, Costock Road. Pay fees leaves the site for the current
payments page. Do not link a public file that is not there.

### The crests

| File | Club | Notes |
| --- | --- | --- |
| `public/images/bantams.webp` | East Leake Bantams F.C. | 300×381, transparent surround |
| `public/images/robins.png` | East Leake Robins Football Club | 270×268, transparent surround |
| `public/images/ladies.png` | East Leake Ladies | 1055×1288, transparent. The black line stays on the bird and the ribbon. The words are white with a thin black edge |

The three crests are matched on **width**, not height. A wide badge at the same
height as a tall one would dominate. Hero heights of 168, 134 and 152 come out
at about the same width. The header is the wordmark only. If you swap a file,
keep that width match.

`public/images/favicon.svg` is deliberately **neither crest** — a plain orange
hexagon with no lettering, used for the favicon and apple-touch-icon. The site
gives the section badges equal billing, so the tab icon picks neither. Link
previews use `public/images/og.png` (1200×630). Replace the hexagon if a
club-wide mark ever exists.

Two constraints worth knowing:

- Crests must be served from this origin. `public/_headers` sets `img-src 'self' data:`,
  so artwork hotlinked from elsewhere will be blocked.
- If a path is wrong that crest hides itself. The wordmark or the other crest
  remains; the page does not show a broken image.

### The team links

Three sections. Facebook URLs are asserted exactly in `src/App.test.tsx`.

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

**`robots.txt` allows crawling and points at the sitemap.** It does not
`Disallow`, because the same file is served on every hostname. `pages.dev`
stays out of search via the host-scoped `X-Robots-Tag: noindex`.

### Why there is no wrangler.toml

There was one, and it caused more trouble than it was worth. A Wrangler file that sets
`pages_build_output_dir` becomes the
[source of truth](https://developers.cloudflare.com/pages/functions/wrangler-configuration/)
for the settings it declares, which locks the matching dashboard fields and makes the
build fail if its `name` does not exactly match the Pages project — something Cloudflare
[calls a top cause of build failures](https://developers.cloudflare.com/changelog/post/2025-02-20-builds-name-conflict/).

That file earns its place when a project has bindings to declare. This site
has three Pages Functions, all discovered from the `functions/` directory
without a Wrangler file: `functions/_middleware.ts` redirects the production
`pages.dev` hostname, `functions/api/fixtures.ts` proxies the fixture feed,
and `functions/api/contact.ts` emails the club. There is no D1 and no KV.

The contact function is `functions/api/contact.ts`. Pages uploads that directory with the site, which is the server-side function for this project. It only accepts a request whose address is one of our deployments (`*.eastleakefc.pages.dev`, `eastleakefc.co.uk`, or local dev) and whose `Origin` is that same host. It only sends to `info@eastleakefc.co.uk`.

It logs in to the club’s Purelymail mailbox (`smtp.purelymail.com`, port 465). Cloudflare Email Sending is a paid Workers plan. The login is set under the Pages project's *Settings → Variables and secrets*, separately for **Production** and **Preview** (the dropdown at the top of that page): `SMTP_USER` as text, `SMTP_PASSWORD` as a secret. A deployment only sees variables that existed when it was built, so redeploy after changing them. Until both are there the form says it didn’t send.

#### Spam protection

The form has a hidden honeypot field, and optionally Cloudflare Turnstile. Turnstile is off until both halves are set:

1. Create a Turnstile widget in the Cloudflare dashboard for `eastleakefc.co.uk` (and the `pages.dev` preview hostname if you want it there). Use the "Managed" mode.
2. Put its **site key** (public) in `turnstileSiteKey` in `src/content/links.json`. The form then shows the check, and the privacy page gains its "Spam check" section.
3. Put its **secret key** in *Variables and secrets* as `TURNSTILE_SECRET_KEY` (a secret), for Production and Preview, in the same place as the SMTP login.

With only one of the two set, the function logs `turnstile half-configured` and the form works without the check, rather than refusing every message. The CSP already allows `challenges.cloudflare.com` in `script-src` and `frame-src` for this.

A rate-limiting rule on `/api/contact` is set on the `eastleakefc.co.uk` zone, under *Domains → eastleakefc.co.uk → Security → Security rules*. It uses the free plan's one rate-limiting rule. It covers the custom domain, not previews.
