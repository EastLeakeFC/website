import { useState } from 'react';
import { Box, Center, Stack, Text, Title } from '@mantine/core';
import { IconBallFootball } from '@tabler/icons-react';
import { clubDesign } from './theme';

/** Also the favicon, apple-touch-icon and OG image — see index.html. */
export const BADGE_SRC = '/images/badge.svg';

/**
 * The holding page East Leake FC sits behind until the real club site lands.
 *
 * Styled from the clubs platform's own tokens (`clubDesign`) rather than
 * anything bespoke, so the club's first impression already matches the site
 * that replaces it: the dark navy gradient off the platform's chrome, Plus
 * Jakarta Sans over Inter, and the brand orange as the single accent.
 *
 * The nearest thing on the platform is `PrivateClubNotice.tsx` — the card shown
 * for a club that hasn't gone live. That one is deliberately plain because an
 * admin is expected to log in from it; this one is public-facing and is the
 * whole page, so it gets the crest and the full-bleed background instead.
 */
export function ComingSoon() {
  // The crest is a placeholder that the club is expected to replace. If that
  // swap ever leaves a bad path behind, fall back to the platform's own club
  // glyph (as SiteSidebar does) rather than showing a broken-image icon on the
  // club's public front door.
  const [badgeFailed, setBadgeFailed] = useState(false);

  return (
    <Box
      style={{
        minHeight: '100dvh',
        background: clubDesign.gradient.dark,
      }}
    >
      <Center mih="100dvh" px="md" py="xl">
        <Stack align="center" gap="lg" maw={560}>
          {badgeFailed ? (
            <IconBallFootball size={110} stroke={1.25} color={clubDesign.accent} />
          ) : (
            <img
              src={BADGE_SRC}
              alt="East Leake FC crest"
              width={160}
              height={187}
              style={{ display: 'block', height: 'auto', maxWidth: '45vw' }}
              onError={() => setBadgeFailed(true)}
            />
          )}

          <Stack align="center" gap={4}>
            <Title
              order={1}
              ff={clubDesign.font.heading}
              fw={800}
              c="#ffffff"
              ta="center"
              fz={{ base: 38, sm: 58 }}
              lh={1.1}
              style={{ letterSpacing: '-0.02em' }}
            >
              East Leake FC
            </Title>

            <Box
              w={56}
              h={3}
              my="md"
              style={{ background: clubDesign.accent, borderRadius: clubDesign.radius.pill }}
            />

            <Text
              component="p"
              ff={clubDesign.font.heading}
              fw={700}
              c={clubDesign.accent}
              ta="center"
              fz={{ base: 15, sm: 18 }}
              m={0}
              style={{ letterSpacing: '0.24em', textTransform: 'uppercase' }}
            >
              Coming Soon
            </Text>
          </Stack>

          <Text c={clubDesign.color.n4} ta="center" fz={{ base: 15, sm: 17 }} lh={1.6}>
            A new home for the Robins, the Ladies and the Bantams — fixtures, results, news and
            everything else, landing here soon.
          </Text>

          <Text c={clubDesign.color.n6} ta="center" fz="sm" mt="xl">
            East Leake, Nottinghamshire
          </Text>
        </Stack>
      </Center>
    </Box>
  );
}
