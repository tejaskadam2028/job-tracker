import { useState } from 'react';
import { useApplications } from '../hooks/useApplications.js';
import { useAuth } from '../hooks/AuthContext.jsx';
import Shell from './Shell.jsx';
import Modal from './Modal.jsx';
import { PlusIcon } from './icons.jsx';
import StatsBar from './StatsBar.jsx';
import Filters from './Filters.jsx';
import ApplicationForm from './ApplicationForm.jsx';
import ApplicationList from './ApplicationList.jsx';

const VIEW_TITLES = {
  dashboard: 'Dashboard',
  applications: 'Applications',
};

/** Signed-in area: stats + list on the page, add/edit form in a modal dialog. */
export default function Tracker() {
  const { user, logout } = useAuth();
  const { items, stats, filters, setFilters, loading, error, save, changeStatus, remove } = useApplications();
  const [view, setView] = useState('dashboard');
  // null = closed, 'new' = adding, application object = editing
  const [dialog, setDialog] = useState(null);

  const handleSave = async (data, id) => {
    await save(data, id);
    setDialog(null);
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
      <div className="page-actions">
        <button onClick={() => setDialog('new')}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <PlusIcon /> Add application
          </span>
        </button>
      </div>

      <StatsBar stats={stats} onStatusPick={(s) => setFilters({ ...filters, status: filters.status === s ? '' : s })} />
      {error && <p className="error" role="alert">{error}</p>}

      {view === 'applications' && <Filters filters={filters} onChange={setFilters} />}

      <ApplicationList
        items={view === 'dashboard' ? items.slice(0, 5) : items}
        loading={loading}
        onEdit={(a) => setDialog(a)}
        onDelete={remove}
        onStatus={changeStatus}
      />

      {dialog && (
        <Modal title={dialog === 'new' ? 'Add application' : 'Edit application'} onClose={() => setDialog(null)}>
          <ApplicationForm
            editing={dialog === 'new' ? null : dialog}
            onSave={handleSave}
            onCancel={() => setDialog(null)}
          />
        </Modal>
      )}
    </Shell>
  );
}
