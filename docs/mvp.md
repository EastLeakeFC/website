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
- The club WhatsApp channel is a link out, in the footer and on the club page.
- No player registration form, and no children’s names, squad lists, medical
  notes or parent contact details.
- No database. The fixture card is read from the existing Full-Time feed
  (`fixtures.touchlinehq.co.uk/feeds/clubs/east-leake.json`) through
  `/api/fixtures`. It is not typed in by hand, and it is not stored here.
  The page stays on the crest loader until that feed has arrived, and for at
  least a second, so the fixtures do not pop in on their own. The footer
  stays off until the page is ready.
- U7 to U11 are listed as sides. Their fixtures, opponents, venues and scores
  are not, and the page does not say that a fixture was withheld.
- An age can be marked training-only in `trainingAges` on its section. U6 is.
  A training age is listed and does not get a fixture. Do not invent a night,
  a coach or a squad.
- Training groups that never appear in the feed can still be listed from
  `src/content/training.json`. That list is empty. Do not invent a group.
- There is no fixtures page. Teams are found through Find a team, not a
  teams index. The home page shows the club name, then a handwritten "We
  are", then "Bantams & Robins.", with only those two crests: the Ladies are
  part of the Robins. The crests sit on the right. On a small screen they
  sit between those lines. The Robins and Ladies next match shows only when
  it is in the next 7 days, as type rather than a button. Nothing in that
  list is a link. Latest scores on the home
  page and a section page are the last 7 days, home side on the left. A
  section lists published fixtures in that same next 7 days. A side page
  still shows that side's own next match and latest score, and links a match
  out to Full-Time only when the feed includes `fixture_url`. A Bantams side
  can share its next fixture. Home games include the matchday sheet. Find us
  can share that sheet on its own. Nowhere else
  does a fixture or a result link anywhere. A side
  has its own page at `/teams/bantams/{team_slug}`, using `team_slug` from
  the feed. That page links to the side's Full-Time page and league table.
  When the feed includes `league_slug` and `team_slug`, it also links to that
  side's Touchline calendar: the `.ics` file and Add to Google Calendar.
  A section with no age list and only one side, such as Ladies, shows that
  side on the section page, and the side address redirects there. U11 and below are
  listed on the section page and do not get a fixture, a table, a Full-Time
  link, a calendar, or a page of their own. An age with sides in the feed is a
  subheading. An age with none is a card, so the list still shows when
  the feed is missing. A secondary nav under the site
  menu switches between the three sections, and only on those pages. They are
  not items in the site nav. The header crest switches Bantams and Robins.
  A section page with several sides (Bantams, Robins) names no league: the
  sides play in different leagues and those change. A side's own page still
  shows its league from the feed. The site nav is Club, Find us, Contact,
  Shop and Pay fees; the club name in the header is the way home.
  A section theme is set only when that page is opened, not when you click
  through to it. Every address carries `?theme=`, so a shared link opens in
  the sharer's theme; that parameter beats the section page. `/teams` redirects home. The season stays on Full-Time.
- Each public page is its own HTML file, with its own title, description and
  canonical URL. The share image is `public/images/og.png`. Unknown addresses
  return 404. `robots.txt` allows crawling and points at the sitemap. It does
  not disallow `pages.dev`; those hostnames stay `noindex`.
- Club pages live under `/club`: an overview (one card per page), then
  `/club/find-a-team`, `/club/committee`, `/club/documents`,
  `/club/welfare`, `/club/fees`, `/club/100-club` and `/club/privacy`. Each has the club
  sub-nav (the same bar as the `/teams` section switch, `src/components/SubNav.tsx`),
  and Club stays lit in the main nav. The main nav is Home, Find us, Club and
  Contact. Find a team is signposted from the homepage band, not the nav.
  There are no redirects from the old root addresses; nothing was live.
- `/club/find-a-team` is the one page that places a player. Choose who's playing
  (girl or boy) and their age group this season (U6 to U18, or Adult), and
  the pathway below follows. It starts at the stage they're in now, marked
  "You are here" with that age's teams, then shows every stage above it with
  the formats they could play in (mixed teams, the women's team), not every
  older team. A boy's route is mixed (and any boys') teams, then the men's
  sides. A girl's is girls' and mixed teams, then the Ladies. With "Any age",
  it shows the whole pathway. A **Show teams** switch decides whether team
  names are listed at all: off until an age is chosen (so the page isn't a
  wall of names), on as soon as one is, and either way it can be flipped.
  It's kept in the address as `?teams=on|off`. `?who=girl|boy`
  and `?age=U10` preselect it, and `?stage=juniors|inters|seniors` on its own
  highlights that stage. Any training-only groups (`training.json`) are
  listed below the pathway.
- The stages: **Juniors** U6 to U13 (small-sided, Bantams), **Inters** U14
  to U18 (every 11-a-side team at U18 and below: the Bantams U14 and U15 and
  the Robins U16 and U18), **Seniors** (the Robins men's sides and the
  Ladies). U14 is the club's first 11-a-side age. If that changes, move
  `minAge` in `stages.json`.
- Teams are never listed by hand. `src/content/teams.ts` tags each side the
  feed sends with its stage (from its age), section and format (from its
  name: "Girls", "Boys", the Ladies as women, and adult sides as men;
  everything else is mixed). A girl always sees the mixed teams too, and a
  stage or age with no girls-only team says so. The Ladies only appear as
  the Robins' senior women's team.
- `src/content/stages.json` is the one place a stage's name, ages, focus
  line, sections and formats are written. Every page that names a stage
  reads it, so renaming "Inters" is one line there. The page's words are in
  `src/content/findATeam.json`.
- No club-wide contact form that stores messages. `/contact` emails
  `info@eastleakefc.co.uk` and does not keep a copy. The sender’s own
  address is the reply-to. Children’s names and medical details stay out
  of it.
- Ladies have their own crest. Do not borrow another section’s badge to fill a gap.
- Two themes only, Bantams and Robins. The Ladies are part of the Robins, so
  the Ladies page uses the Robins theme, and an old `ladies` theme (saved, or
  `?theme=ladies` in a link) opens as Robins.
- The coaches' training app (`https://training.eastleakefc.co.uk`) is on
  trial. It is a link out, as "Coaches" in the footer and a "For coaches"
  card on the `/club` overview, not in the site nav or on team pages. This
  site gets no coach sign-in and no coaching content. `trainingAppUrl` in
  `src/content/links.json` set to `null` hides both links.
- External pitch hire, if the club does it, is a later tool. It is not a page
  on this MVP.
- Under the hero come two section cards, Bantams (Youth & Inters) and Robins
  (Inters & Seniors). Both stay neutral: "U6 to U15." and "U16 to U18 and
  seniors.", with no Ladies or league named. Their words are in
  `home.sectionCards` in `copy.json`. Below them, a "Looking for a team?" band
  has a Find a team button and three stage cards (Juniors · Bantams,
  Inters · Bantams & Robins, Seniors · Robins). Each card opens
  `/club/find-a-team?stage=…`. It lists no teams. The Ladies page
  stays, reached through the Robins, Seniors and Find a team. The stage
  names, ages and "who plays" lines come from `src/content/stages.json`,
  the same file Find a team reads. Find a team is in the main nav.
- `/club/100-club` promotes the club's 100 Club prize draw, and a "Support
  the club" band below "Looking for a team?" on the home page links to it.
  The page stays general: what the 100 Club is, where the money goes, and a
  "Join the 100 Club" link out to the Team Fee Pay campaign (`joinUrl` in
  `src/content/hundredClub.json`). Prizes, draw dates, entry options (monthly
  or one-off, one or two numbers), eligibility, terms and the gambling licence
  are all Team Fee Pay's, so none of them are written here, and a test fails
  if a £ amount or a date appears. No entry form on this site. All the page's
  words are in `hundredClub.json`.
- `/club/welfare` is public information only: the Welfare Officer (read from
  `committee` by role), the Play Safe expectations, the FA guidance and, once
  uploaded, the club's own policies. Safeguarding records, DBS checks and
  reporting stay off this site. Its words are all in `src/content/welfare.json`.

Teams are filed onto the three doors by the name in the feed: “Bantams” to the
youth door, “Ladies” to the women’s door, and every other Robins side (first
team, reserves, vets, U16, U18) to the Robins door. On that page U16 and U18
keep their own headings. The first team, reserves and vets sit under Seniors.
Ladies is marked Seniors too, but with one side the page stays the side itself.

## Required decisions

Nothing below is guessed in the UI.

| # | Decision | Where it lands | Blocked on |
| --- | --- | --- | --- |
| 1 | Replace the current payments link with Team Fee Pay | `feesUrl` in `src/content/links.json` | Whoever sets the club up on Team Fee Pay. Until then Pay fees opens `https://clubs.touchlinehq.co.uk/east-leake-fc/payments` |
| 2 | A club-wide email, or “section emails only” | `/contact`, and a link from Find us, the club page, fees and each section | Done: `functions/api/contact.ts` is uploaded with the site. It only accepts our own deployments and only emails `info@eastleakefc.co.uk` through the Purelymail mailbox. The settings-page variables are not passed in; `SMTP_USER` and `SMTP_PASSWORD` have to be on the Pages deployment. |
| 3 | Which ground each section actually uses | `ground` on each section in `src/content/sections.json` | Done for now: Bantams, Ladies and Robins all use East Leake Playing Fields, Costock Road |
| 4 | Full-Time table URL per section | Team pages | Section leads. League names now come from the feed |
| 5 | Training nights worth publishing | Team pages, one line each, once someone writes them | Section leads. U6 is marked training-only, with no night |
| 6 | A Ladies crest, or keep the wordmark | `public/images/ladies.png` | Done. Black line restored on the bird and the ribbon. The words are white with a thin black edge so they read on a light ground |
| 7 | Whether U16/U18 Robins, reserves and vets should stay on the Robins door | `sectionForTeam` in `src/content/fixtures.ts` | Section leads, if the name-based split is wrong |
| 8 | Whether the Robins’ published Gmail is the right address to show | Robins team page only | Robins. It is not used as the club inbox |
| 9 | Committee @eastleakefc.co.uk addresses | `committee` in `src/content/links.json` | Role mailboxes are on the page. Managers’ reps, playing fields and football development have none. `admin@` and the Purelymail address are not published |
| 10 | Welfare and any other public file, once it is actually on `public.eastleakefc.co.uk` | Club-wide files: `documents` in `src/content/links.json`. Safeguarding policy and codes: `documents` in `src/content/welfare.json`, which shows a "Club policies" block on `/club/welfare` once it has an entry | Whoever uploads the file. Do not link a path that 404s. The Play Safe list on `/club/welfare` is from the draft core values and stays hidden until the Welfare Officer and chair sign it off. Then set `signedOff` to `true` in `welfare.json` |

**Pay fees** opens the current payments page on clubs.touchlinehq.co.uk. It is
not a form on this site. Replace `feesUrl` with the Team Fee Pay link when
that is actually collecting, then stop sending anyone to clubsPlatform to pay.

## Go-live checklist

`main` goes live when PR #1 merges. These are the steps code can't do. Each
one is a dashboard setting or a club decision.

- [ ] **Cloudflare build is green** on the latest `mvp-public-site` commit, and the preview loads. A failed build on `a0b3e65` was never re-run. Read its log in the Pages dashboard if it fails again.
- [ ] **Contact form sends.** `SMTP_USER` and `SMTP_PASSWORD` are set for Production on the Pages project, and a test message from the preview reaches `info@`.
- [ ] **Spam protection**, recommended: a WAF rate-limiting rule on `/api/contact`, and optionally Turnstile (see the README, "Spam protection").
- [ ] **Safeguarding.** The Welfare Officer and chair sign off the Play Safe wording (`signedOff: true` in `welfare.json`), and the safeguarding policy is uploaded to `public.eastleakefc.co.uk` and listed in `welfare.json` `documents`.
- [ ] **Privacy notice read by the committee.** It now names the club as data controller, says why messages are kept and for how long ("while it’s needed to deal with your enquiry"), what the browser stores, people's rights and the ICO. If the club keeps contact emails for a set period, write that period into `copy.json`.
- [ ] **Committee page.** Everyone named on `/club/committee` has agreed to their name and role being public.
- [ ] **Links clicked through** on the preview: Pay fees, Shop, 100 Club, Coaches, WhatsApp, Facebook, the matchday sheet, Full-Time and the FA links.

## Todos

- [ ] Answer the open decisions above before this replaces the holding page on `main`.
- [ ] Replace `feesUrl` with the club’s Team Fee Pay link when that is collecting. Until then it stays on the current payments page.
- [x] Add the current subs to `src/content/subs.json`. Each line has a `group` heading (e.g. "Youth football"), `label`, `amount`, `period` and an optional `note`, and `season` names the year. They show on `/club/fees` above the payments button, and every Pay fees link opens `/club/fees` first. Update them each season. If the list is ever emptied, Pay fees goes straight to payments again.
- [ ] Add a mailbox for any committee role that still has none, if the club wants one published. Do not add phone numbers, `admin@`, or the Purelymail address.
- [ ] Upload welfare (and anything else) to `public.eastleakefc.co.uk`, then add it to `documents`. The Bantams matchday sheet is already linked.
- [ ] Add each section’s Full-Time URL once decision 4 is known.
- [x] Drop a Ladies crest in `public/images/` and point the Ladies section at it, or record that the wordmark stays.
- [ ] Read the privacy page once before this is the live site. It now says the contact form emails `info@` and keeps nothing.
- [ ] Confirm Cloudflare’s preview build of this pull request, on a phone width as well as a laptop. The menu is portalled onto the page so it sits above the content.
- [ ] When the training app trial ends, keep `trainingAppUrl` or set it to `null`.
- [ ] Leave clubsPlatform in place until Team Fee Pay is actually collecting, then stop sending anyone there to pay.

## Fixtures: what is shown, and swapping the source

Stakeholders were open to other ways of showing fixtures (issue #7). This is
where the display stands, so any change starts from it:

- **Home page**: a "Featured teams" block for the two senior sides, the
  Robins first team then the Ladies (`lead` and `poster` in
  `sections.json`). Each card shows that side's last result and next game,
  however far off, and links to its side page. A side with neither still
  gets its card. Every Bantams match would swamp the page, so the Bantams
  are not featured. Below it, the latest scores from the last 7 days are
  for every published side, so the Bantams U12 and over do show there.
- **Section page**: published fixtures in the next 7 days, results from the
  last 7 days, and a card per side grouped by age.
- **Side page**: that side's next match and latest score, its league table,
  its Full-Time page and its Touchline calendar.
- **The full season** stays on FA Full-Time. The site links out and does not
  copy it.

The card is loaded through one adapter, `src/content/fixturesSource.ts`, and
`fixturesSource` in `src/content/links.json` picks it (`touchline` today).
To move to a new fixtures app, either:

1. Serve the same JSON shape as the Touchline feed and point `feedUrl` at it.
   This needs no code change. `functions/api/fixtures.ts` passes the body
   through as it is. The feed must still carry `fulltime_url`, `table_url`,
   `fixture_url`, `team_slug` and `league_slug`, because side pages build
   their links from them. Point `calendarBase` at the new app's calendars
   too, or the calendar links stay on Touchline.
2. Or add a `FixturesSource` next to `touchlineFeed` that returns `Fixture[]`,
   register it in `SOURCES`, and set `fixturesSource` to its id. `load(signal)`
   gets an `AbortSignal` that the provider aborts when the page goes. A bad
   id loses the fixture card, not the site, and each source keeps its own
   cached card. If the new app is on another host, add a Pages function for
   it the same way, because the CSP is `connect-src 'self'`.

Either way, the youth rule still applies. U11 and below get no opponent,
venue, score or table. `fixturesFromFeed` enforces this today, so a new
adapter maps through it or does the same.

## What is already safe to edit

- Copy, section slugs and URLs in `src/content/copy.json`, `sections.json` and `links.json`.
- Crest files in `public/images/`. Keep the Bantams and Robins width match described in the README. The favicon stays the plain orange hexagon until a club-wide mark exists.

Facebook URLs are asserted exactly in `src/App.test.tsx`. Change the test in the same commit as the address.
