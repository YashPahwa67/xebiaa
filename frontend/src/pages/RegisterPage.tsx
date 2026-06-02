import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/authApi';
import { useToast } from '../context/ToastContext';
import { FileDropzone } from '../components/FileDropzone';
import { PasswordStrength } from '../components/PasswordStrength';
import { InteractiveInput } from '../components/InteractiveInput';

export function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    contactNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleFile = (file: File | null) => {
    setProfilePicture(file);
    if (file) setPreview(URL.createObjectURL(file));
    else setPreview(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!profilePicture) {
      toast.error('Profile picture is required');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('fullName', form.fullName);
      fd.append('email', form.email);
      fd.append('contactNumber', form.contactNumber);
      fd.append('password', form.password);
      fd.append('confirmPassword', form.confirmPassword);
      fd.append('profilePicture', profilePicture);

      await register(fd);
      toast.success('Registration successful! Please sign in.');
      navigate('/login');
    } catch (err: unknown) {
      const res = (err as { response?: { data?: { message?: string; errors?: { msg: string }[] } } })
        ?.response?.data;
      toast.error(res?.errors?.[0]?.msg || res?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-header">
          <h1>Student Registration</h1>
          <p>Create your account — drag & drop your photo below</p>
        </div>
        <form onSubmit={handleSubmit} className="form">
          <div className="form-row">
            <InteractiveInput
              id="fullName"
              label="Full Name"
              icon="👤"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
            <InteractiveInput
              id="email"
              label="Email Address"
              type="email"
              icon="✉️"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <InteractiveInput
            id="contact"
            label="Contact Number"
            icon="📱"
            value={form.contactNumber}
            onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
            required
          />

          <FileDropzone onFile={handleFile} preview={preview} required />

          <div className="form-row">
            <div>
              <div className="interactive-input filled">
                <span className="input-icon">🔒</span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={8}
                  placeholder=" "
                />
                <label htmlFor="password">Password</label>
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((s) => !s)}
                  tabIndex={-1}
                >
                  {showPassword ? '🙈' : '👁'}
                </button>
              </div>
              <PasswordStrength password={form.password} />
            </div>
            <InteractiveInput
              id="confirm"
              label="Confirm Password"
              type="password"
              icon="🔒"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? (
              <>
                <span className="btn-spinner" /> Creating account...
              </>
            ) : (
              'Register'
            )}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
