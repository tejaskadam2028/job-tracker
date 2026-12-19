import { useState } from 'react';
import { useApplications } from '../hooks/useApplications.js';
import { useAuth } from '../hooks/AuthContext.jsx';
import { useToast } from './ToastProvider.jsx';
import Shell from './Shell.jsx';
import Modal from './Modal.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { PlusIcon } from './icons.jsx';
import StatsBar from './StatsBar.jsx';
import Filters from './Filters.jsx';
import ApplicationForm from './ApplicationForm.jsx';
import ApplicationList from './ApplicationList.jsx';

const VIEW_TITLES = {
  dashboard: 'Dashboard',
  applications: 'Applications',
};

/** Signed-in area: stats + list on the page, add/edit in a modal, delete behind a confirm dialog. */
export default function Tracker() {
  const { user, logout } = useAuth();
  const { items, stats, filters, setFilters, loading, error, save, changeStatus, remove } = useApplications();
  const toast = useToast();
  const [view, setView] = useState('dashboard');
  // null = closed, 'new' = adding, application object = editing
  const [dialog, setDialog] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (data, id) => {
    try {
      await save(data, id);
      toast(id ? 'Application updated' : 'Application added', 'success');
      setDialog(null);
    } catch (e) {
      toast(e.message, 'error');
      throw e; // let the form show field errors
    }
  };

  const handleStatus = async (id, status) => {
    const prev = items.find((i) => i._id === id);
    try {
      await changeStatus(id, status);
      toast(`Status changed to ${status}`, 'success');
    } catch (e) {
      toast(e.message, 'error');
    }
    return prev;
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await remove(toDelete._id);
      toast(`${toDelete.company} deleted`, 'success');
      setToDelete(null);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setDeleting(false);
    }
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
        onDelete={setToDelete}
        onStatus={handleStatus}
        onAdd={() => setDialog('new')}
        filtered={Boolean(filters.status || filters.search)}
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

      {toDelete && (
        <ConfirmDialog
          title="Delete application?"
          message={`${toDelete.company} — ${toDelete.role} will be permanently removed. This cannot be undone.`}
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </Shell>
  );
}
