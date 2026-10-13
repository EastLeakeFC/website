# East Leake FC — public site MVP

This site is the club’s public front door. It is not the membership system.

Team Fee Pay is where fees, registration, safeguarding, squads, availability and
parent chat are going. This repository does not grow a second copy of that.
[clubsPlatform](https://github.com/touchlineHQ/clubsPlatform) is not the shell
for this site; do not port its accounts, payments or sidebar across.

`main` is still the coming-soon page. This MVP lives on a branch so Cloudflare
Pages can build a preview without replacing https://eastleakefc.co.uk.

The preview hostname has **four** labels (`something.eastleakefc.pages.dev`).
The bare `eastleakefc.pages.dev` hostname redirects to the live domain, which
is still the holding page. Use the preview URL on the pull request.

## Boundaries

These are decisions already made. A pull request that crosses one of them needs
an explicit reason, not a quiet addition.

- No accounts, and no “sign in”.
- No payment form, no card details, no GoCardless, no shop checkout.
- No player registration form, and no children’s names, squad lists, medical
  notes or parent contact details.
- No database. Content is files in this repo.
- No club-wide contact form until there is a real inbox to send it to.
- Placeholder fixtures must not be treated as the club’s card. The orange
  notice stays up while `FIXTURES_ARE_PLACEHOLDER` in `src/content/fixtures.ts`
  is true, and the tests reject an opponent name that does not contain “Sample”.
- Ladies stay a full section with no badge, until artwork exists. Do not borrow
  another section’s crest to fill the gap.
- External pitch hire, if the club does it, is a later tool. It is not a page
  on this MVP.

## Required decisions

Nothing below is guessed in the UI. The page says less, rather than inventing
an age group or a training night.

| # | Decision | Where it lands | Blocked on |
| --- | --- | --- | --- |
| 1 | The club’s Team Fee Pay link | `FEES_URL` in `src/content/site.ts` | Whoever sets the club up on Team Fee Pay |
| 2 | A club-wide email, or “section emails only” | Visit page, and only then a contact path | Committee |
| 3 | Which ground each section actually uses | `src/content/site.ts` and the Find us page | Section leads. Costock Road is published for the Robins only |
| 4 | League name and Full-Time table URL per section | Team pages, then a link from Fixtures | Section leads. Robins are listed as Nottinghamshire Senior League; the division is **not** printed |
| 5 | Age groups and training nights worth publishing | Team pages, one line each, once someone writes them | Section leads |
| 6 | A Ladies crest, or keep the wordmark | `crest: null` on the Ladies section | Someone commissioning artwork |
| 7 | Who replaces the sample fixtures, and how often | `src/content/fixtures.ts`, then set `FIXTURES_ARE_PLACEHOLDER` to false | A named person. Not “the committee” as a group |
| 8 | Whether the Robins’ published Gmail is the right address to show | Robins team page only | Robins. It is not used as the club inbox |

Until decision 1 is filled in, **Pay fees** opens `/join`, which says the link
is not connected and points at the three Facebook pages.

## Todos

- [ ] Answer decisions 1–8. Do not merge to `main` with the sample card still in place if supporters might read it as real — the notice is there, and it should not be doing that job on the public domain.
- [ ] Replace `FIXTURES` with this season’s matches and set `FIXTURES_ARE_PLACEHOLDER` to `false`.
- [ ] Set `FEES_URL` to the club’s Team Fee Pay link, not the Team Fee Pay marketing homepage.
- [ ] Add each section’s Full-Time URL next to the fixtures, once decision 4 is known.
- [ ] Drop a Ladies crest in `public/images/` and point the Ladies section at it, or record that the wordmark stays.
- [ ] Read the privacy page once before this is the live site. It matches a site that stores nothing; it will be wrong if a form is added later.
- [ ] Confirm Cloudflare’s preview build of this pull request, on a phone width as well as a laptop.
- [ ] Leave clubsPlatform in place until Team Fee Pay is actually collecting, then stop sending anyone there to pay.

## What is already safe to edit

- Copy and addresses in `src/content/site.ts`.
- Matches in `src/content/fixtures.ts`.
- Crest files in `public/images/`. Keep the Bantams and Robins width match described in the README. The favicon stays the plain orange hexagon until a club-wide mark exists.

Facebook URLs are asserted exactly in `src/App.test.tsx`. Change the test in the same commit as the address.
