import { describe, expect, it } from 'vitest';
import { nextTheme, themeForLanding, themeFromSearch, withThemeParam } from './themes';

describe('section themes', () => {
  it('uses the section when the address is that section', () => {
    expect(themeForLanding('/teams/ladies', 'bantams')).toBe('ladies');
    expect(themeForLanding('/teams/robins/east-leake-robins', 'ladies')).toBe('robins');
    expect(themeForLanding('/teams/bantams', null)).toBe('bantams');
  });

  it('keeps the saved theme on every other page', () => {
    expect(themeForLanding('/', 'ladies')).toBe('ladies');
    expect(themeForLanding('/visit', 'robins')).toBe('robins');
    expect(themeForLanding('/teams', 'ladies')).toBe('ladies');
  });

  it('turns the old light and dark values into Robins and Bantams', () => {
    expect(themeForLanding('/', 'light')).toBe('robins');
    expect(themeForLanding('/', 'dark')).toBe('bantams');
    expect(themeForLanding('/', null)).toBe('bantams');
  });

  it('cycles Bantams, Ladies, Robins', () => {
    expect(nextTheme('bantams')).toBe('ladies');
    expect(nextTheme('ladies')).toBe('robins');
    expect(nextTheme('robins')).toBe('bantams');
  });

  it('reads ?theme= in any case and ignores anything that is not a theme', () => {
    expect(themeFromSearch('?theme=ladies')).toBe('ladies');
    expect(themeFromSearch('?theme=ROBINS')).toBe('robins');
    expect(themeFromSearch('?ref=fb&theme=Bantams%20')).toBe('bantams');
    expect(themeFromSearch('?theme=light')).toBeNull();
    expect(themeFromSearch('?theme=')).toBeNull();
    expect(themeFromSearch('')).toBeNull();
  });

  it('lets a shared ?theme= win over the section and the saved choice', () => {
    expect(themeForLanding('/', 'bantams', '?theme=robins')).toBe('robins');
    expect(themeForLanding('/teams/ladies', 'bantams', '?theme=robins')).toBe('robins');
    expect(themeForLanding('/teams/ladies', 'robins', '?theme=nonsense')).toBe('ladies');
    expect(themeForLanding('/', 'ladies', '?theme=nonsense')).toBe('ladies');
  });

  it('sets ?theme= without dropping other parameters', () => {
    expect(withThemeParam('', 'ladies')).toBe('?theme=ladies');
    expect(withThemeParam('?ref=fb', 'robins')).toBe('?ref=fb&theme=robins');
    expect(withThemeParam('?theme=bantams&ref=fb', 'ladies')).toBe('?theme=ladies&ref=fb');
  });
});
