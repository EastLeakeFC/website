import stagesJson from './stages.json';
import { ageGroup, type SideSummary } from './fixtures';
import { SECTIONS, type SectionId } from './site';

/**
 * Stages from the club's core values: Juniors, Inters, Seniors. The names,
 * ages and focus lines live in stages.json, so a rename (a better word than
 * "Inters", or "Robins Ladies") is a change there and nowhere else.
 */
export interface Stage {
  id: string;
  name: string;
  ages: string;
  /** Null on both ends means the sides with no age in their name: the adults. */
  minAge: number | null;
  maxAge: number | null;
  focus: string;
}

export interface StageGroup {
  id: string;
  name: string;
  line: string;
  highlight: boolean;
  sides: SideSummary[];
  /** Section pages that cover this group, for when the feed lists no side. */
  sectionIds: SectionId[];
}

export const STAGES_COPY = stagesJson;
export const STAGES: readonly Stage[] = stagesJson.stages;
export const GIRLS = stagesJson.girls;

export function inStage(stage: Stage, age: number | null): boolean {
  if (stage.minAge === null && stage.maxAge === null) return age === null;
  if (age === null) return false;
  return (stage.minAge === null || age >= stage.minAge) && (stage.maxAge === null || age <= stage.maxAge);
}

/** "U10 Bantams Girls Red" and the Ladies. Read from the name the feed uses, like the section doors. */
export function isGirlsSide(side: Pick<SideSummary, 'team' | 'sectionId'>): boolean {
  const name = side.team.toLowerCase();
  return GIRLS.sectionIds.includes(side.sectionId) || GIRLS.nameMatches.some((match) => name.includes(match));
}

function sectionsForStage(stage: Stage): SectionId[] {
  return SECTIONS.filter((section) => section.ages.some((label) => inStage(stage, ageGroup(label)))).map(
    (section) => section.id,
  );
}

/**
 * Girls and Ladies first and highlighted, then each stage youngest first.
 * A girls' side is also listed in its own age stage.
 */
export function stageGroups(sides: readonly SideSummary[]): StageGroup[] {
  const girlsSides = sides.filter(isGirlsSide);
  const girls: StageGroup = {
    id: GIRLS.id,
    name: GIRLS.name,
    line: GIRLS.line,
    highlight: true,
    sides: girlsSides,
    sectionIds: SECTIONS.filter(
      (section) => GIRLS.sectionIds.includes(section.id) || girlsSides.some((side) => side.sectionId === section.id),
    ).map((section) => section.id),
  };
  const stages = STAGES.map((stage) => ({
    id: stage.id,
    name: `${stage.name} · ${stage.ages}`,
    line: stage.focus,
    highlight: false,
    sides: sides.filter((side) => inStage(stage, ageGroup(side.team))),
    sectionIds: sectionsForStage(stage),
  }));
  return [girls, ...stages];
}
