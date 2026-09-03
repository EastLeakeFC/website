import { createTheme } from '@mantine/core';
import type { MantineColorsTuple } from '@mantine/core';

/**
 * Design tokens taken from the East Leake Bantams crest.
 *
 * This file began as a verbatim copy of `website/src/theme.ts` in
 * touchlineHQ/clubsPlatform, so the holding page and the club site it precedes
 * could not drift apart on colour. It has since diverged on purpose: the site
 * is themed on the Bantams crest rather than on the platform's palette.
 *
 * Two differences from the platform, both measured off the crest artwork rather
 * than guessed at:
 *
 *   - Orange is `#f37b01`, the crest's own, not the platform's `#f07820`.
 *   - Dark surfaces are near-black, matching the crest's outline (`#050504` to
 *     `#141414`). The platform uses a dark navy, `#1a2332`, which the crest has
 *     nothing of.
 *
 * The neutral ramp is likewise neutral grey, not the platform's blue-tinted
 * slate, so no text reads faintly blue against a neutral black ground.
 *
 * Still not copied from the platform: `createClubTheme`,
 * `clubCssVariablesResolver` and the `utils/colorShades.ts` machinery. Those
 * derive a palette from whatever colour a club admin picks in the editor; one
 * hard-coded club has nothing to derive.
 */

/** Anchored at index 5 = #f37b01, sampled from the crest. */
const ORANGE_SHADES: MantineColorsTuple = [
  '#fff4e6',
  '#ffe6cc',
  '#ffcb99',
  '#ffae61',
  '#fb9433',
  '#f37b01',
  '#e57200',
  '#c26000',
  '#9e4e00',
  '#7d3d00',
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
    dark: '#0d0d0d',
    dark2: '#181818',
    dark3: '#242424',
    n1: '#fafafa',
    n2: '#f5f5f5',
    n3: '#e5e5e5',
    n4: '#d4d4d4',
    n5: '#a3a3a3',
    n6: '#737373',
    n7: '#525252',
    n8: '#404040',
    n9: '#262626',
  },
  gradient: {
    dark: 'linear-gradient(135deg, #0d0d0d 0%, #1f1f1f 100%)',
  },
  radius: {
    card: 14,
    pill: 9999,
  },
  /** The Bantams crest orange — ORANGE_SHADES[5]. */
  accent: '#f37b01',
} as const;
