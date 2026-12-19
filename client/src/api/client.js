const BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'jt_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Called when the server rejects our token (expired/invalid) so the UI can log out.
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

/** Thin fetch wrapper: JSON in/out, adds the JWT, throws Error with .details on non-2xx. */
async function request(path, options = {}) {
  const token = tokenStore.get();
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized(); // stale token -> back to login
    const err = new Error(body.message || 'Request failed');
    err.details = body.errors || {};
    throw err;
  }
  return body;
}

export const api = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me'),
  list: (params) => request(`/applications?${new URLSearchParams(params)}`),
  stats: () => request('/applications/stats'),
  create: (data) => request('/applications', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  setStatus: (id, status) => request(`/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  remove: (id) => request(`/applications/${id}`, { method: 'DELETE' }),
};

export const STATUSES = ['Wishlist', 'Applied', 'Online Assessment', 'Interview', 'Offer', 'Rejected'];
