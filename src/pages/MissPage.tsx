import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconAlertTriangle,
  IconArrowForward,
  IconBallFootball,
  IconCircleX,
  IconFlag,
  IconRectangle,
  IconShield,
  IconTargetOff,
} from '@tabler/icons-react';
import { Crest } from '../components/Crest';
import { COPY, LINKS, SECTIONS } from '../content/site';
import { isThemeId, type ThemeId } from '../content/themes';

const MARKS = {
  ball: IconBallFootball,
  pass: IconArrowForward,
  flag: IconFlag,
  shield: IconShield,
  wide: IconTargetOff,
  x: IconCircleX,
  whistle: IconAlertTriangle,
  card: IconRectangle,
} as const;

type Mark = keyof typeof MARKS;

function isMark(value: string): value is Mark {
  return value in MARKS;
}

/** One call from the list. `random` returns `[0, 1)`, the same range as `Math.random`. */
export function pickCall<T>(calls: readonly T[], random: () => number = Math.random): T | undefined {
  if (calls.length === 0) return undefined;
  const index = Math.min(calls.length - 1, Math.floor(random() * calls.length));
  return calls[index];
}

function useThemeId(): ThemeId {
  const [theme, setTheme] = useState<ThemeId>(() => {
    const applied = document.documentElement.dataset.theme;
    return isThemeId(applied) ? applied : 'bantams';
  });

  useEffect(() => {
    const root = document.documentElement;
    const read = () => {
      const value = root.dataset.theme;
      if (isThemeId(value)) setTheme(value);
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

/** A missing address, or a page that stopped. One match pun, chosen for this visit. */
export function MissPage({ kind, onRetry }: { kind: 'missing' | 'fault'; onRetry?: () => void }) {
  const copy = kind === 'fault' ? COPY.fault : COPY.notFound;
  const theme = useThemeId();
  const section = SECTIONS.find((item) => item.id === theme);
  const [call] = useState(() => pickCall(copy.calls));
  const Mark = call && isMark(call.mark) ? MARKS[call.mark] : null;

  if (!call) return null;

  return (
    <div className="wrap page miss">
      <div className="miss-layout">
        <div className="miss-intro">
          <h1>{copy.title}</h1>
          <p className="lede">{copy.body}</p>
        </div>
        <div className="miss-crest">
          {section?.crest ? (
            <Crest crest={section.crest} variant="hero" />
          ) : (
            <span className="wordmark">{section?.name}</span>
          )}
        </div>
        <div className="miss-rest">
          <div className="miss-card">
            <p className="miss-kicker">
              <span className="miss-code">{copy.code}</span>
            </p>
            <div className="miss-stat-row">
              {Mark ? (
                <span className="miss-badge" aria-hidden="true">
                  <Mark size={26} stroke={1.75} />
                </span>
              ) : null}
              <div>
                <p className="miss-stat">{call.stat}</p>
                <p className="miss-line">{call.line}</p>
              </div>
            </div>
          </div>
          <div className="miss-actions">
            {kind === 'fault' && onRetry ? (
              <button type="button" className="miss-home" onClick={onRetry}>
                {COPY.fault.retry}
              </button>
            ) : null}
            <Link className={kind === 'fault' ? 'miss-text' : 'miss-home'} to={LINKS.routes.home}>
              {copy.back}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
