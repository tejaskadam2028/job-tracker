import { STATUSES } from '../api/client.js';

export default function StatsBar({ stats }) {
  if (!stats) return null;
  return (
    <section className="stats">
      <div className="stat"><strong>{stats.total}</strong><span>Total</span></div>
      {STATUSES.map((s) => (
        <div className="stat" key={s}><strong>{stats.byStatus[s]}</strong><span>{s}</span></div>
      ))}
    </section>
  );
}
