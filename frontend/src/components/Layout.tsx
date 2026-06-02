import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ReactNode } from 'react';
import { profileImageUrl } from '../utils/imageUrl';

interface LayoutProps {
  children: ReactNode;
  title: string;
  nav?: { label: string; to: string }[];
}

export function Layout({ children, title, nav = [] }: LayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const img = profileImageUrl(user?.profilePictureUrl);

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">UMS</span>
          <span>User Management</span>
        </div>
        <nav className="sidebar-nav">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`nav-link ${location.pathname === item.to ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-mini">
            {img ? (
              <img src={img} alt="" className="avatar-sm" />
            ) : (
              <div className="avatar-sm placeholder">{user?.fullName?.[0]}</div>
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
          <h1>{title}</h1>
        </header>
        {children}
      </main>
    </div>
  );
}
