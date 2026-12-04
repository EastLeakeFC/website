/**
 * Section themes. The ids are the section slugs. The Ladies are part of the
 * Robins, so their page, and an old `ladies` theme, use the Robins theme.
 */

export const THEMES = ['bantams', 'robins'] as const;

export type ThemeId = (typeof THEMES)[number];

export const THEME_KEY = 'eastleake-theme';

/** The query parameter that carries a theme in a shared link, e.g. `?theme=robins`. */
export const THEME_PARAM = 'theme';

/** Browser chrome colour. Matches the page ground of each theme. */
export const THEME_COLOR: Record<ThemeId, string> = {
  bantams: '#0d0d0d',
  robins: '#f5f5f5',
};

/** Tab and home-screen icon for each theme. */
export const THEME_FAVICON: Record<ThemeId, string> = {
  bantams: '/favicon-bantams.png',
  robins: '/favicon-robins.png',
};

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return value === 'bantams' || value === 'robins';
}

/** A theme from a link, the saved choice or a section slug. The retired Ladies theme is Robins now. */
function toTheme(value: string | null | undefined): ThemeId | null {
  if (value === 'ladies') return 'robins';
  return isThemeId(value) ? value : null;
}

export function nextTheme(theme: ThemeId): ThemeId {
  return THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
}

/**
 * The theme named by `?theme=` in a query string, or null when there is none
 * or it is not one of ours. Case and surrounding spaces are forgiven, so a
 * hand-typed `?theme=Robins` still works.
 */
export function themeFromSearch(search: string): ThemeId | null {
  const value = new URLSearchParams(search).get(THEME_PARAM)?.trim().toLowerCase();
  return toTheme(value);
}

/** `search` with `?theme=` set to `theme`, keeping any other parameters. */
export function withThemeParam(search: string, theme: ThemeId): string {
  const params = new URLSearchParams(search);
  params.set(THEME_PARAM, theme);
  return `?${params.toString()}`;
}

/**
 * A `?theme=` in the link wins, so a shared link opens in the theme it was
 * shared in. Otherwise a section address sets that theme, and anywhere else
 * keeps the saved choice. An old light or dark value becomes Robins or Bantams.
 */
export function themeForLanding(pathname: string, stored: string | null, search = ''): ThemeId {
  const linked = themeFromSearch(search);
  if (linked) return linked;
  const match = pathname.match(/^\/teams\/(bantams|ladies|robins)(?:\/|$)/);
  const section = toTheme(match?.[1]);
  if (section) return section;
  if (stored === 'light') return 'robins';
  return toTheme(stored) ?? 'bantams';
}

/** The saved choice, or null when there is none or storage is refused (a private window can). */
export function storedTheme(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

/**
 * Put `theme` on the page: the `data-theme` the CSS keys off, the browser
 * chrome colour and the favicon. Saves it too, so the next page opens in it.
 * Used by the boot script before first paint and by the switch afterwards.
 */
export function applyTheme(theme: ThemeId, doc: Document = document): void {
  doc.documentElement.dataset.theme = theme;
  doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
  const icon = doc.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (icon) {
    icon.type = 'image/png';
    // The query busts the browser's favicon cache, which otherwise ignores a changed href.
    icon.href = `${THEME_FAVICON[theme]}?t=${theme}`;
  }
  doc.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]')?.setAttribute('href', THEME_FAVICON[theme]);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage refused: the theme still applies for this visit.
  }
}
