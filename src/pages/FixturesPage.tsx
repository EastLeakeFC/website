import { useSearchParams } from 'react-router-dom';
import { MatchdayBoard } from '../components/MatchdayBoard';
import { useFixtures } from '../content/FixturesProvider';
import { fixturesFor, recentResults, thisWeekFixtures, type Fixture } from '../content/fixtures';
import { COPY, fixturesPath, isSectionId, LINKS, SECTIONS } from '../content/site';
import { usePageTitle } from '../usePageTitle';

const FILTERS = [
  { id: LINKS.slugs.all, label: COPY.fixtures.all },
  ...SECTIONS.map((section) => ({ id: section.id, label: section.name })),
];

function Board({
  status,
  fixtures,
  showSection,
  empty,
}: {
  status: 'loading' | 'ready' | 'error';
  fixtures: readonly Fixture[];
  showSection: boolean;
  empty: string;
}) {
  if (status === 'loading') return <p className="empty">{COPY.fixtures.loading}</p>;
  if (status === 'error') return <p className="empty">{COPY.fixtures.error}</p>;
  return <MatchdayBoard fixtures={fixtures} showSection={showSection} empty={empty} />;
}

export function FixturesPage() {
  usePageTitle(COPY.fixturesPage.title);
  const { status, fixtures, policy } = useFixtures();
  const [params, setParams] = useSearchParams();
  const raw = params.get(LINKS.slugs.section);
  const selected = isSectionId(raw) ? raw : LINKS.slugs.all;
  const view = params.get(LINKS.slugs.view) === LINKS.slugs.results ? LINKS.slugs.results : LINKS.slugs.upcoming;
  const now = new Date();
  const source = selected === LINKS.slugs.all ? fixtures : fixturesFor(fixtures, selected);
  const showingResults = view === LINKS.slugs.results;

  function setQuery(patch: { section?: string; view?: string }) {
    const next = new URLSearchParams(params);
    if (patch.section !== undefined) {
      if (patch.section === LINKS.slugs.all) next.delete(LINKS.slugs.section);
      else next.set(LINKS.slugs.section, patch.section);
    }
    if (patch.view !== undefined) {
      if (patch.view === LINKS.slugs.upcoming) next.delete(LINKS.slugs.view);
      else next.set(LINKS.slugs.view, patch.view);
    }
    setParams(next);
  }

  return (
    <div className="wrap page">
      <h1>{COPY.fixturesPage.title}</h1>
      <p className="lede">{COPY.fixturesPage.lede}</p>
      {policy ? <p className="unconfirmed">{policy}</p> : null}
      <div className="filters" role="tablist" aria-label={COPY.fixturesPage.viewLabel}>
        <button
          type="button"
          className="filter"
          role="tab"
          aria-selected={!showingResults}
          onClick={() => setQuery({ view: LINKS.slugs.upcoming })}
        >
          {COPY.fixturesPage.upcoming}
        </button>
        <button
          type="button"
          className="filter"
          role="tab"
          aria-selected={showingResults}
          onClick={() => setQuery({ view: LINKS.slugs.results })}
        >
          {COPY.fixturesPage.results}
        </button>
      </div>
      <div className="filters" role="group" aria-label={COPY.fixtures.filterLabel}>
        {FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className="filter"
            aria-pressed={selected === filter.id}
            onClick={() => setQuery({ section: filter.id })}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        <Board
          status={status}
          fixtures={showingResults ? recentResults(source, now) : thisWeekFixtures(source, now)}
          showSection={selected === LINKS.slugs.all}
          empty={showingResults ? COPY.fixturesPage.emptyResults : COPY.fixturesPage.emptyUpcoming}
        />
      </div>
    </div>
  );
}
