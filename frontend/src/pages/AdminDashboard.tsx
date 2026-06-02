import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Layout } from '../components/Layout';
import * as adminApi from '../api/adminApi';
import { DashboardMetrics, User, UserFilters, Role, UserStatus } from '../types';
import { profileImageUrl } from '../utils/imageUrl';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { MetricCard } from '../components/MetricCard';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TableSkeleton } from '../components/TableSkeleton';
import { ActionMenu } from '../components/ActionMenu';
import { StatusToggle } from '../components/StatusToggle';

type ConfirmAction = {
  type: 'delete' | 'status';
  user: User;
  status?: UserStatus;
};

export function AdminDashboard() {
  const toast = useToast();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [filters, setFilters] = useState<UserFilters>({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [draftFilters, setDraftFilters] = useState({
    searchName: '',
    searchEmail: '',
    role: '' as Role | '',
    status: '' as UserStatus | '',
    registrationFrom: '',
    registrationTo: '',
  });
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const debouncedName = useDebounce(draftFilters.searchName, 450);
  const debouncedEmail = useDebounce(draftFilters.searchEmail, 450);

  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string }[] = [];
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
    adminApi
      .getMetrics()
      .then(setMetrics)
      .finally(() => setMetricsLoading(false));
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
  }, [filters]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const applyFilters = (e: FormEvent) => {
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

  const clearChip = (key: string) => {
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

  const handleSort = (field: string) => {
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
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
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

  const handleSaveEdit = async (e: FormEvent) => {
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
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const sortIcon = (field: string) => {
    if (filters.sortBy !== field) return '↕';
    return filters.sortOrder === 'asc' ? '↑' : '↓';
  };

  return (
    <Layout title="Admin Dashboard" nav={[{ label: 'Dashboard', to: '/admin' }]}>
      <div className="metrics-grid">
        <MetricCard label="Total Users" value={metrics?.totalUsers} icon="👥" loading={metricsLoading} />
        <MetricCard
          label="Active Users"
          value={metrics?.activeUsers}
          icon="✅"
          accent="green"
          loading={metricsLoading}
        />
        <MetricCard
          label="New Registrations (30d)"
          value={metrics?.newRegistrations}
          icon="📈"
          accent="blue"
          loading={metricsLoading}
        />
        <MetricCard
          label="Students"
          value={metrics?.studentCount}
          icon="🎓"
          accent="purple"
          loading={metricsLoading}
        />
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
              '⬇ Export CSV'
            )}
          </button>
        </div>

        {activeFilterChips.length > 0 && (
          <div className="filter-chips">
            {activeFilterChips.map((chip) => (
              <span key={chip.key} className="filter-chip">
                {chip.label}
                <button type="button" onClick={() => clearChip(chip.key)} aria-label="Remove filter">
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        <form onSubmit={applyFilters} className="filters-form">
          <div className={`search-live ${draftFilters.searchName ? 'typing' : ''}`}>
            <input
              placeholder="Search by name (live)"
              value={draftFilters.searchName}
              onChange={(e) => setDraftFilters({ ...draftFilters, searchName: e.target.value })}
            />
          </div>
          <div className={`search-live ${draftFilters.searchEmail ? 'typing' : ''}`}>
            <input
              placeholder="Search by email (live)"
              value={draftFilters.searchEmail}
              onChange={(e) => setDraftFilters({ ...draftFilters, searchEmail: e.target.value })}
            />
          </div>
          <select
            value={draftFilters.role}
            onChange={(e) => setDraftFilters({ ...draftFilters, role: e.target.value as Role | '' })}
          >
            <option value="">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="STUDENT">Student</option>
          </select>
          <select
            value={draftFilters.status}
            onChange={(e) =>
              setDraftFilters({ ...draftFilters, status: e.target.value as UserStatus | '' })
            }
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <input
            type="date"
            value={draftFilters.registrationFrom}
            onChange={(e) => setDraftFilters({ ...draftFilters, registrationFrom: e.target.value })}
          />
          <input
            type="date"
            value={draftFilters.registrationTo}
            onChange={(e) => setDraftFilters({ ...draftFilters, registrationTo: e.target.value })}
          />
          <button type="submit" className="btn btn-primary">
            Apply date & role filters
          </button>
        </form>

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
                      <div className="empty-state-icon">🔍</div>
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
                          setFilters({
                            page: 1,
                            limit: 10,
                            sortBy: 'createdAt',
                            sortOrder: 'desc',
                          });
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
                      <td>
                        <ActionMenu
                          user={u}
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
              onChange={(e) =>
                setFilters({ ...filters, limit: parseInt(e.target.value, 10), page: 1 })
              }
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
                <img
                  src={profileImageUrl(selectedUser.profilePictureUrl)}
                  alt=""
                  className="avatar-lg"
                />
              ) : (
                <div className="avatar-lg placeholder">{selectedUser.fullName[0]}</div>
              )}
              <div>
                <h2>{selectedUser.fullName}</h2>
                <span className={`role-badge ${selectedUser.role.toLowerCase()}`}>
                  {selectedUser.role}
                </span>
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
                <span className={`status-pill ${selectedUser.status.toLowerCase()}`}>
                  {selectedUser.status}
                </span>
              </div>
              <div className="detail-item">
                <label>Registered</label>
                <span>{new Date(selectedUser.createdAt).toLocaleString()}</span>
              </div>
              <div className="detail-item">
                <label>Last login</label>
                <span>
                  {selectedUser.lastLogin
                    ? new Date(selectedUser.lastLogin).toLocaleString()
                    : 'Never'}
                </span>
              </div>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => {
              setEditUser({ ...selectedUser });
              setSelectedUser(null);
            }}>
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
              <select
                value={editUser.role}
                onChange={(e) => setEditUser({ ...editUser, role: e.target.value as Role })}
              >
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
