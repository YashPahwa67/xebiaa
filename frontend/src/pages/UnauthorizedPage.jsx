import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <section className="auth-aside" aria-label="Access status">
          <div>
            <span className="auth-brand-mark">U</span>
            <h2>Permission required.</h2>
            <p>This workspace keeps admin and student surfaces separated for safer access control.</p>
          </div>
        </section>

        <div className="auth-card text-center">
          <div className="error-code shake">403</div>
          <h1>Access Denied</h1>
          <p>You do not have permission to access this page.</p>
          <Link
            to={user?.role === 'ADMIN' ? '/admin' : user ? '/student' : '/login'}
            className="btn btn-primary"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
