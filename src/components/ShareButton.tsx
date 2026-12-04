import { useState } from 'react';
import { COPY } from '../content/site';

export function ShareButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const nav = navigator as Navigator & { share?: (data: { text: string }) => Promise<void> };
    if (typeof nav.share === 'function') {
      try {
        await nav.share({ text });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="share-button" onClick={() => void share()}>
      {copied ? COPY.share.copied : label}
    </button>
  );
}
