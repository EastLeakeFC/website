import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconAlertTriangle,
  IconArrowForward,
  IconArrowLeft,
  IconArrowRight,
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

/** How long one match note stays up. The bar under the note uses the same time. */
export const MISS_CALL_MS = 5600;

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

/**
 * A missing address, or a page that stopped. One match note at a time — the
 * rest wait their turn, so the page doesn’t stack every pun at once.
 */
export function MissPage({ kind, onRetry }: { kind: 'missing' | 'fault'; onRetry?: () => void }) {
  const copy = kind === 'fault' ? COPY.fault : COPY.notFound;
  const calls = copy.calls;
  const theme = useThemeId();
  const section = SECTIONS.find((item) => item.id === theme);
  const [index, setIndex] = useState(0);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const call = calls[index] ?? calls[0];
  const Mark = call && isMark(call.mark) ? MARKS[call.mark] : null;

  useEffect(() => {
    if (still || calls.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((value) => (value + 1) % calls.length);
    }, MISS_CALL_MS);
    return () => window.clearInterval(id);
  }, [still, calls.length, index]);

  if (!call) return null;

  function choose(next: number) {
    setIndex((next + calls.length) % calls.length);
  }

  return (
    <div className="wrap page miss">
      <div className="miss-head">
        <div>
          <h1>{copy.title}</h1>
          <p className="lede">{copy.body}</p>
        </div>
        {section?.crest ? (
          <Crest crest={section.crest} variant="hero" />
        ) : (
          <span className="wordmark">{section?.name}</span>
        )}
      </div>

      <div className={still ? 'miss-card is-still' : 'miss-card'}>
        <p className="miss-kicker">
          <span className="miss-code">{copy.code}</span>
          <span>
            {index + 1} / {calls.length}
          </span>
        </p>
        <div className="miss-stat-row" aria-live="polite">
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
        <div className="miss-meter" aria-hidden="true">
          <span key={index} style={{ animationDuration: `${MISS_CALL_MS}ms` }} />
        </div>
        <div className="miss-nav">
          <button type="button" className="miss-step" onClick={() => choose(index - 1)}>
            <IconArrowLeft size={18} aria-hidden="true" />
            <span className="visually-hidden">{copy.previous}</span>
          </button>
          <div className="miss-dots" role="group" aria-label={copy.notes}>
            {calls.map((item, itemIndex) => (
              <button
                key={item.stat}
                type="button"
                className="miss-dot"
                aria-current={itemIndex === index ? 'true' : undefined}
                aria-label={item.stat}
                onClick={() => choose(itemIndex)}
              >
                <i />
              </button>
            ))}
          </div>
          <button type="button" className="miss-step" onClick={() => choose(index + 1)}>
            <IconArrowRight size={18} aria-hidden="true" />
            <span className="visually-hidden">{copy.next}</span>
          </button>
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
  );
}
