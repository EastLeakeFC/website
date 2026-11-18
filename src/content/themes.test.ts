import { describe, expect, it } from 'vitest';
import { nextTheme, themeForLanding, themeFromSearch, withThemeParam } from './themes';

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
