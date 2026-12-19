import { STATUSES } from '../api/client.js';
import { PencilIcon, TrashIcon, ExternalIcon, CalendarIcon } from './icons.jsx';

const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

// Today is due if the follow-up date is today or earlier.
const todayStr = () => new Date().toLocaleDateString('en-CA');
const isDue = (a) =>
  Boolean(a.followUpDate) &&
  a.followUpDate.slice(0, 10) <= todayStr() &&
  a.status !== 'Offer' && a.status !== 'Rejected';

const monogram = (company) =>
  company.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

function SkeletonCard() {
  return (
    <li className="card item skeleton-item" aria-hidden="true">
      <div className="item-main">
        <div className="item-head">
          <div className="mono-avatar skeleton" />
          <div style={{ flex: 1 }}>
            <div className="skeleton sk-line" style={{ width: '55%' }} />
            <div className="skeleton sk-line" style={{ width: '35%' }} />
          </div>
        </div>
        <div className="skeleton sk-line" style={{ width: '70%', marginTop: 12 }} />
      </div>
      <div className="item-side">
        <div className="skeleton sk-pill" />
        <div className="skeleton sk-line" style={{ width: 90 }} />
      </div>
    </li>
  );
}

function EmptyState({ filtered, onAdd }) {
  return (
    <div className="empty-state">
      <span className="mono-avatar" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        </svg>
      </span>
      <h3>{filtered ? 'No matches found' : 'Track your first application'}</h3>
      <p className="muted">
        {filtered
          ? 'Try a different search term or clear the status filter.'
          : 'Keep every application, status and follow-up in one place. Start by adding a job you applied to.'}
      </p>
      {!filtered && (
        <button onClick={onAdd} style={{ marginTop: 12 }}>Add application</button>
      )}
    </div>
  );
}

export default function ApplicationList({ items, loading, onEdit, onDelete, onStatus, onAdd, filtered }) {
  if (loading && !items.length) {
    return (
      <ul className="list">
        <SkeletonCard /><SkeletonCard /><SkeletonCard />
      </ul>
    );
  }
  if (!items.length) return <EmptyState filtered={filtered} onAdd={onAdd} />;

  return (
    <ul className="list">
      {items.map((a) => (
        <li key={a._id} className="card item">
          <div className="item-main">
            <div className="item-head">
              <span className="mono-avatar" aria-hidden="true">{monogram(a.company)}</span>
              <div>
                <h3>{a.company} <span className="role">· {a.role}</span></h3>
                <p className="muted">
                  {fmt(a.appliedDate)}{a.location && ` · ${a.location}`}
                  {a.jobUrl && <> · <a href={a.jobUrl} target="_blank" rel="noreferrer" className="job-link">Job post <ExternalIcon /></a></>}
                </p>
              </div>
            </div>
            {a.followUpDate && (
              <p className={`muted followup ${isDue(a) ? 'followup-due' : ''}`}>
                <CalendarIcon /> {fmt(a.followUpDate)} · Follow-up
                {isDue(a) && <span className="due-badge">Due</span>}
              </p>
            )}
            {a.notes && <p className="notes">{a.notes}</p>}
          </div>
          <div className="item-side">
            <select className={`badge s-${a.status.replace(/\s/g, '')}`} value={a.status}
                    onChange={(e) => onStatus(a._id, e.target.value)} aria-label="Change status">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <div className="actions">
              <button className="ghost icon-btn" onClick={() => onEdit(a)} aria-label={`Edit ${a.company} application`}>
                <PencilIcon /> Edit
              </button>
              <button className="danger icon-btn" onClick={() => onDelete(a)} aria-label={`Delete ${a.company} application`}>
                <TrashIcon /> Delete
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
