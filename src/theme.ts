import { createTheme } from '@mantine/core';
import type { MantineColorsTuple } from '@mantine/core';

/**
 * Design tokens shared with the clubs platform.
 *
 * These values are copied verbatim from `website/src/theme.ts` in
 * touchlineHQ/clubsPlatform so this holding page and the club site it precedes
 * cannot drift apart on colour or type. When the real site lands, the platform's
 * own theme takes over and this file goes away.
 *
 * Not copied: `createClubTheme`, `clubCssVariablesResolver` and the
 * `utils/colorShades.ts` machinery behind them. Those derive a full Mantine
 * palette from whatever colour a club admin picks in the editor; one hard-coded
 * club has nothing to derive.
 */

const ORANGE_SHADES: MantineColorsTuple = [
  '#fff4eb',
  '#ffe8d2',
  '#ffd0a8',
  '#ffb578',
  '#f89445',
  '#f07820',
  '#e96a1a',
  '#c85510',
  '#a8440d',
  '#8a350b',
];

const HEADING_FONT = '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif';
const BODY_FONT = '"Inter", system-ui, -apple-system, sans-serif';

export const theme = createTheme({
  primaryColor: 'orange',
  colors: { orange: ORANGE_SHADES },
  fontFamily: BODY_FONT,
  headings: {
    fontFamily: HEADING_FONT,
    fontWeight: '700',
  },
  defaultRadius: 'md',
});

export const clubDesign = {
  font: {
    heading: HEADING_FONT,
    body: BODY_FONT,
  },
  color: {
    dark: '#1a2332',
    dark2: '#273347',
    dark3: '#2d3d52',
    n1: '#f8fafc',
    n2: '#f1f5f9',
    n3: '#e2e8f0',
    n4: '#cbd5e1',
    n5: '#94a3b8',
    n6: '#64748b',
    n7: '#475569',
    n8: '#334155',
    n9: '#1e293b',
  },
  gradient: {
    dark: 'linear-gradient(135deg, #1a2332 0%, #273347 100%)',
  },
  radius: {
    card: 14,
    pill: 9999,
  },
  /** The platform's brand orange — ORANGE_SHADES[5]. */
  accent: '#f07820',
} as const;
