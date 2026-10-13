import type { TrainingGroup } from '../content/site';

export function TrainingGroups({ groups }: { groups: readonly TrainingGroup[] }) {
  if (groups.length === 0) return null;
  return (
    <ul className="side-grid">
      {groups.map((group) => (
        <li key={group.id} className="side-card">
          <h3>{group.name}</h3>
          <p>{group.line}</p>
        </li>
      ))}
    </ul>
  );
}
