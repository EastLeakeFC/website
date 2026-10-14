import { useEffect, useState } from 'react';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { COPY } from '../content/site';

export const THEME_KEY = 'eastleake-theme';

type Theme = 'dark' | 'light';

function storedTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function ThemeSwitch() {
  const [theme, setTheme] = useState<Theme>(storedTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f5f5f5' : '#0d0d0d');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // A private window can refuse storage. The switch still works for this visit.
    }
  }, [theme]);

  const toLight = theme === 'dark';

  return (
    <button
      type="button"
      className="theme-switch"
      aria-pressed={theme === 'light'}
      onClick={() => setTheme(toLight ? 'light' : 'dark')}
    >
      {toLight ? <IconSun size={20} /> : <IconMoon size={20} />}
      <span className="visually-hidden">{toLight ? COPY.chrome.themeToLight : COPY.chrome.themeToDark}</span>
    </button>
  );
}
