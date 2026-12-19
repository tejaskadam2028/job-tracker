import { useEffect, useState } from 'react';
import { BrandLockup, BriefcaseIcon, LayoutIcon, LogoutIcon } from './icons.jsx';

const COLLAPSE_KEY = 'jt_sidebar_collapsed';

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

/**
 * Application shell: collapsible dark sidebar (Dashboard / Applications),
 * topbar with page title, and the user chip with logout. On small screens the
 * sidebar becomes a slide-over drawer opened from the topbar menu button.
 */
export default function Shell({ user, onLogout, view, onNavigate, title, subtitle, children }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0');
  }, [collapsed]);

  // Close the mobile drawer when the viewport grows past the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 901px)');
    const onChange = () => mq.matches && setMobileOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const navigate = (v) => {
    onNavigate(v);
    setMobileOpen(false);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutIcon /> },
    { id: 'applications', label: 'Applications', icon: <BriefcaseIcon /> },
  ];

  return (
    <div className="shell">
      {mobileOpen && <button className="backdrop" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <BrandLockup />
        </div>

        <nav className="sidebar-nav" aria-label="Main">
          <span className="nav-section">Menu</span>
          {navItems.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${view === n.id ? 'active' : ''}`}
              onClick={() => navigate(n.id)}
              aria-current={view === n.id ? 'page' : undefined}
            >
              {n.icon}
              <span className="nav-label">{n.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <span className="avatar">{initials(user.name)}</span>
            <span className="who">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </span>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            <LogoutIcon />
            <span className="nav-label">Log out</span>
          </button>
        </div>

        <button
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      </aside>

      <div className="shell-main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div>
            <h1 className="topbar-title">{title}</h1>
            {subtitle && <p className="muted topbar-sub">{subtitle}</p>}
          </div>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}
