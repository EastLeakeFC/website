import { useState } from 'react';
import type { Crest as CrestSpec } from '../content/site';

/** A missing crest hides itself. A broken image is worse than a gap. */
export function Crest({ crest, variant }: { crest: CrestSpec; variant: 'hero' | 'brand' | 'door' }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  const className = variant === 'brand' ? crest.brandClass : crest.heroClass;
  return (
    <img
      src={crest.src}
      alt={variant === 'hero' ? crest.alt : ''}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
