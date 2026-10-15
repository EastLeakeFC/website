/** Section themes. The ids are the section slugs. */

export const THEMES = ['bantams', 'ladies', 'robins'] as const;

export type ThemeId = (typeof THEMES)[number];

export const THEME_KEY = 'eastleake-theme';

/** Browser chrome colour. Matches the page ground of each theme. */
export const THEME_COLOR: Record<ThemeId, string> = {
  bantams: '#0d0d0d',
  ladies: '#1c1016',
  robins: '#f5f5f5',
};

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return value === 'bantams' || value === 'ladies' || value === 'robins';
}

export function nextTheme(theme: ThemeId): ThemeId {
  return THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
}

/**
 * A section address sets that theme. Anywhere else keeps the saved choice.
 * An old light or dark value becomes Robins or Bantams.
 */
export function themeForLanding(pathname: string, stored: string | null): ThemeId {
  const match = pathname.match(/^\/teams\/(bantams|ladies|robins)(?:\/|$)/);
  if (match && isThemeId(match[1])) return match[1];
  if (stored === 'light') return 'robins';
  if (isThemeId(stored)) return stored;
  return 'bantams';
}
