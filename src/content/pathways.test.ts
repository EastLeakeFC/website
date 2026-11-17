import { describe, expect, it } from 'vitest';
import { PATHWAYS, SECTION_IDS, STAGE_LIST } from './site';

describe('pathways', () => {
  it('only names stages from stages.json and sections from sections.json', () => {
    const stageIds = STAGE_LIST.map((stage) => stage.id);
    for (const track of PATHWAYS.tracks) {
      expect(track.steps.length).toBeGreaterThan(0);
      for (const step of track.steps) {
        expect(stageIds, `${track.id} step`).toContain(step.stage);
        expect(step.sectionIds.length).toBeGreaterThan(0);
        for (const id of step.sectionIds) expect(SECTION_IDS).toContain(id);
      }
    }
  });

  it('runs each track through the stages in order, once each, ending at Seniors', () => {
    const order = STAGE_LIST.map((stage) => stage.id);
    expect(PATHWAYS.tracks.map((track) => track.id)).toEqual(['boys', 'girls']);
    for (const track of PATHWAYS.tracks) {
      const stages = track.steps.map((step) => step.stage);
      // Stage ids are React keys on the page, so they must not repeat.
      expect(new Set(stages).size).toBe(stages.length);
      expect([...stages].sort((a, b) => order.indexOf(a) - order.indexOf(b))).toEqual(stages);
      expect(stages.at(-1)).toBe('seniors');
    }
  });
});
