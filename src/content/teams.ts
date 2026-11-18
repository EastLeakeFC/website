import { ageGroup, type SideSummary } from './fixtures';
import { FIND_A_TEAM, fill, SECTIONS, STAGE_LIST, type SectionId, type Stage } from './site';

/**
 * Every side is tagged from the name the feed uses, the same way the section
 * doors are, so the team list stays dynamic: nothing here names a team.
 */
export type StageId = 'juniors' | 'inters' | 'seniors';
export type Format = 'girls' | 'boys' | 'mixed' | 'women' | 'men';
export type Who = 'girl' | 'boy';

export interface Team {
  name: string;
  /** The section that runs the stage. The Ladies are Robins seniors. */
  section: SectionId;
  stage: StageId;
  format: Format;
  /** "U10". Absent for adult sides. */
  ageGroup?: string;
  side: SideSummary;
}

/** The ages the finder offers, from the stage config: U6 to U18, then Adult. */
export function finderAges(): string[] {
  const ages: string[] = [];
  for (const stage of STAGE_LIST) {
    if (stage.minAge === null || stage.maxAge === null) continue;
    for (let age = stage.minAge; age <= stage.maxAge; age += 1) ages.push(`U${age}`);
  }
  return [...ages, FIND_A_TEAM.adult];
}

/** "U10" → 10, the adult label → null. */
export function ageNumber(age: string): number | null {
  return ageGroup(age);
}

export function stageForAge(age: number | null): Stage {
  const stage =
    age === null
      ? STAGE_LIST.find((item) => item.minAge === null && item.maxAge === null)
      : STAGE_LIST.find((item) => item.minAge !== null && item.maxAge !== null && age >= item.minAge && age <= item.maxAge);
  if (!stage) throw new Error(`No stage for age ${age}`);
  return stage;
}

function formatFor(side: Pick<SideSummary, 'team' | 'sectionId'>, stage: Stage): Format {
  const name = side.team.toLowerCase();
  if (side.sectionId === 'ladies' || /\b(ladies|women)\b/.test(name)) return 'women';
  if (/\bgirls?\b/.test(name)) return 'girls';
  if (/\bboys?\b/.test(name)) return 'boys';
  return stage.minAge === null ? 'men' : 'mixed';
}

export function tagTeam(side: SideSummary): Team {
  const age = ageGroup(side.team);
  const stage = stageForAge(age);
  return {
    name: side.team,
    section: stage.sectionId,
    stage: stage.id as StageId,
    format: formatFor(side, stage),
    ageGroup: age === null ? undefined : `U${age}`,
    side,
  };
}

export interface FinderGroup {
  format: Format;
  label: string;
  teams: Team[];
  /** Shown under the group, e.g. when a girls-only team doesn't exist at that age. */
  hint?: string;
}

export interface FinderResult {
  stage: Stage;
  groups: FinderGroup[];
  next: string;
  /** Where "all teams" goes: the section page for that stage (the Ladies' page for a woman). */
  allTeamsSection: SectionId;
}

function trainingOnly(age: number): boolean {
  return SECTIONS.some((section) => section.trainingAges.some((label) => ageGroup(label) === age));
}

/**
 * The finder's answer for one person: their stage and section, the teams that
 * fit grouped by format, and the next step up. With no `who`, every format at
 * that age is shown.
 */
export function findTeams(teams: readonly Team[], age: string, who: Who | null): FinderResult {
  const n = ageNumber(age);
  const stage = stageForAge(n);
  const atAge = teams.filter((team) => team.stage === stage.id && (n === null || team.ageGroup === `U${n}`));
  const of = (format: Format) => atAge.filter((team) => team.format === format);
  const group = (format: Format): FinderGroup => ({ format, label: FIND_A_TEAM.formats[format], teams: of(format) });
  const groups: FinderGroup[] = [];

  if (n === null) {
    if (who !== 'boy') groups.push(group('women'));
    if (who !== 'girl') groups.push(group('men'));
  } else {
    if (who !== 'boy') {
      const girls = group('girls');
      // Girls always see mixed teams too; an empty girls' group says so rather than vanishing.
      if (who === 'girl' || girls.teams.length > 0) {
        if (girls.teams.length === 0) girls.hint = fill(FIND_A_TEAM.noGirls, { age });
        groups.push(girls);
      }
    }
    if (who !== 'girl') {
      const boys = group('boys');
      if (boys.teams.length > 0) groups.push(boys);
    }
    const mixed = group('mixed');
    if (mixed.teams.length === 0) {
      mixed.hint = fill(trainingOnly(n) ? FIND_A_TEAM.trainingOnly : FIND_A_TEAM.noTeams, { age });
    }
    groups.push(mixed);
  }

  let next: string;
  if (stage.id === 'juniors') next = FIND_A_TEAM.next.juniors;
  else if (stage.id === 'inters') {
    next = who === 'girl' ? FIND_A_TEAM.next.intersGirl : who === 'boy' ? FIND_A_TEAM.next.intersBoy : FIND_A_TEAM.next.inters;
  } else next = FIND_A_TEAM.next.seniors;

  const allTeamsSection: SectionId = stage.minAge === null && who === 'girl' ? 'ladies' : stage.sectionId;
  return { stage, groups, next, allTeamsSection };
}
