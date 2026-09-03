import { useState } from 'react';
import { Anchor, Box, Center, Group, Stack, Text, Title } from '@mantine/core';
import { IconBallFootball, IconBrandFacebook } from '@tabler/icons-react';
import { clubDesign } from './theme';

/**
 * The two club crests, shown side by side as equals.
 *
 * They are different shapes — a tall hexagon and a circle — and matching them
 * on height would let the circle dominate, because a circle fills its box far
 * more than a hexagon does. So they are matched on *width* instead: at heights
 * of 168 and 134 the Bantams comes out 132px wide (168 x 300/381) against the
 * Robins' 135px, which reads as equal weight. The clamps hold that 1.25 ratio
 * while scaling down, so the pairing stays balanced at every width and the two
 * still sit side by side on a narrow phone.
 */
export const CRESTS = [
  {
    src: '/images/bantams.webp',
    alt: 'East Leake Bantams F.C. crest',
    height: 'clamp(104px, 22vw, 168px)',
  },
  {
    src: '/images/robins.png',
    alt: 'East Leake Robins Football Club crest',
    height: 'clamp(83px, 17.6vw, 134px)',
  },
] as const;

/**
 * Where each team lives online, in the order the club gave them.
 *
 * There are three teams but only two crests — there is no Ladies artwork. That
 * is exactly why the links are a flat row of three rather than hung off the
 * crests: every team gets the same treatment, so the Ladies are not visibly
 * second-class for lacking a badge.
 */
export const TEAMS = [
  { label: 'Bantams', href: 'https://www.facebook.com/eastleakebantamsfc' },
  { label: 'Ladies', href: 'https://www.facebook.com/groups/639543017812958' },
  {
    label: 'Robins',
    href: 'https://www.facebook.com/p/East-Leake-Robins-Football-Club-61560046614439',
  },
] as const;

/**
 * The holding page East Leake FC sits behind until the real club site lands.
 *
 * Themed off the Bantams crest (see `clubDesign`): its near-black outline as the
 * ground, its orange as the single accent. Both crests carry transparent
 * surrounds, so they sit on that ground without matting.
 */
export function ComingSoon() {
  // If a crest ever fails to load, hide that one rather than showing a broken
  // image on the club's public front door; fall back to the football glyph only
  // when there is nothing left to show.
  const [failed, setFailed] = useState<string[]>([]);
  const allCrestsFailed = failed.length === CRESTS.length;

  return (
    <Box style={{ minHeight: '100dvh', background: clubDesign.gradient.dark }}>
      <Center mih="100dvh" px="md" py="xl">
        <Stack align="center" gap="lg" maw={560}>
          {allCrestsFailed ? (
            <IconBallFootball size={110} stroke={1.25} color={clubDesign.accent} />
          ) : (
            <Group justify="center" align="center" gap="xl" wrap="nowrap">
              {CRESTS.filter((crest) => !failed.includes(crest.src)).map((crest) => (
                <img
                  key={crest.src}
                  src={crest.src}
                  alt={crest.alt}
                  style={{ display: 'block', height: crest.height, width: 'auto' }}
                  onError={() => setFailed((prev) => [...prev, crest.src])}
                />
              ))}
            </Group>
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
            Something new is on its way.
          </Text>

          {/* The point of this row is that all three teams get equal billing —
              which a 2+1 wrap quietly undermines. Tightening the padding and
              type on narrow screens keeps all three on one line at 390px (a
              standard phone) and up; measured, it comes to 345px inside a 358px
              container. Below that — 360px and narrower — wrapping stays
              enabled so it degrades to 2+1 rather than overflowing. */}
          <Group justify="center" gap="sm" wrap="wrap" mt="xs">
            {TEAMS.map((team) => (
              <Anchor
                key={team.href}
                href={team.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${team.label} on Facebook`}
                underline="never"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px clamp(11px, 2.8vw, 18px)',
                  borderRadius: clubDesign.radius.pill,
                  border: `1px solid ${clubDesign.accent}`,
                  color: clubDesign.accent,
                  fontFamily: clubDesign.font.body,
                  fontWeight: 600,
                  fontSize: 'clamp(14px, 3.6vw, 15px)',
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                }}
              >
                <IconBrandFacebook size={17} stroke={1.8} />
                {team.label}
              </Anchor>
            ))}
          </Group>

          <Text c={clubDesign.color.n6} ta="center" fz="sm" mt="xl">
            East Leake, Nottinghamshire
          </Text>
        </Stack>
      </Center>
    </Box>
  );
}
