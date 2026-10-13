import { useSearchParams } from 'react-router-dom';
import { FixtureList } from '../components/FixtureList';
import { useFixtures } from '../content/FixturesProvider';
import { fixturesFor, resultFixtures, upcomingFixtures, type Fixture } from '../content/fixtures';
import { isSectionId, SECTIONS } from '../content/site';
import { usePageTitle } from '../usePageTitle';

const FILTERS = [{ id: 'all', label: 'All' }, ...SECTIONS.map((section) => ({ id: section.id, label: section.name }))];

function FixtureBlock({
  status,
  fixtures,
  showSection,
}: {
  status: 'loading' | 'ready' | 'error';
  fixtures: readonly Fixture[];
  showSection: boolean;
}) {
  if (status === 'loading') return <p className="empty">Loading fixtures…</p>;
  if (status === 'error') return <p className="empty">Fixtures could not be loaded.</p>;
  return <FixtureList fixtures={fixtures} showSection={showSection} />;
}

export function FixturesPage() {
  usePageTitle('Fixtures');
  const { status, fixtures, policy } = useFixtures();
  const [params, setParams] = useSearchParams();
  const raw = params.get('section');
  const selected = isSectionId(raw) ? raw : 'all';
  const now = new Date();
  const source = selected === 'all' ? fixtures : fixturesFor(fixtures, selected);
  const upcoming = upcomingFixtures(source, now);
  const results = resultFixtures(source);

  return (
    <div className="wrap page">
      <h1>Fixtures</h1>
      <p className="lede">The club card, from the Full-Time feed. League tables stay on Full-Time.</p>
      {policy ? <p className="unconfirmed">{policy}</p> : null}
      <div className="filters" role="group" aria-label="Filter by section">
        {FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className="filter"
            aria-pressed={selected === filter.id}
            onClick={() => {
              if (filter.id === 'all') setParams({});
              else setParams({ section: filter.id });
            }}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <h2 className="block-title block-follow">Upcoming</h2>
      <FixtureBlock status={status} fixtures={upcoming} showSection={selected === 'all'} />

      <h2 className="block-title block-follow">Results</h2>
      <FixtureBlock status={status} fixtures={results} showSection={selected === 'all'} />
    </div>
  );
}
