import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileImageUrl } from '../utils/imageUrl';
import { useIdleDetector } from '../hooks/useIdleDetector';

const WARNING_SECONDS = 30;

export function Layout({ children, title, nav = [] }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [idleWarning, setIdleWarning] = useState(false);
  const [countdown, setCountdown] = useState(WARNING_SECONDS);
  const countdownRef = useRef(null);

  const clearCountdown = () => {
    clearInterval(countdownRef.current);
    countdownRef.current = null;
  };

  const startCountdown = useCallback(() => {
    setCountdown(WARNING_SECONDS);
    clearCountdown();
    countdownRef.current = setInterval(() => {
      setCountdown((n) => {
        if (n <= 1) { clearCountdown(); return 0; }
        return n - 1;
      });
    }, 1000);
  }, []);

  useIdleDetector({
    onWarning: () => {
      setIdleWarning(true);
      startCountdown();
    },
    onActive: () => {
      setIdleWarning(false);
      clearCountdown();
    },
    onIdle: async () => {
      setIdleWarning(false);
      clearCountdown();
      await logout();
      navigate('/login');
    },
  });

  useEffect(() => () => clearCountdown(), []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleStayActive = () => {
    setIdleWarning(false);
    clearCountdown();
    // Dispatching a mousemove resets the idle timer in useIdleDetector
    window.dispatchEvent(new Event('mousemove'));
  };

  const img = profileImageUrl(user?.profilePictureUrl);
  const initials = user?.fullName
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);

  return (
    <div className="layout">
      <div className="ambient-bg" aria-hidden="true" />
      <aside className="sidebar">
        <Link to="/" className="sidebar-brand" aria-label="User Management home">
          <span className="brand-icon">U</span>
          <span>
            <strong>User Management</strong>
            <small>Control plane</small>
          </span>
        </Link>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`nav-link ${location.pathname === item.to ? 'active' : ''}`}
            >
              <span className="nav-link-dot" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-mini">
            {img ? (
              <img src={img} alt="" className="avatar-sm" loading="lazy" />
            ) : (
              <div className="avatar-sm placeholder">{initials}</div>
            )}
            <div>
              <strong>{user?.fullName}</strong>
              <span className={`role-badge ${user?.role?.toLowerCase()}`}>{user?.role}</span>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="main-content page-enter">
        <header className="page-header">
          <div>
            <span className="eyebrow">Workspace</span>
            <h1>{title}</h1>
          </div>
          <div className="header-status" aria-label="System status">
            <span className="status-light" />
            Live
          </div>
        </header>
        {children}
      </main>

      {idleWarning && (
        <div className="idle-overlay" role="dialog" aria-modal="true" aria-label="Inactivity warning">
          <div className="idle-modal">
            <div className="idle-icon" aria-hidden="true">⏱</div>
            <h2 className="idle-title">Are you still there?</h2>
            <p className="idle-body">
              No activity detected. You'll be signed out and marked{' '}
              <strong>Inactive</strong> in{' '}
              <span className="idle-countdown">{countdown}</span>s.
            </p>
            <div className="idle-actions">
              <button className="btn btn-primary" onClick={handleStayActive}>
                I'm still here
              </button>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Sign out now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
