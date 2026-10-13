/**
 * Public facts for the East Leake FC site.
 *
 * Only things the club has already published belong here. Age groups, training
 * nights, a club-wide inbox and the Team Fee Pay link are deliberately absent
 * until the decisions in docs/mvp.md are made. Do not invent them.
 */

export const SECTION_IDS = ['bantams', 'ladies', 'robins'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export function isSectionId(value: string | null | undefined): value is SectionId {
  return SECTION_IDS.includes(value as SectionId);
}

export interface Crest {
  src: string;
  alt: string;
  /** Hero / team-page size. Width-matched with the other crest, not height-matched. */
  heroClass: string;
  /** Header size. Same width match, scaled down. */
  brandClass: string;
}

export interface Section {
  id: SectionId;
  name: string;
  /** Name used in a fixture line, e.g. "East Leake Robins". */
  tieName: string;
  kicker: string;
  /** One line on the section door. */
  line: string;
  /** Short public description. No squads, no children. */
  about: string;
  crest: Crest | null;
  facebook: { href: string; label: string };
  /** A contact this section has already published. Never a personal mobile. */
  email: string | null;
  league: string | null;
  ground: string | null;
}

/**
 * Crest heights are matched on width. A hexagon and a circle of the same
 * height do not weigh the same: the circle fills its box. 168 against 134,
 * and 28 against 22, both come out at roughly the same width.
 */
export const SECTIONS: readonly Section[] = [
  {
    id: 'bantams',
    name: 'Bantams',
    tieName: 'East Leake Bantams',
    kicker: 'Youth',
    line: 'Youth football at the club.',
    about:
      'East Leake’s youth section. Age groups are on the fixtures page, which is filled from the club’s Full-Time feed.',
    crest: {
      src: '/images/bantams.webp',
      alt: 'East Leake Bantams F.C. crest',
      heroClass: 'crest-bantams',
      brandClass: 'brand-crest-bantams',
    },
    facebook: {
      href: 'https://www.facebook.com/eastleakebantamsfc',
      label: 'Bantams on Facebook',
    },
    email: null,
    league: null,
    ground: 'Costock Road, East Leake',
  },
  {
    id: 'ladies',
    name: 'Ladies',
    tieName: 'East Leake Ladies',
    kicker: 'Women’s',
    line: 'Seniors Division 3.',
    about:
      'East Leake’s women’s section, in the Nottinghamshire Girls and Ladies League. There is no crest yet, so the name is used instead of a badge.',
    crest: null,
    facebook: {
      href: 'https://www.facebook.com/groups/639543017812958',
      label: 'Ladies on Facebook',
    },
    email: null,
    league: 'Nottinghamshire Girls and Ladies League, Seniors Division 3',
    ground: null,
  },
  {
    id: 'robins',
    name: 'Robins',
    tieName: 'East Leake Robins',
    kicker: 'Men’s',
    line: 'Nottinghamshire Senior League, Division One.',
    about:
      'The men’s first team. Reserves, vets and the older youth sides that the feed names as Robins are listed with them.',
    crest: {
      src: '/images/robins.png',
      alt: 'East Leake Robins Football Club crest',
      heroClass: 'crest-robins',
      brandClass: 'brand-crest-robins',
    },
    facebook: {
      href: 'https://www.facebook.com/p/East-Leake-Robins-Football-Club-61560046614439',
      label: 'Robins on Facebook',
    },
    email: 'eastleakerobinsfc@gmail.com',
    league: 'Nottinghamshire Senior League, Division One',
    ground: 'Costock Road, East Leake',
  },
];

export function sectionById(id: SectionId): Section {
  const section = SECTIONS.find((item) => item.id === id);
  if (!section) throw new Error(`Unknown section: ${id}`);
  return section;
}

/**
 * Decision 1 in docs/mvp.md. Leave this null until the club’s own Team Fee Pay
 * link exists. "Pay fees" then leaves the site; until then it opens /join.
 */
export const FEES_URL: string | null = null;

export const GROUND = {
  name: 'Costock Road',
  lines: ['Costock Road', 'East Leake, Nottinghamshire', 'LE12 6LY'],
  mapsHref: 'https://maps.google.com/?q=Costock+Road+Playing+Fields,+East+Leake,+LE12+6LY',
} as const;

export const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/teams', label: 'Teams', end: false },
  { to: '/fixtures', label: 'Fixtures', end: false },
  { to: '/visit', label: 'Find us', end: false },
  { to: '/club', label: 'Club', end: false },
] as const;

/** Files the club already hosts. Do not link a path that is not there. */
export const PUBLIC_ORIGIN = 'https://public.eastleakefc.co.uk';

export interface ClubDocument {
  title: string;
  href: string;
  note: string;
  image: boolean;
}

export const DOCUMENTS: readonly ClubDocument[] = [
  {
    title: 'Bantams matchday',
    href: `${PUBLIC_ORIGIN}/matchdays.jpeg`,
    note: 'Pitches, parking and the pavilion at Costock Road. The Bantams’ own sheet.',
    image: true,
  },
  {
    title: 'Privacy',
    href: '/privacy',
    note: 'What this website stores, which is nothing about you.',
    image: false,
  },
];

export interface CommitteeMember {
  name: string;
  role: string;
  /** Must be an @eastleakefc.co.uk address. Not a personal mobile, not a Gmail. */
  email: string;
}

/**
 * Publish the committee here. Names are not guessed: leave this empty rather
 * than invent a chair. Every email has to be on the club domain.
 */
export const COMMITTEE: readonly CommitteeMember[] = [];
