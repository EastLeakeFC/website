import { useSearchParams } from 'react-router-dom';
import { FixtureList } from '../components/FixtureList';
import { PlaceholderBanner } from '../components/PlaceholderBanner';
import { FIXTURES, fixturesFor, resultFixtures, upcomingFixtures } from '../content/fixtures';
import { isSectionId, SECTIONS } from '../content/site';
import { usePageTitle } from '../usePageTitle';

const FILTERS = [{ id: 'all', label: 'All' }, ...SECTIONS.map((section) => ({ id: section.id, label: section.name }))];

export function FixturesPage() {
  usePageTitle('Fixtures');
  const [params, setParams] = useSearchParams();
  const raw = params.get('section');
  const selected = isSectionId(raw) ? raw : 'all';
  const now = new Date();
  const source = selected === 'all' ? FIXTURES : fixturesFor(FIXTURES, selected);
  const upcoming = upcomingFixtures(source, now);
  const results = resultFixtures(source);

  return (
    <>
      <PlaceholderBanner />
      <div className="wrap page">
        <h1>Fixtures</h1>
        <p className="lede">The club card. Full league tables stay on Full-Time, linked once each section’s league is confirmed.</p>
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
        <FixtureList fixtures={upcoming} showSection={selected === 'all'} />

        <h2 className="block-title block-follow">Results</h2>
        <FixtureList fixtures={results} showSection={selected === 'all'} />
      </div>
    </>
  );
}
