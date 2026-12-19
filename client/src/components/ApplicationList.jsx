import { STATUSES } from '../api/client.js';

const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

// Today is due if the follow-up date is today or earlier.
const todayStr = () => new Date().toLocaleDateString('en-CA');
const isDue = (a) =>
  Boolean(a.followUpDate) &&
  a.followUpDate.slice(0, 10) <= todayStr() &&
  a.status !== 'Offer' && a.status !== 'Rejected';

export default function ApplicationList({ items, loading, onEdit, onDelete, onStatus }) {
  if (loading && !items.length) return <p className="loading">Loading…</p>;
  if (!items.length) return <p className="muted">No applications found. Add your first one!</p>;

  return (
    <ul className="list">
      {items.map((a) => (
        <li key={a._id} className="card item">
          <div className="item-main">
            <h3>{a.company} <span className="role">· {a.role}</span></h3>
            <p className="muted">
              {fmt(a.appliedDate)}{a.location && ` · ${a.location}`}{a.jobUrl && <> · <a href={a.jobUrl} target="_blank" rel="noreferrer">Job post</a></>}
            </p>
            {a.followUpDate && <p className={`muted ${isDue(a) ? 'followup-due' : ''}`}>{fmt(a.followUpDate)} · Follow-up</p>}
            {a.notes && <p className="notes">{a.notes}</p>}
          </div>
          <div className="item-side">
            <select className={`badge s-${a.status.replace(/\s/g, '')}`} value={a.status}
                    onChange={(e) => onStatus(a._id, e.target.value)} aria-label="Change status">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <div className="actions">
              <button className="ghost" onClick={() => onEdit(a)}>Edit</button>
              <button className="danger" onClick={() => window.confirm(`Delete ${a.company}?`) && onDelete(a._id)}>Delete</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
