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
  /** The section the side plays in. The Ladies are Robins seniors. */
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

function isAdultStage(stage: Stage): boolean {
  return stage.minAge === null && stage.maxAge === null;
}

export function stageForAge(age: number | null): Stage {
  const stage =
    age === null
      ? STAGE_LIST.find(isAdultStage)
      : STAGE_LIST.find((item) => item.minAge !== null && item.maxAge !== null && age >= item.minAge && age <= item.maxAge);
  if (!stage) throw new Error(`No stage for age ${age}`);
  return stage;
}

function formatFor(side: Pick<SideSummary, 'team' | 'sectionId'>, stage: Stage): Format {
  const name = side.team.toLowerCase();
  if (side.sectionId === 'ladies' || /\b(ladies|women)\b/.test(name)) return 'women';
  if (/\bgirls?\b/.test(name)) return 'girls';
  if (/\bboys?\b/.test(name)) return 'boys';
  return isAdultStage(stage) ? 'men' : 'mixed';
}

export function tagTeam(side: SideSummary): Team {
  const age = ageGroup(side.team);
  const stage = stageForAge(age);
  return {
    name: side.team,
    section: side.sectionId === 'ladies' ? 'robins' : (side.sectionId as SectionId),
    stage: stage.id as StageId,
    format: formatFor(side, stage),
    ageGroup: age === null ? undefined : `U${age}`,
    side,
  };
}

/** Which formats a person can play in at a stage. With no `who`, every format. */
export function formatsFor(who: Who | null, adult: boolean): Format[] {
  if (adult) return who === 'girl' ? ['women'] : who === 'boy' ? ['men'] : ['women', 'men'];
  return who === 'girl' ? ['girls', 'mixed'] : who === 'boy' ? ['boys', 'mixed'] : ['girls', 'boys', 'mixed'];
}

export interface PathwayGroup {
  format: Format;
  label: string;
  teams: Team[];
  /** Shown under the group, e.g. when there's no girls-only team. */
  hint?: string;
}

export interface PathwayStage {
  stage: Stage;
  /** The stage the chosen age is in now. Its groups list that age's teams only. */
  current: boolean;
  /**
   * Whether the groups carry their teams. With an age chosen, only the stage
   * they're in lists teams; the stages above say which formats are open to
   * them, so the page isn't a wall of older teams.
   */
  listsTeams: boolean;
  groups: PathwayGroup[];
}

export interface Pathway {
  /** From the chosen age's stage (or the first stage) up to the seniors. */
  stages: PathwayStage[];
}

function trainingOnly(age: number): boolean {
  return SECTIONS.some((section) => section.trainingAges.some((label) => ageGroup(label) === age));
}

/**
 * The pathway for one person: their stage now (that age's teams), then every
 * stage above it with the formats they could play in. A girl sees girls' and mixed teams then the Ladies; a boy sees
 * mixed (and any boys') teams then the men's sides; with no `who`, everyone's.
 * With no age, the whole pathway from the first stage. `showTeams` (on by
 * default once an age is chosen) decides whether team names are listed at
 * all; off, every stage just names the formats open to that person.
 */
export function buildPathway(
  teams: readonly Team[],
  age: string,
  who: Who | null,
  showTeams: boolean = Boolean(age),
): Pathway {
  const n = age ? ageGroup(age) : null;
  const start = age ? STAGE_LIST.indexOf(stageForAge(n)) : 0;

  const stages = STAGE_LIST.slice(start).map((stage, index): PathwayStage => {
    const current = Boolean(age) && index === 0;
    const listsTeams = showTeams && (!age || current);
    const adult = isAdultStage(stage);
    const inStage = teams.filter(
      (team) => team.stage === stage.id && (!current || adult || team.ageGroup === `U${n}`),
    );
    const groups: PathwayGroup[] = [];
    for (const format of formatsFor(who, adult)) {
      const group: PathwayGroup = {
        format,
        label: FIND_A_TEAM.formats[format],
        teams: inStage.filter((team) => team.format === format),
      };
      if (!listsTeams) {
        // A stage further up: name the formats that have teams, without listing them.
        if (group.teams.length > 0) groups.push({ ...group, teams: [] });
        continue;
      }
      if (group.teams.length === 0) {
        if (format === 'boys') continue;
        if (format === 'girls') {
          // A girl is told when there's no girls-only team, rather than the group vanishing.
          if (who !== 'girl') continue;
          group.hint = current && n !== null ? fill(FIND_A_TEAM.noGirls, { age }) : FIND_A_TEAM.noGirlsStage;
        } else if (current && n !== null) {
          group.hint = fill(trainingOnly(n) ? FIND_A_TEAM.trainingOnly : FIND_A_TEAM.noTeams, { age });
        } else {
          continue;
        }
      }
      groups.push(group);
    }
    return { stage, current, listsTeams, groups };
  });

  return { stages };
}

/** The section pages a pathway stage links to. A woman's senior stage is the Ladies' page. */
export function stageSections(stage: Stage, who: Who | null): SectionId[] {
  if (!isAdultStage(stage)) return [...stage.sectionIds];
  if (who === 'girl') return ['ladies'];
  if (who === 'boy') return [...stage.sectionIds];
  return [...stage.sectionIds, 'ladies'];
}
