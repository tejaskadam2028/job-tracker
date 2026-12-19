import { STATUSES } from '../api/client.js';

// Left accent color per status card.
const ACCENTS = {
  Total: 'var(--indigo-500)',
  Wishlist: 'var(--slate-400)',
  Applied: 'var(--info)',
  'Online Assessment': 'var(--warning)',
  Interview: 'var(--indigo-600)',
  Offer: 'var(--success)',
  Rejected: 'var(--danger)',
};

export default function StatsBar({ stats, onStatusPick, selectedStatus }) {
  if (!stats) return null;

  const entries = [['Total', stats.total], ...STATUSES.map((s) => [s, stats.byStatus[s]])];
  const clickable = typeof onStatusPick === 'function';

  return (
    <section className="stats">
      {entries.map(([s, count]) => {
        const selectable = clickable && s !== 'Total';
        return (
          <button
            type="button"
            key={s}
            className={`stat ${selectable ? 'clickable' : ''} ${selectedStatus === s ? 'selected' : ''}`}
            style={{ '--accent': ACCENTS[s], textAlign: 'left' }}
            onClick={selectable ? () => onStatusPick(s) : undefined}
            disabled={!selectable}
            aria-pressed={selectedStatus === s}
          >
            <strong>{count}</strong>
            <span>{s}</span>
          </button>
        );
      })}
    </section>
  );
}
