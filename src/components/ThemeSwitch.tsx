import { useEffect, useState } from 'react';
import { COPY, fill, SECTIONS } from '../content/site';
import { isThemeId, nextTheme, THEME_COLOR, THEME_KEY, themeForLanding, type ThemeId } from '../content/themes';

function initialTheme(): ThemeId {
  const applied = document.documentElement.dataset.theme;
  if (isThemeId(applied)) return applied;
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(THEME_KEY);
  } catch {
    stored = null;
  }
  return themeForLanding(window.location.pathname, stored);
}

export function ThemeSwitch() {
  const [theme, setTheme] = useState<ThemeId>(initialTheme);
  const upcoming = nextTheme(theme);
  const crest = SECTIONS.find((section) => section.id === theme)?.crest;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLOR[theme]);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // A private window can refuse storage. The switch still works for this visit.
    }
  }, [theme]);

  return (
    <button type="button" className="theme-switch" onClick={() => setTheme(upcoming)}>
      {crest ? <img src={crest.src} alt="" /> : null}
      <span className="visually-hidden">
        {fill(COPY.chrome.themeSwitch, {
          current: COPY.chrome.themes[theme],
          next: COPY.chrome.themes[upcoming],
        })}
      </span>
    </button>
  );
}
