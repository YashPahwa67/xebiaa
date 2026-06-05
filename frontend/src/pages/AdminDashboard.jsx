import { useCallback, useEffect, useMemo, useState } from 'react';
import { Layout } from '../components/Layout';
import * as adminApi from '../api/adminApi';
import { profileImageUrl } from '../utils/imageUrl';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { MetricCard } from '../components/MetricCard';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TableSkeleton } from '../components/TableSkeleton';
import { ActionMenu } from '../components/ActionMenu';
import { StatusToggle } from '../components/StatusToggle';

export function AdminDashboard() {
  const toast = useToast();
  const [metrics, setMetrics] = useState(null);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [draftFilters, setDraftFilters] = useState({
    searchName: '',
    searchEmail: '',
    role: '',
    status: '',
    registrationFrom: '',
    registrationTo: '',
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [openMenuUserId, setOpenMenuUserId] = useState(null);

  const debouncedName = useDebounce(draftFilters.searchName, 450);
  const debouncedEmail = useDebounce(draftFilters.searchEmail, 450);

  const activeFilterChips = useMemo(() => {
    const chips = [];
    if (filters.searchName) chips.push({ key: 'searchName', label: `Name: ${filters.searchName}` });
    if (filters.searchEmail) chips.push({ key: 'searchEmail', label: `Email: ${filters.searchEmail}` });
    if (filters.role) chips.push({ key: 'role', label: `Role: ${filters.role}` });
    if (filters.status) chips.push({ key: 'status', label: `Status: ${filters.status}` });
    if (filters.registrationFrom) chips.push({ key: 'from', label: `From: ${filters.registrationFrom}` });
    if (filters.registrationTo) chips.push({ key: 'to', label: `To: ${filters.registrationTo}` });
    return chips;
  }, [filters]);

  useEffect(() => {
    setFilters((f) => ({
      ...f,
      searchName: debouncedName || undefined,
      searchEmail: debouncedEmail || undefined,
      page: 1,
    }));
  }, [debouncedName, debouncedEmail]);

  const loadMetrics = useCallback(() => {
    setMetricsLoading(true);
    adminApi.getMetrics().then(setMetrics).finally(() => setMetricsLoading(false));
  }, []);

  const loadUsers = useCallback(() => {
    setLoading(true);
    adminApi
      .getUsers(filters)
      .then((res) => {
        setUsers(res.data);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      })
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, [filters, toast]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    setOpenMenuUserId(null);
  }, [filters.page, filters.limit, filters.sortBy, filters.sortOrder]);

  const applyFilters = (e) => {
    e.preventDefault();
    setFilters((f) => ({
      ...f,
      role: draftFilters.role || undefined,
      status: draftFilters.status || undefined,
      registrationFrom: draftFilters.registrationFrom || undefined,
      registrationTo: draftFilters.registrationTo || undefined,
      page: 1,
    }));
  };

  const clearChip = (key) => {
    if (key === 'searchName') {
      setDraftFilters((d) => ({ ...d, searchName: '' }));
      setFilters((f) => ({ ...f, searchName: undefined, page: 1 }));
    } else if (key === 'searchEmail') {
      setDraftFilters((d) => ({ ...d, searchEmail: '' }));
      setFilters((f) => ({ ...f, searchEmail: undefined, page: 1 }));
    } else if (key === 'role') {
      setDraftFilters((d) => ({ ...d, role: '' }));
      setFilters((f) => ({ ...f, role: undefined, page: 1 }));
    } else if (key === 'status') {
      setDraftFilters((d) => ({ ...d, status: '' }));
      setFilters((f) => ({ ...f, status: undefined, page: 1 }));
    } else if (key === 'from') {
      setDraftFilters((d) => ({ ...d, registrationFrom: '' }));
      setFilters((f) => ({ ...f, registrationFrom: undefined, page: 1 }));
    } else if (key === 'to') {
      setDraftFilters((d) => ({ ...d, registrationTo: '' }));
      setFilters((f) => ({ ...f, registrationTo: undefined, page: 1 }));
    }
  };

  const clearAllFilters = () => {
    const blank = { searchName: '', searchEmail: '', role: '', status: '', registrationFrom: '', registrationTo: '' };
    setDraftFilters(blank);
    setFilters((f) => ({ ...f, searchName: undefined, searchEmail: undefined, role: undefined, status: undefined, registrationFrom: undefined, registrationTo: undefined, page: 1 }));
  };

  const handleSort = (field) => {
    setFilters((f) => ({
      ...f,
      sortBy: field,
      sortOrder: f.sortBy === field && f.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  };

  const runConfirm = async () => {
    if (!confirm) return;
    setConfirmLoading(true);
    try {
      if (confirm.type === 'delete') {
        await adminApi.deleteUser(confirm.user.userId);
        toast.success(`${confirm.user.fullName} deleted`);
      } else if (confirm.status) {
        await adminApi.updateUserStatus(confirm.user.userId, confirm.status);
        toast.success(
          `${confirm.user.fullName} ${confirm.status === 'ACTIVE' ? 'activated' : 'deactivated'}`
        );
      }
      setConfirm(null);
      loadUsers();
      loadMetrics();
    } catch (err) {
      const msg = err?.response?.data?.message;
      toast.error(msg || 'Action failed');
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await adminApi.exportUsers(filters);
      toast.success('Export downloaded');
    } catch {
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editUser) return;
    setSaving(true);
    try {
      await adminApi.updateUser(editUser.userId, {
        fullName: editUser.fullName,
        email: editUser.email,
        contactNumber: editUser.contactNumber,
        role: editUser.role,
      });
      toast.success('User updated');
      setEditUser(null);
      loadUsers();
    } catch (err) {
      const msg = err?.response?.data?.message;
      toast.error(msg || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const sortIcon = (field) => {
    if (filters.sortBy !== field) return '↕';
    return filters.sortOrder === 'asc' ? '↑' : '↓';
  };

  return (
    <Layout title="Admin Dashboard" nav={[{ label: 'Dashboard', to: '/admin' }]}>
      <section className="dashboard-hero">
        <div>
          <span className="eyebrow">Admin overview</span>
          <h2>Identity operations, beautifully composed.</h2>
          <p>
            Monitor registrations, review student status, and export clean user data from a
            high-signal control plane.
          </p>
          <div className="hero-kpis">
            <div className="hero-kpi">
              <strong>{metrics?.totalUsers ?? '...'}</strong>
              <span>Total users</span>
            </div>
            <div className="hero-kpi">
              <strong>{metrics?.activeUsers ?? '...'}</strong>
              <span>Active now</span>
            </div>
            <div className="hero-kpi">
              <strong>{metrics?.newRegistrations ?? '...'}</strong>
              <span>New in 30d</span>
            </div>
          </div>
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className={`btn btn-secondary ${exporting ? 'btn-loading' : ''}`}
            onClick={handleExport}
            disabled={exporting}
          >
            {exporting ? (
              <>
                <span className="btn-spinner" /> Exporting
              </>
            ) : (
              'Export CSV'
            )}
          </button>
        </div>
      </section>

      <div className="metrics-grid">
        <MetricCard label="Total Users" value={metrics?.totalUsers} icon="TU" loading={metricsLoading} />
        <MetricCard label="Active Users" value={metrics?.activeUsers} icon="AU" accent="green" loading={metricsLoading} />
        <MetricCard label="New Registrations (30d)" value={metrics?.newRegistrations} icon="30" accent="blue" loading={metricsLoading} />
        <MetricCard label="Students" value={metrics?.studentCount} icon="ST" accent="purple" loading={metricsLoading} />
      </div>

      <div className="card">
        <div className="card-header">
          <h2>User Management</h2>
          <button
            type="button"
            className={`btn btn-secondary ${exporting ? 'btn-loading' : ''}`}
            onClick={handleExport}
            disabled={exporting}
          >
            {exporting ? (
              <>
                <span className="btn-spinner" /> Exporting...
              </>
            ) : (
              'Export CSV'
            )}
          </button>
        </div>

        <div className="filter-toolbar">
          {/* Live search */}
          <div className="ftb-search">
            <div className="ftb-input-wrap">
              <svg className="ftb-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6"/>
                <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
              </svg>
              <input
                className="ftb-input"
                placeholder="Search name…"
                value={draftFilters.searchName}
                onChange={(e) => setDraftFilters({ ...draftFilters, searchName: e.target.value })}
              />
            </div>
            <div className="ftb-input-wrap">
              <svg className="ftb-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <rect x="2.5" y="4.5" width="15" height="11" rx="2" stroke="currentColor" strokeWidth="1.6"/>
                <path d="M2.5 7.5l7.1 4.3a.9.9 0 00.8 0L17.5 7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
              </svg>
              <input
                className="ftb-input"
                placeholder="Search email…"
                value={draftFilters.searchEmail}
                onChange={(e) => setDraftFilters({ ...draftFilters, searchEmail: e.target.value })}
              />
            </div>
          </div>

          <span className="ftb-sep" aria-hidden="true" />

          <form onSubmit={applyFilters} className="ftb-controls">
            <div className="ftb-field">
              <label className="ftb-label">Role</label>
              <select
                className="ftb-select"
                value={draftFilters.role}
                onChange={(e) => setDraftFilters({ ...draftFilters, role: e.target.value })}
              >
                <option value="">All</option>
                <option value="ADMIN">Admin</option>
                <option value="STUDENT">Student</option>
              </select>
            </div>

            <div className="ftb-field">
              <label className="ftb-label">Status</label>
              <select
                className="ftb-select"
                value={draftFilters.status}
                onChange={(e) => setDraftFilters({ ...draftFilters, status: e.target.value })}
              >
                <option value="">All</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            <div className="ftb-field">
              <label className="ftb-label">Registered</label>
              <div className="ftb-date-range">
                <input
                  type="date"
                  className="ftb-date"
                  title="From date"
                  value={draftFilters.registrationFrom}
                  onChange={(e) => setDraftFilters({ ...draftFilters, registrationFrom: e.target.value })}
                />
                <span className="ftb-date-arrow" aria-hidden="true">→</span>
                <input
                  type="date"
                  className="ftb-date"
                  title="To date"
                  value={draftFilters.registrationTo}
                  onChange={(e) => setDraftFilters({ ...draftFilters, registrationTo: e.target.value })}
                />
              </div>
            </div>

            <div className="ftb-actions">
              <button type="submit" className="btn btn-primary ftb-apply">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" width="14" height="14">
                  <path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
                Apply
              </button>
              {activeFilterChips.length > 0 && (
                <button type="button" className="btn btn-ghost btn-sm ftb-clear" onClick={clearAllFilters}>
                  Clear all
                </button>
              )}
            </div>
          </form>
        </div>

        {activeFilterChips.length > 0 && (
          <div className="filter-chips">
            {activeFilterChips.map((chip) => (
              <span key={chip.key} className="filter-chip">
                {chip.label}
                <button type="button" onClick={() => clearChip(chip.key)} aria-label="Remove filter">×</button>
              </span>
            ))}
          </div>
        )}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th className="sortable" onClick={() => handleSort('fullName')}>
                  Full Name <span className="sort-icon">{sortIcon('fullName')}</span>
                </th>
                <th className="sortable" onClick={() => handleSort('email')}>
                  Email <span className="sort-icon">{sortIcon('email')}</span>
                </th>
                <th>Contact</th>
                <th className="sortable" onClick={() => handleSort('role')}>
                  Role <span className="sort-icon">{sortIcon('role')}</span>
                </th>
                <th>Status</th>
                <th className="sortable" onClick={() => handleSort('createdAt')}>
                  Registered <span className="sort-icon">{sortIcon('createdAt')}</span>
                </th>
                <th className="sortable" onClick={() => handleSort('lastLogin')}>
                  Last Login <span className="sort-icon">{sortIcon('lastLogin')}</span>
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeleton rows={filters.limit || 10} />
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="empty-state">
                      <div className="empty-state-icon">--</div>
                      <p>No users match your filters</p>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setDraftFilters({
                            searchName: '',
                            searchEmail: '',
                            role: '',
                            status: '',
                            registrationFrom: '',
                            registrationTo: '',
                          });
                          setFilters({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' });
                        }}
                      >
                        Clear all filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((u, i) => {
                  const img = profileImageUrl(u.profilePictureUrl);
                  return (
                    <tr key={u.userId} className="row-enter" style={{ animationDelay: `${i * 0.03}s` }}>
                      <td>
                        {img ? (
                          <img src={img} alt="" className="avatar-xs" />
                        ) : (
                          <div className="avatar-xs placeholder">{u.fullName[0]}</div>
                        )}
                      </td>
                      <td><strong>{u.fullName}</strong></td>
                      <td>{u.email}</td>
                      <td>{u.contactNumber}</td>
                      <td>
                        <span className={`role-badge ${u.role.toLowerCase()}`}>{u.role}</span>
                      </td>
                      <td>
                        <StatusToggle
                          active={u.status === 'ACTIVE'}
                          onChange={(active) =>
                            setConfirm({
                              type: 'status',
                              user: u,
                              status: active ? 'ACTIVE' : 'INACTIVE',
                            })
                          }
                        />
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>{u.lastLogin ? new Date(u.lastLogin).toLocaleString() : '—'}</td>
                      <td className="actions-cell">
                        <ActionMenu
                          user={u}
                          open={openMenuUserId === u.userId}
                          onOpenChange={(next) => setOpenMenuUserId(next ? u.userId : null)}
                          onView={() => setSelectedUser(u)}
                          onEdit={() => setEditUser({ ...u })}
                          onStatus={(status) => setConfirm({ type: 'status', user: u, status })}
                          onDelete={() => setConfirm({ type: 'delete', user: u })}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <span>
            Showing <strong>{users.length}</strong> of <strong>{total}</strong> users
          </span>
          <div className="pagination-controls">
            <button
              type="button"
              disabled={filters.page === 1}
              onClick={() => setFilters({ ...filters, page: (filters.page || 1) - 1 })}
            >
              ← Previous
            </button>
            <div className="page-dots">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    type="button"
                    className={`page-dot ${filters.page === page ? 'active' : ''}`}
                    onClick={() => setFilters({ ...filters, page })}
                  >
                    {page}
                  </button>
                );
              })}
              {totalPages > 5 && <span className="page-ellipsis">…</span>}
            </div>
            <button
              type="button"
              disabled={(filters.page || 1) >= totalPages}
              onClick={() => setFilters({ ...filters, page: (filters.page || 1) + 1 })}
            >
              Next →
            </button>
            <select
              value={filters.limit}
              onChange={(e) => setFilters({ ...filters, limit: parseInt(e.target.value, 10), page: 1 })}
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>
        </div>
      </div>

      <Modal open={!!selectedUser} onClose={() => setSelectedUser(null)} title="User Details" size="lg">
        {selectedUser && (
          <div className="user-detail-modal">
            <div className="profile-header">
              {profileImageUrl(selectedUser.profilePictureUrl) ? (
                <img src={profileImageUrl(selectedUser.profilePictureUrl)} alt="" className="avatar-lg" />
              ) : (
                <div className="avatar-lg placeholder">{selectedUser.fullName[0]}</div>
              )}
              <div>
                <h2>{selectedUser.fullName}</h2>
                <span className={`role-badge ${selectedUser.role.toLowerCase()}`}>{selectedUser.role}</span>
              </div>
            </div>
            <div className="detail-grid">
              <div className="detail-item">
                <label>Email</label>
                <span>{selectedUser.email}</span>
              </div>
              <div className="detail-item">
                <label>Contact</label>
                <span>{selectedUser.contactNumber}</span>
              </div>
              <div className="detail-item">
                <label>Status</label>
                <span className={`status-pill ${selectedUser.status.toLowerCase()}`}>{selectedUser.status}</span>
              </div>
              <div className="detail-item">
                <label>Registered</label>
                <span>{new Date(selectedUser.createdAt).toLocaleString()}</span>
              </div>
              <div className="detail-item">
                <label>Last login</label>
                <span>
                  {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleString() : 'Never'}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditUser({ ...selectedUser });
                setSelectedUser(null);
              }}
            >
              Edit this user
            </button>
          </div>
        )}
      </Modal>

      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Edit User">
        {editUser && (
          <form onSubmit={handleSaveEdit} className="form">
            <div className="form-group">
              <label>Full Name</label>
              <input
                value={editUser.fullName}
                onChange={(e) => setEditUser({ ...editUser, fullName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={editUser.email}
                onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Contact</label>
              <input
                value={editUser.contactNumber}
                onChange={(e) => setEditUser({ ...editUser, contactNumber: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select value={editUser.role} onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}>
                <option value="STUDENT">Student</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setEditUser(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? (
                  <>
                    <span className="btn-spinner" /> Saving...
                  </>
                ) : (
                  'Save changes'
                )}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.type === 'delete' ? 'Delete user' : 'Change status'}
        message={
          confirm?.type === 'delete'
            ? `Are you sure you want to permanently delete ${confirm.user.fullName}? This cannot be undone.`
            : `Change ${confirm?.user.fullName} to ${confirm?.status === 'ACTIVE' ? 'Active' : 'Inactive'}?`
        }
        confirmLabel={confirm?.type === 'delete' ? 'Delete' : 'Confirm'}
        variant={confirm?.type === 'delete' ? 'danger' : 'warning'}
        loading={confirmLoading}
        onConfirm={runConfirm}
        onCancel={() => setConfirm(null)}
      />
    </Layout>
  );
}
