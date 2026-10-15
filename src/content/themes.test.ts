import { describe, expect, it } from 'vitest';
import { nextTheme, themeForLanding } from './themes';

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
});
