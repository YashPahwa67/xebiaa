import { FormEvent, useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as studentApi from '../api/studentApi';
import { User } from '../types';
import { profileImageUrl } from '../utils/imageUrl';
import { FileDropzone } from '../components/FileDropzone';
import { PasswordStrength } from '../components/PasswordStrength';

export function StudentDashboard() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState<User | null>(user);
  const [tab, setTab] = useState<'view' | 'edit' | 'password'>('view');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: '', contactNumber: '' });
  const [picture, setPicture] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);

  useEffect(() => {
    studentApi
      .getProfile()
      .then((p) => {
        setProfile(p);
        setEditForm({ fullName: p.fullName, contactNumber: p.contactNumber });
        setPreview(profileImageUrl(p.profilePictureUrl) || null);
        setUser(p);
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [setUser]);

  const handleFile = (file: File | null) => {
    setPicture(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('fullName', editForm.fullName);
      fd.append('contactNumber', editForm.contactNumber);
      if (picture) fd.append('profilePicture', picture);
      const updated = await studentApi.updateProfile(fd);
      setProfile(updated);
      setUser(updated);
      setPreview(profileImageUrl(updated.profilePictureUrl) || null);
      toast.success('Profile updated successfully');
      setTab('view');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSaving(true);
    try {
      await studentApi.changePassword(pwdForm);
      toast.success('Password changed successfully');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Password change failed');
    } finally {
      setSaving(false);
    }
  };

  const img = profileImageUrl(profile?.profilePictureUrl);

  if (loading) {
    return (
      <Layout title="Student Dashboard" nav={[{ label: 'My Profile', to: '/student' }]}>
        <div className="profile-card">
          <div className="skeleton skeleton-circle" style={{ width: 96, height: 96 }} />
          <div className="skeleton skeleton-line w-60" style={{ marginTop: 16 }} />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Student Dashboard" nav={[{ label: 'My Profile', to: '/student' }]}>
      <div className="tabs">
        {(['view', 'edit', 'password'] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={tab === t ? 'active' : ''}
            onClick={() => setTab(t)}
          >
            {t === 'view' ? '👤 View Profile' : t === 'edit' ? '✏️ Update Profile' : '🔒 Change Password'}
          </button>
        ))}
      </div>

      <div className={`tab-panel ${tab === 'view' ? 'tab-panel-active' : ''}`}>
        {tab === 'view' && profile && (
          <div className="profile-card">
            <div className="profile-header">
              {img ? (
                <img src={img} alt="" className="avatar-lg" />
              ) : (
                <div className="avatar-lg placeholder">{profile.fullName[0]}</div>
              )}
              <div>
                <h2>{profile.fullName}</h2>
                <span className="role-badge student">{profile.role}</span>
              </div>
            </div>
            <div className="detail-grid">
              <div className="detail-item detail-item-interactive">
                <label>Email</label>
                <span>{profile.email}</span>
              </div>
              <div className="detail-item detail-item-interactive">
                <label>Contact Number</label>
                <span>{profile.contactNumber}</span>
              </div>
              <div className="detail-item detail-item-interactive">
                <label>Status</label>
                <span className={`status-pill ${profile.status.toLowerCase()}`}>{profile.status}</span>
              </div>
              <div className="detail-item detail-item-interactive">
                <label>Member Since</label>
                <span>{new Date(profile.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="detail-item detail-item-interactive">
                <label>Last Updated</label>
                <span>{new Date(profile.updatedAt).toLocaleString()}</span>
              </div>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setTab('edit')}>
              Edit profile →
            </button>
          </div>
        )}
      </div>

      {tab === 'edit' && (
        <form onSubmit={handleUpdate} className="card form-card tab-panel-active">
          <FileDropzone
            onFile={handleFile}
            preview={preview}
            label="Update profile picture"
          />
          <div className="form-group">
            <label>Full Name</label>
            <input
              value={editForm.fullName}
              onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Contact Number</label>
            <input
              value={editForm.contactNumber}
              onChange={(e) => setEditForm({ ...editForm, contactNumber: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? (
              <>
                <span className="btn-spinner" /> Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </button>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={handlePassword} className="card form-card tab-panel-active">
          <div className="form-group password-wrap">
            <label>Current Password</label>
            <input
              type={showCurrentPwd ? 'text' : 'password'}
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowCurrentPwd((s) => !s)}
            >
              {showCurrentPwd ? '🙈' : '👁'}
            </button>
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
              required
              minLength={8}
            />
            <PasswordStrength password={pwdForm.newPassword} />
          </div>
          <div className="form-group">
            <label>Confirm New Password</label>
            <input
              type="password"
              value={pwdForm.confirmPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? (
              <>
                <span className="btn-spinner" /> Updating...
              </>
            ) : (
              'Change Password'
            )}
          </button>
        </form>
      )}
    </Layout>
  );
}
