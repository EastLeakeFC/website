import { useEffect, useState } from 'react';
import { Anchor, Box, Center, Group, Stack, Text, Title, ActionIcon } from '@mantine/core';
import { IconBallFootball, IconBrandFacebook } from '@tabler/icons-react';
import { clubDesign } from './theme';

/**
 * The three club crests, shown side by side as equals.
 */
export const CRESTS = [
  {
    src: '/images/bantams.webp',
    alt: 'East Leake Bantams F.C. crest',
    height: 'clamp(104px, 22vw, 168px)',
  },
  {
    src: '/images/ladies.png',
    alt: 'East Leake Ladies crest',
    height: 'clamp(100px, 21vw, 162px)',
  },
  {
    src: '/images/robins.png',
    alt: 'East Leake Robins Football Club crest',
    height: 'clamp(83px, 17.6vw, 134px)',
  },
] as const;

export const TEAMS = [
  { label: 'Bantams', href: 'https://www.facebook.com/eastleakebantamsfc' },
  { label: 'Ladies', href: 'https://www.facebook.com/100094209904031/' },
  {
    label: 'Robins',
    href: 'https://www.facebook.com/p/East-Leake-Robins-Football-Club-61560046614439',
  },
] as const;

const THEME_KEY = 'eastleake-theme';
type ThemeId = 'bantams' | 'robins';

function readTheme(): ThemeId {
  if (typeof document === 'undefined') return 'bantams';
  const t = document.documentElement.dataset.theme;
  return t === 'robins' ? 'robins' : 'bantams';
}

function applyTheme(theme: ThemeId) {
  document.documentElement.dataset.theme = theme;
  const color = theme === 'robins' ? '#f5f5f5' : '#0d0d0d';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  const favicon = theme === 'robins' ? '/favicon-robins.png' : '/favicon-bantams.png';
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (icon) {
    icon.type = 'image/png';
    icon.href = `${favicon}?t=${theme}`;
  }
  const apple = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
  if (apple) apple.href = favicon;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore */
  }
}

export function ComingSoon() {
  const [failed, setFailed] = useState<string[]>([]);
  const [theme, setTheme] = useState<ThemeId>(readTheme);
  const allCrestsFailed = failed.length === CRESTS.length;

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const isRobins = theme === 'robins';
  const bg = isRobins ? '#f5f5f5' : clubDesign.gradient.dark;
  const titleColor = isRobins ? '#161412' : '#ffffff';
  const accent = isRobins ? '#a00008' : clubDesign.accent;
  const muted = isRobins ? '#5c564e' : clubDesign.color.n4;
  const faint = isRobins ? '#7a736a' : clubDesign.color.n6;

  return (
    <Box style={{ minHeight: '100dvh', background: bg, color: titleColor }}>
      <Center mih="100dvh" px="md" py="xl">
        <Stack align="center" gap="lg" maw={560}>
          {allCrestsFailed ? (
            <IconBallFootball size={110} stroke={1.25} color={accent} />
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
              c={titleColor}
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
              style={{ background: accent, borderRadius: clubDesign.radius.pill }}
            />

            <Text
              component="p"
              ff={clubDesign.font.heading}
              fw={700}
              c={accent}
              ta="center"
              fz={{ base: 15, sm: 18 }}
              m={0}
              style={{ letterSpacing: '0.24em', textTransform: 'uppercase' }}
            >
              Coming Soon
            </Text>
          </Stack>

          <Text c={muted} ta="center" fz={{ base: 15, sm: 17 }} lh={1.6}>
            Something new is on its way.
          </Text>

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
                  border: `1px solid ${accent}`,
                  color: accent,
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

          <Text c={faint} ta="center" fz="sm" mt="xl">
            East Leake, Nottinghamshire
          </Text>

          <ActionIcon
            variant="subtle"
            size="lg"
            mt="md"
            aria-label={isRobins ? 'Switch to Bantams theme' : 'Switch to Robins theme'}
            onClick={() => setTheme(isRobins ? 'bantams' : 'robins')}
            style={{ color: accent }}
          >
            <img
              src={isRobins ? '/images/robins.png' : '/images/bantams.webp'}
              alt=""
              style={{ width: 22, height: 22, objectFit: 'contain' }}
            />
          </ActionIcon>
        </Stack>
      </Center>
    </Box>
  );
}
