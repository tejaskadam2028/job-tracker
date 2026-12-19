import { useState } from 'react';
import { useApplications } from '../hooks/useApplications.js';
import { useAuth } from '../hooks/AuthContext.jsx';
import Shell from './Shell.jsx';
import StatsBar from './StatsBar.jsx';
import Filters from './Filters.jsx';
import ApplicationForm from './ApplicationForm.jsx';
import ApplicationList from './ApplicationList.jsx';

const VIEW_TITLES = {
  dashboard: 'Dashboard',
  applications: 'Applications',
};

/**
 * Signed-in area. View switching is purely presentational for now: Dashboard
 * hides the form and filters, Applications shows the full working set.
 */
export default function Tracker() {
  const { user, logout } = useAuth();
  const { items, stats, filters, setFilters, loading, error, save, changeStatus, remove } = useApplications();
  const [editing, setEditing] = useState(null);
  const [view, setView] = useState('dashboard');

  const handleSave = async (data, id) => {
    await save(data, id);
    setEditing(null);
  };

  return (
    <Shell
      user={user}
      onLogout={logout}
      view={view}
      onNavigate={setView}
      title={VIEW_TITLES[view]}
      subtitle={`${items.length} tracked application${items.length === 1 ? '' : 's'}`}
    >
      {view === 'dashboard' ? (
        <>
          <StatsBar stats={stats} onStatusPick={(s) => { setView('applications'); setFilters({ ...filters, status: filters.status === s ? '' : s }); }} />
          {error && <p className="error" role="alert">{error}</p>}
          <ApplicationList
            items={items.slice(0, 5)}
            loading={loading}
            onEdit={(a) => { setView('applications'); setEditing(a); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            onDelete={remove}
            onStatus={changeStatus}
          />
        </>
      ) : (
        <>
          <StatsBar stats={stats} onStatusPick={(s) => setFilters({ ...filters, status: filters.status === s ? '' : s })} />
          {error && <p className="error" role="alert">{error}</p>}
          <ApplicationForm editing={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
          <Filters filters={filters} onChange={setFilters} />
          <ApplicationList
            items={items}
            loading={loading}
            onEdit={setEditing}
            onDelete={remove}
            onStatus={changeStatus}
          />
        </>
      )}
    </Shell>
  );
}
