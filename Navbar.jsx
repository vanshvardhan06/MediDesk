import { useEffect, useState } from 'react'
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Clock3,
  LogOut,
  UserRound,
  Users,
} from 'lucide-react'

function Navbar({ patients, waitingCount, roleLabel, onLogout }) {
  const [now, setNow] = useState(() => new Date())
  const [isOnline, setIsOnline] = useState(() => navigator.onLine)
  const [openMenu, setOpenMenu] = useState(null)

  useEffect(() => {
    const timerId = window.setInterval(() => setNow(new Date()), 1000)
    const updateOnlineStatus = () => setIsOnline(navigator.onLine)

    window.addEventListener('online', updateOnlineStatus)
    window.addEventListener('offline', updateOnlineStatus)

    return () => {
      window.clearInterval(timerId)
      window.removeEventListener('online', updateOnlineStatus)
      window.removeEventListener('offline', updateOnlineStatus)
    }
  }, [])

  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(now)
  const timeLabel = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(now)

  return (
    <header className="topbar">
      <div className="topbar-left">
        <CalendarDays size={17} />
        <div>
          <div className="top-date">{dateLabel}</div>
          <div className="top-time">
            <Clock3 size={11} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            {timeLabel}
          </div>
        </div>
      </div>

      <div className="topbar-right">
        <div className="top-stat">
          <Users className="top-stat-icon" size={15} />
          <span className="top-stat-label">Patients</span>
          <strong>{patients.length}</strong>
        </div>
        <div className="top-stat">
          <span className="status-dot" />
          <span className="top-stat-label">Waiting</span>
          <strong>{waitingCount}</strong>
        </div>
        <span className="topbar-divider" />
        <span className="navbar-role">{roleLabel}</span>
        <div className={`online-indicator ${isOnline ? '' : 'offline'}`} role="status">
          <span className="status-dot" />
          {isOnline ? 'Online' : 'Offline'}
        </div>
        <div className="topbar-menu-wrap">
          <button
            className="top-icon-button"
            type="button"
            aria-label="Notifications"
            aria-expanded={openMenu === 'notifications'}
            onClick={() =>
              setOpenMenu((currentMenu) =>
                currentMenu === 'notifications' ? null : 'notifications',
              )
            }
          >
            <Bell size={17} />
            {waitingCount > 0 && <span className="notification-dot" />}
          </button>
          {openMenu === 'notifications' && (
            <div className="topbar-popover notification-popover" role="status">
              <strong>Clinic notifications</strong>
              <p>
                {waitingCount > 0
                  ? `${waitingCount} patient${waitingCount === 1 ? '' : 's'} currently waiting.`
                  : 'No new notifications.'}
              </p>
            </div>
          )}
        </div>
        <div className="topbar-menu-wrap">
          <button
            className="profile-trigger"
            type="button"
            aria-label="Open profile menu"
            aria-expanded={openMenu === 'profile'}
            onClick={() =>
              setOpenMenu((currentMenu) => (currentMenu === 'profile' ? null : 'profile'))
            }
          >
            <span className="profile-avatar">MD</span>
            <span className="profile-label">Clinic team</span>
            <ChevronDown size={14} />
          </button>
          {openMenu === 'profile' && (
            <div className="topbar-popover profile-popover">
              <strong>MediDesk Clinic</strong>
              <p>{roleLabel}</p>
              <span className="profile-menu-note">
                <UserRound size={12} /> Signed in locally
              </span>
              <button type="button" onClick={onLogout}>
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
