import { FIXTURES_ARE_PLACEHOLDER } from '../content/fixtures';

export function PlaceholderBanner() {
  if (!FIXTURES_ARE_PLACEHOLDER) return null;
  return (
    <aside className="placeholder" aria-label="Fixture notice">
      <div className="wrap">
        <p>Sample fixtures, for layout only. These are not the club’s matches.</p>
      </div>
    </aside>
  );
}
