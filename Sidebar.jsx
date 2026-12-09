import {
  Activity,
  HeartPulse,
  LogOut,
} from 'lucide-react'

function Sidebar({ navigationItems = [], activeView, onNavigate, waitingCount, roleLabel, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <HeartPulse size={22} strokeWidth={2.2} />
        </div>
        <div>
          <div className="brand-name">
            MediDesk <span>AI</span>
          </div>
          <div className="brand-caption">Intelligent care workspace</div>
        </div>
      </div>

      <div className="side-section-label">Workspace</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navigationItems.map(({ id, path, label, icon: Icon, showWaitingCount }) => (
          <button
            className={`nav-link ${activeView === id ? 'active' : ''}`}
            key={id}
            type="button"
            onClick={() => onNavigate(path)}
            aria-current={activeView === id ? 'page' : undefined}
          >
            <Icon size={17} />
            <span className="nav-link-label">{label}</span>
            {showWaitingCount && waitingCount > 0 && (
              <span className="nav-count" aria-label={`${waitingCount} patients waiting`}>
                {waitingCount}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-spacer" />
      <div className="clinic-card">
        <div className="clinic-card-heading">
          <span className="clinic-status-dot" />
          <Activity size={13} />
          Local workspace
        </div>
        <p>Patient records are saved on this device and available while offline.</p>
      </div>
      <div className="sidebar-user">
        <div className="avatar">MD</div>
        <div>
          <div className="sidebar-user-name">MediDesk Clinic</div>
          <div className="sidebar-user-role">{roleLabel}</div>
        </div>
      </div>
      <button className="sidebar-logout" type="button" onClick={onLogout}>
        <LogOut size={15} />
        Logout
      </button>
    </aside>
  )
}

export default Sidebar
