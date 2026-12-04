// Sets the theme, theme-color and favicon before the page first paints, so a
// visitor never sees a flash of the wrong theme. React's ThemeSwitch takes over
// once the app mounts (src/components/ThemeSwitch.tsx, src/content/themes.ts).
//
// This is a file, not an inline <script>, because the CSP in public/_headers is
// `script-src 'self'`: browsers block inline scripts under it. Keep it that way
// rather than adding a hash or 'unsafe-inline'.
//
// index.html loads it after the icon <link> tags, synchronously, so those tags
// exist when it runs. Moving it above them stops the favicon switch working.
(function () {
  var theme = 'bantams';
  var stored = null;
  try { stored = localStorage.getItem('eastleake-theme'); } catch (e) {}
  var linked = (location.search.match(/[?&]theme=([^&#]*)/i) || [])[1];
  try { linked = linked && decodeURIComponent(linked.replace(/\+/g, ' ')).trim().toLowerCase(); } catch (e) { linked = null; }
  var match = location.pathname.match(/^\/teams\/(bantams|ladies|robins)(\/|$)/);
  // The Ladies are part of the Robins: an old ladies theme opens as Robins.
  if (linked === 'ladies') linked = 'robins';
  if (stored === 'ladies' || stored === 'light') stored = 'robins';
  if (linked === 'bantams' || linked === 'robins') theme = linked;
  else if (match) theme = match[1] === 'ladies' ? 'robins' : match[1];
  else if (stored === 'robins' || stored === 'bantams') theme = stored;
  var colors = { bantams: '#0d0d0d', robins: '#f5f5f5' };
  var favicons = { bantams: '/favicon-bantams.png', robins: '/favicon-robins.png' };
  document.documentElement.dataset.theme = theme;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', colors[theme]);
  var icon = document.querySelector('link[rel="icon"]');
  if (icon) {
    icon.type = 'image/png';
    icon.href = favicons[theme] + '?t=' + theme;
  }
  var apple = document.querySelector('link[rel="apple-touch-icon"]');
  if (apple) apple.href = favicons[theme];
  try { localStorage.setItem('eastleake-theme', theme); } catch (e) {}
})();
