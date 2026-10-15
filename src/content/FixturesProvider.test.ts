import { describe, expect, it } from 'vitest';
import { feedRevealDelay } from './FixturesProvider';

describe('feed reveal', () => {
  it('holds the crest for the rest of the minimum, then lets a slow feed run long', () => {
    expect(feedRevealDelay(1_000, 1_200, 1_200)).toBe(1_000);
    expect(feedRevealDelay(1_000, 2_500, 1_200)).toBe(0);
  });
});
