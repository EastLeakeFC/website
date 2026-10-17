import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { COPY, fill, SECTIONS } from '../content/site';
import {
  isThemeId,
  nextTheme,
  THEME_COLOR,
  THEME_KEY,
  THEME_PARAM,
  themeForLanding,
  themeFromSearch,
  withThemeParam,
  type ThemeId,
} from '../content/themes';

function initialTheme(pathname: string, search: string): ThemeId {
  const applied = document.documentElement.dataset.theme;
  if (isThemeId(applied)) return applied;
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(THEME_KEY);
  } catch {
    stored = null;
  }
  return themeForLanding(pathname, stored, search);
}

/**
 * The theme also lives in the address, as `?theme=bantams|ladies|robins`, so
 * whatever is in the address bar can be shared and opens in the same theme.
 *
 * Internal links do not carry the parameter themselves. Instead, whenever the
 * address arrives without it (or with a value that is not ours), it is put back
 * with a replace, so moving around the site never drops it and never adds a
 * history entry. When the address carries a different valid theme — Back to an
 * earlier one, say — the page follows the address.
 */
export function ThemeSwitch() {
  const location = useLocation();
  const navigate = useNavigate();
  const [theme, setTheme] = useState<ThemeId>(() => initialTheme(location.pathname, location.search));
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

  useEffect(() => {
    const linked = themeFromSearch(location.search);
    if (linked && linked !== theme) {
      setTheme(linked);
      return;
    }
    if (new URLSearchParams(location.search).get(THEME_PARAM) === theme) return;
    navigate(
      { pathname: location.pathname, search: withThemeParam(location.search, linked ?? theme), hash: location.hash },
      { replace: true, state: location.state },
    );
    // `theme` is left out on purpose: a switch updates the address itself, and
    // re-running here on the old address would undo it.
  }, [location.key, location.pathname, location.search, location.hash]);

  function switchTheme() {
    setTheme(upcoming);
    navigate(
      { pathname: location.pathname, search: withThemeParam(location.search, upcoming), hash: location.hash },
      { replace: true, state: location.state },
    );
  }

  return (
    <button type="button" className="theme-switch" onClick={switchTheme}>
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
