import { STATUSES } from '../api/client.js';

const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function ApplicationList({ items, loading, onEdit, onDelete, onStatus }) {
  if (loading && !items.length) return <p className="muted">Loading…</p>;
  if (!items.length) return <p className="muted">No applications found. Add your first one!</p>;

  return (
    <ul className="list">
      {items.map((a) => (
        <li key={a._id} className="card item">
          <div className="item-main">
            <h3>{a.company} <span className="role">· {a.role}</span></h3>
            <p className="muted">
              {fmt(a.appliedDate)}{a.location && ` · ${a.location}`}
              {a.jobUrl && <> · <a href={a.jobUrl} target="_blank" rel="noreferrer">Job post</a></>}
            </p>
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
