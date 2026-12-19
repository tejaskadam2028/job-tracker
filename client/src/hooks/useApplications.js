import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

/** Owns server state: the list, stats, filters, loading and error. */
export function useApplications() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ status: '', search: '', sort: '-appliedDate' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const [list, s] = await Promise.all([api.list(params), api.stats()]);
      setItems(list.data);
      setStats(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Debounce so typing in the search box doesn't fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const save = async (data, id) => {
    id ? await api.update(id, data) : await api.create(data); // errors bubble to the form
    await load();
  };
  const changeStatus = async (id, status) => {
    try { await api.setStatus(id, status); await load(); } catch (e) { setError(e.message); }
  };
  const remove = async (id) => {
    try { await api.remove(id); await load(); } catch (e) { setError(e.message); }
  };

  return { items, stats, filters, setFilters, loading, error, save, changeStatus, remove };
}
