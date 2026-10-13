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
  const now = new Date();
  const source = selected === LINKS.slugs.all ? fixtures : fixturesFor(fixtures, selected);

  return (
    <div className="wrap page">
      <h1>{COPY.fixturesPage.title}</h1>
      <p className="lede">{COPY.fixturesPage.lede}</p>
      {policy ? <p className="unconfirmed">{policy}</p> : null}
      <div className="filters" role="group" aria-label={COPY.fixtures.filterLabel}>
        {FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className="filter"
            aria-pressed={selected === filter.id}
            onClick={() => {
              if (filter.id === LINKS.slugs.all) setParams({});
              else setParams({ [LINKS.slugs.section]: filter.id });
            }}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <h2 className="block-title block-follow">{COPY.fixturesPage.upcoming}</h2>
      <Board
        status={status}
        fixtures={thisWeekFixtures(source, now)}
        showSection={selected === LINKS.slugs.all}
        empty={COPY.fixturesPage.emptyUpcoming}
      />

      <h2 className="block-title block-follow">{COPY.fixturesPage.results}</h2>
      <Board
        status={status}
        fixtures={recentResults(source, now)}
        showSection={selected === LINKS.slugs.all}
        empty={COPY.fixturesPage.emptyResults}
      />
    </div>
  );
}
