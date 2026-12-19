import { STATUSES } from '../api/client.js';

export default function Filters({ filters, onChange }) {
  const set = (k) => (e) => onChange({ ...filters, [k]: e.target.value });
  return (
    <div className="filters">
      <input placeholder="Search company or role…" value={filters.search} onChange={set('search')} aria-label="Search" />
      <select value={filters.status} onChange={set('status')} aria-label="Filter by status">
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <select value={filters.sort} onChange={set('sort')} aria-label="Sort">
        <option value="-appliedDate">Newest first</option>
        <option value="appliedDate">Oldest first</option>
        <option value="company">Company A–Z</option>
      </select>
    </div>
  );
}
