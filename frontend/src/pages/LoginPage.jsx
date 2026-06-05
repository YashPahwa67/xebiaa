import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { InteractiveInput } from '../components/InteractiveInput';

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.fullName}!`);
      navigate(user.role === 'ADMIN' ? '/admin' : '/student');
    } catch (err) {
      const msg = err?.response?.data?.message;
      toast.error(msg || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <section className="auth-aside" aria-label="Product overview">
          <div>
            <span className="auth-brand-mark">U</span>
            <h2>Elegant access control.</h2>
            <p>
              A focused workspace for managing identities, student profiles, approvals, and audit-ready
              admin operations.
            </p>
          </div>
          <div className="auth-stat-grid" aria-label="Platform highlights">
            <div className="auth-stat">
              <strong>24/7</strong>
              <span>Live access</span>
            </div>
            <div className="auth-stat">
              <strong>60fps</strong>
              <span>Responsive UI</span>
            </div>
            <div className="auth-stat">
              <strong>WCAG</strong>
              <span>Friendly focus</span>
            </div>
          </div>
        </section>

        <div className="auth-card">
          <div className="auth-header">
            <h1>Welcome back</h1>
            <p>Sign in to continue to your workspace.</p>
          </div>
          <form onSubmit={handleSubmit} className="form">
            <InteractiveInput
              id="email"
              label="Email Address"
              type="email"
              icon="@"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <div className="interactive-input focused filled">
              <span className="input-icon">#</span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder=" "
              />
              <label htmlFor="password">Password</label>
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((s) => !s)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'View'}
              </button>
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? (
                <>
                  <span className="btn-spinner" /> Signing in
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>
          <p className="auth-footer">
            Don&apos;t have an account? <Link to="/register">Register as Student</Link>
          </p>
          <p className="auth-hint">
            Admin demo: <strong>admin@ums.local</strong> / <strong>Admin@123</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
