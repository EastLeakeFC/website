/**
 * Runs before first paint, so a page never flashes in the wrong theme.
 *
 * This is the source of /theme-boot.js. Vite bundles it into a small classic
 * script (see `themeBoot()` in vite.config.ts), because it has to run
 * synchronously in <head>, which a module script cannot. It is a file and not
 * an inline <script> because the CSP is `script-src 'self'`.
 *
 * The rules live in src/content/themes.ts, shared with the theme switch, so
 * the first paint and the app can never disagree.
 */
import { applyTheme, storedTheme, themeForLanding } from './content/themes';

applyTheme(themeForLanding(location.pathname, storedTheme(), location.search));
