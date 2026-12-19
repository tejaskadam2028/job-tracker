import { useState } from 'react';
import { useApplications } from '../hooks/useApplications.js';
import { useAuth } from '../hooks/AuthContext.jsx';
import StatsBar from './StatsBar.jsx';
import Filters from './Filters.jsx';
import ApplicationForm from './ApplicationForm.jsx';
import ApplicationList from './ApplicationList.jsx';

export default function Tracker() {
  const { user, logout } = useAuth();
  const { items, stats, filters, setFilters, loading, error, save, changeStatus, remove } = useApplications();
  const [editing, setEditing] = useState(null);

  const handleSave = async (data, id) => {
    await save(data, id);
    setEditing(null);
  };

  return (
    <main className="container">
      <header className="topbar">
        <div>
          <h1>Job Application Tracker</h1>
          <p className="muted">Keep every application, status and note in one place.</p>
        </div>
        <div className="user">
          <span className="muted">{user.name}</span>
          <button className="ghost" onClick={logout}>Log out</button>
        </div>
      </header>

      <StatsBar stats={stats} />
      {error && <p className="error" role="alert">{error}</p>}

      <ApplicationForm editing={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
      <Filters filters={filters} onChange={setFilters} />
      <ApplicationList
        items={items}
        loading={loading}
        onEdit={(a) => { setEditing(a); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        onDelete={remove}
        onStatus={changeStatus}
      />
    </main>
  );
}
