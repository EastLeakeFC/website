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
- No database. The fixture card is read from the existing Full-Time feed
  (`fixtures.touchlinehq.co.uk/feeds/clubs/east-leake.json`) through
  `/api/fixtures`. It is not typed in by hand, and it is not stored here.
- U7 to U11 are listed as sides. Their fixtures, opponents, venues and scores
  are not. This site does not fill those back in.
- Training groups that never appear in the feed are listed from
  `src/content/training.json`. They have no fixtures. Do not invent a night,
  a coach or a squad.
- The fixtures page shows seven days ahead and seven days back. It is not the
  season. A team page may still name that side’s next match if it falls later.
  Full-Time keeps the rest.
- No club-wide contact form until there is a real inbox to send it to.
- Ladies stay a full section with no badge, until artwork exists. Do not borrow
  another section’s crest to fill the gap.
- External pitch hire, if the club does it, is a later tool. It is not a page
  on this MVP.

Teams are filed onto the three doors by the name in the feed: “Bantams” to the
youth door, “Ladies” to the women’s door, and every other Robins side (first
team, reserves, vets, U16, U18) to the Robins door.

## Required decisions

Nothing below is guessed in the UI.

| # | Decision | Where it lands | Blocked on |
| --- | --- | --- | --- |
| 1 | The club’s Team Fee Pay link | `FEES_URL` in `src/content/site.ts` | Whoever sets the club up on Team Fee Pay |
| 2 | A club-wide email, or “section emails only” | Visit page, and only then a contact path | Committee |
| 3 | Which ground each section actually uses | `src/content/site.ts` and the Find us page | Ladies still unset. Robins and Bantams are Costock Road: the Bantams matchday sheet says so |
| 4 | Full-Time table URL per section | Team pages, then a link from Fixtures | Section leads. League names now come from the feed |
| 5 | Training nights worth publishing | Team pages, one line each, once someone writes them | Section leads |
| 6 | A Ladies crest, or keep the wordmark | `crest: null` on the Ladies section | Someone commissioning artwork |
| 7 | Whether U16/U18 Robins, reserves and vets should stay on the Robins door | `sectionForTeam` in `src/content/fixtures.ts` | Section leads, if the name-based split is wrong |
| 8 | Whether the Robins’ published Gmail is the right address to show | Robins team page only | Robins. It is not used as the club inbox |
| 9 | Committee names, roles, and their @eastleakefc.co.uk addresses | `committee` in `src/content/links.json` | Two examples are in the file. Replace the stand-in before this is treated as the real committee |
| 10 | Welfare and any other public file, once it is actually on `public.eastleakefc.co.uk` | `DOCUMENTS` in `src/content/site.ts` | Whoever uploads the file. Do not link a path that 404s |

Until decision 1 is filled in, **Pay fees** opens `/join`, which says the link
is not connected and points at the three Facebook pages.

## Todos

- [ ] Answer the decisions above before this replaces the holding page on `main`.
- [ ] Replace the example committee in `src/content/links.json` with the real officers. Each email must be `@eastleakefc.co.uk`.
- [ ] Upload welfare (and anything else) to `public.eastleakefc.co.uk`, then add it to `DOCUMENTS`. The Bantams matchday sheet is already linked.
- [ ] Set `FEES_URL` to the club’s Team Fee Pay link, not the Team Fee Pay marketing homepage.
- [ ] Add each section’s Full-Time URL once decision 4 is known.
- [ ] Drop a Ladies crest in `public/images/` and point the Ladies section at it, or record that the wordmark stays.
- [ ] Read the privacy page once before this is the live site. It matches a site that stores nothing; it will be wrong if a form is added later.
- [ ] Confirm Cloudflare’s preview build of this pull request, on a phone width as well as a laptop. The menu is portalled onto the page so it sits above the content.
- [ ] Leave clubsPlatform in place until Team Fee Pay is actually collecting, then stop sending anyone there to pay.

## What is already safe to edit

- Copy, section slugs and URLs in `src/content/copy.json`, `sections.json` and `links.json`.
- Crest files in `public/images/`. Keep the Bantams and Robins width match described in the README. The favicon stays the plain orange hexagon until a club-wide mark exists.

Facebook URLs are asserted exactly in `src/App.test.tsx`. Change the test in the same commit as the address.
