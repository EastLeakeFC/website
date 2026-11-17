import { describe, expect, it } from 'vitest';
import { PATHWAYS, SECTION_IDS } from './site';

describe('pathways', () => {
  it('only links sections that exist, and ends every track at a senior side', () => {
    for (const track of PATHWAYS.tracks) {
      expect(track.steps.length).toBeGreaterThan(0);
      for (const step of track.steps) {
        expect(step.sectionIds.length).toBeGreaterThan(0);
        for (const id of step.sectionIds) expect(SECTION_IDS).toContain(id);
      }
      expect(track.steps.at(-1)?.stage).toBe('Seniors');
    }
    expect(PATHWAYS.tracks.map((track) => track.id)).toEqual(['boys', 'girls']);
  });
});
