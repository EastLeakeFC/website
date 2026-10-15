import { describe, expect, it } from 'vitest';
import { isAssetPath, isSidePath } from '../src/content/meta';
import { isProductionPagesDev } from './_middleware';

// This predicate decides who gets redirected away from the site. Both failure
// directions are silent in production, so both are pinned here.
describe('isProductionPagesDev', () => {
  it('matches the bare production pages.dev hostname', () => {
    expect(isProductionPagesDev('eastleakefc.pages.dev')).toBe(true);
  });

  it('leaves preview deployments alone', () => {
    expect(isProductionPagesDev('abc123.eastleakefc.pages.dev')).toBe(false);
    expect(isProductionPagesDev('my-branch.eastleakefc.pages.dev')).toBe(false);
  });

  it('leaves the custom domain and local development alone', () => {
    for (const host of ['eastleakefc.co.uk', 'www.eastleakefc.co.uk', 'localhost', '127.0.0.1']) {
      expect(isProductionPagesDev(host)).toBe(false);
    }
  });

  // `endsWith('.pages.dev')` rather than `includes`, so a lookalike domain
  // cannot trip the redirect.
  it('is not fooled by a hostname that merely contains pages.dev', () => {
    expect(isProductionPagesDev('pages.dev.example.com')).toBe(false);
    expect(isProductionPagesDev('notpages.dev')).toBe(false);
  });

  it('does not treat a page as a file', () => {
    expect(isAssetPath('/teams/bantams')).toBe(false);
    expect(isAssetPath('/images/og.png')).toBe(true);
    expect(isAssetPath('/api/fixtures')).toBe(true);
    expect(isSidePath('/teams/bantams/east-leake-bantams-green-u12')).toBe(true);
    expect(isSidePath('/teams/bantams')).toBe(false);
    expect(isSidePath('/teams/nope/somewhere')).toBe(false);
  });
});
