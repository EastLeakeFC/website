import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

/**
 * Cloudflare Turnstile, the contact form's spam check. Rendered only when
 * `turnstileSiteKey` is set in links.json. The CSP allows its script and frame
 * from challenges.cloudflare.com, and nothing else from that host.
 */
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileApi {
  render(element: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
      script.onerror = () => {
        loading = null;
        reject(new Error('turnstile'));
      };
      document.head.append(script);
    });
  }
  return loading;
}

export interface TurnstileHandle {
  /** A token is single-use: get a fresh one after each send. */
  reset(): void;
}

export const Turnstile = forwardRef<TurnstileHandle, { siteKey: string; onToken: (token: string) => void }>(
  function Turnstile({ siteKey, onToken }, ref) {
    const box = useRef<HTMLDivElement>(null);
    const widget = useRef<string | null>(null);
    const latest = useRef(onToken);
    latest.current = onToken;

    useImperativeHandle(ref, () => ({
      reset() {
        latest.current('');
        if (widget.current && window.turnstile) window.turnstile.reset(widget.current);
      },
    }));

    useEffect(() => {
      let cancelled = false;
      loadTurnstile().then(
        (api) => {
          if (cancelled || !box.current) return;
          widget.current = api.render(box.current, {
            sitekey: siteKey,
            callback: (token: string) => latest.current(token),
            'expired-callback': () => latest.current(''),
            'error-callback': () => latest.current(''),
          });
        },
        () => latest.current(''),
      );
      return () => {
        cancelled = true;
        if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
        widget.current = null;
      };
    }, [siteKey]);

    return <div className="turnstile" ref={box} />;
  },
);
