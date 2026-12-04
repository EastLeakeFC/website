import { beforeEach, describe, expect, it } from 'vitest';
import { applyTheme, nextTheme, storedTheme, THEME_KEY, themeForLanding, themeFromSearch, withThemeParam } from './themes';

describe('section themes', () => {
  it('uses the section when the address is that section', () => {
    expect(themeForLanding('/teams/robins/east-leake-robins', 'bantams')).toBe('robins');
    expect(themeForLanding('/teams/bantams', null)).toBe('bantams');
  });

  it('keeps the saved theme on every other page', () => {
    expect(themeForLanding('/', 'robins')).toBe('robins');
    expect(themeForLanding('/visit', 'robins')).toBe('robins');
    expect(themeForLanding('/teams', 'bantams')).toBe('bantams');
  });

  it('turns the old light and dark values into Robins and Bantams', () => {
    expect(themeForLanding('/', 'light')).toBe('robins');
    expect(themeForLanding('/', 'dark')).toBe('bantams');
    expect(themeForLanding('/', null)).toBe('bantams');
  });

  it('switches between Bantams and Robins', () => {
    expect(nextTheme('bantams')).toBe('robins');
    expect(nextTheme('robins')).toBe('bantams');
  });

  it('has no Ladies theme: the Ladies page, an old saved choice and an old link all open as Robins', () => {
    expect(themeForLanding('/teams/ladies', 'bantams')).toBe('robins');
    expect(themeForLanding('/teams/ladies/east-leake-fc-ladies', null)).toBe('robins');
    expect(themeForLanding('/', 'ladies')).toBe('robins');
    expect(themeFromSearch('?theme=ladies')).toBe('robins');
    expect(themeForLanding('/', 'bantams', '?theme=Ladies')).toBe('robins');
  });

  it('reads ?theme= in any case and ignores anything that is not a theme', () => {
    expect(themeFromSearch('?theme=ROBINS')).toBe('robins');
    expect(themeFromSearch('?ref=fb&theme=Bantams%20')).toBe('bantams');
    expect(themeFromSearch('?theme=light')).toBeNull();
    expect(themeFromSearch('?theme=')).toBeNull();
    expect(themeFromSearch('')).toBeNull();
  });

  it('lets a shared ?theme= win over the section and the saved choice', () => {
    expect(themeForLanding('/', 'bantams', '?theme=robins')).toBe('robins');
    expect(themeForLanding('/teams/ladies', 'bantams', '?theme=robins')).toBe('robins');
    expect(themeForLanding('/teams/robins', 'bantams', '?theme=nonsense')).toBe('robins');
    expect(themeForLanding('/', 'robins', '?theme=nonsense')).toBe('robins');
  });

  it('sets ?theme= without dropping other parameters', () => {
    expect(withThemeParam('', 'robins')).toBe('?theme=robins');
    expect(withThemeParam('?ref=fb', 'robins')).toBe('?ref=fb&theme=robins');
    expect(withThemeParam('?theme=bantams&ref=fb', 'robins')).toBe('?theme=robins&ref=fb');
  });
});

// The boot script (src/themeBoot.ts) and the theme switch both go through
// applyTheme, so the first paint and a later switch set the same things.
describe('applying a theme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = `
      <meta name="theme-color" content="#000000" />
      <link rel="icon" type="image/svg+xml" href="/images/favicon.svg" />
      <link rel="apple-touch-icon" href="/images/favicon.svg" />`;
    delete document.documentElement.dataset.theme;
  });

  it('sets the theme, browser colour and favicons, and saves the choice', () => {
    applyTheme('robins');
    expect(document.documentElement.dataset.theme).toBe('robins');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#f5f5f5');
    const icon = document.querySelector('link[rel="icon"]');
    expect(icon).toHaveAttribute('href', '/favicon-robins.png?t=robins');
    expect(icon).toHaveAttribute('type', 'image/png');
    expect(document.querySelector('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/favicon-robins.png');
    expect(localStorage.getItem(THEME_KEY)).toBe('robins');
    expect(storedTheme()).toBe('robins');

    applyTheme('bantams');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#0d0d0d');
    expect(document.querySelector('link[rel="icon"]')).toHaveAttribute('href', '/favicon-bantams.png?t=bantams');
  });

  it('does not fail on a page without the tags', () => {
    document.head.innerHTML = '';
    expect(() => applyTheme('robins')).not.toThrow();
    expect(document.documentElement.dataset.theme).toBe('robins');
  });
});
