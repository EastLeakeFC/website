/**
 * Typed view of the club content. The words, slugs and URLs live in the JSON
 * files next to this one. Do not copy them back into components.
 */

import copyJson from './copy.json';
import linksJson from './links.json';
import sectionsJson from './sections.json';
import trainingJson from './training.json';
import welfareJson from './welfare.json';
import pathwaysJson from './pathways.json';
import stagesJson from './stages.json';

export const COPY = copyJson;
export const LINKS = linksJson;

export interface Crest {
  src: string;
  alt: string;
  heroClass: string;
  brandClass: string;
}

export interface Section {
  id: string;
  /** Lowercase fragment of a Full-Time team name. Empty means the default section. */
  match: string;
  name: string;
  tieName: string;
  kicker: string;
  line: string;
  about: string;
  lead: boolean;
  leadTeam: string | null;
  poster: boolean;
  crest: Crest | null;
  facebook: { href: string; label: string };
  email: string | null;
  league: string | null;
  ground: string | null;
  /** Age groups to show even when the feed has no team for them. */
  ages: readonly string[];
  /** Ages in `ages` that train and do not publish fixtures. */
  trainingAges: readonly string[];
}

export const SECTIONS = sectionsJson satisfies readonly Section[];
export type SectionId = (typeof SECTIONS)[number]['id'];
export const SECTION_IDS: readonly SectionId[] = SECTIONS.map((section) => section.id);

export function isSectionId(value: string | null | undefined): value is SectionId {
  return typeof value === 'string' && SECTION_IDS.some((id) => id === value);
}

export function sectionById(id: SectionId): Section {
  const section = SECTIONS.find((item) => item.id === id);
  if (!section) throw new Error(`Unknown section: ${id}`);
  return section;
}

export const FEES_URL: string | null = linksJson.feesUrl;
export const GROUND = linksJson.ground;
export const NAV = linksJson.nav;
export const PUBLIC_ORIGIN = linksJson.publicOrigin;

export interface ClubDocument {
  title: string;
  href: string;
  note: string;
  image: boolean;
}

export const DOCUMENTS = linksJson.documents satisfies readonly ClubDocument[];

export interface CommitteeMember {
  name: string;
  role: string;
  email: string | null;
}

export function memberEmails(member: CommitteeMember): readonly string[] {
  return member.email ? [member.email] : [];
}

export const COMMITTEE = linksJson.committee satisfies readonly CommitteeMember[];

export interface TrainingGroup {
  id: string;
  /** Which section page lists this group. Null means it is club-wide. */
  sectionId: string | null;
  name: string;
  line: string;
}

export const TRAINING: readonly TrainingGroup[] = trainingJson satisfies readonly TrainingGroup[];

export function trainingFor(sectionId: string): readonly TrainingGroup[] {
  return TRAINING.filter((group) => group.sectionId === sectionId);
}

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');
}

export function teamPath(id: string): string {
  return linksJson.routes.team.replace(':sectionId', id);
}

export function sidePath(sectionId: string, slug: string): string {
  return linksJson.routes.side.replace(':sectionId', sectionId).replace(':sideSlug', slug);
}

export interface WelfareLink {
  title: string;
  href: string;
  note: string;
}

/** The welfare page. The Welfare Officer is read from `committee` by `officerRole`. */
export const WELFARE = {
  ...welfareJson,
  // `satisfies` checks each entry once there are some; the cast only widens the empty array's type.
  documents: (welfareJson.documents satisfies readonly WelfareLink[]) as readonly WelfareLink[],
  guidance: welfareJson.guidance satisfies readonly WelfareLink[],
};

/**
 * A stage from the club's core values. stages.json is the one place its name,
 * ages and focus line are written, so a rename there reaches every page.
 */
export interface Stage {
  id: string;
  name: string;
  ages: string;
  minAge: number | null;
  maxAge: number | null;
  focus: string;
}

export const STAGE_LIST: readonly Stage[] = stagesJson.stages;

export function stageById(id: string): Stage {
  const stage = STAGE_LIST.find((item) => item.id === id);
  if (!stage) throw new Error(`Unknown stage "${id}"`);
  return stage;
}

export interface PathwayStep {
  /** An id from stages.json. */
  stage: string;
  line: string;
  sectionIds: readonly SectionId[];
}

export interface PathwayTrack {
  id: string;
  name: string;
  steps: readonly PathwayStep[];
}

/**
 * Junior to senior routes. JSON imports widen ids to plain strings, so this
 * cast does not check them: pathways.test.ts does, against sections.json and
 * stages.json.
 */
export const PATHWAYS = {
  ...pathwaysJson,
  tracks: pathwaysJson.tracks as readonly PathwayTrack[],
};
