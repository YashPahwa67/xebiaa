import api from './client';
import { DashboardMetrics, PaginatedUsers, User, UserFilters } from '../types';

export async function getMetrics() {
  const { data } = await api.get<DashboardMetrics>('/admin/metrics');
  return data;
}

export async function getUsers(filters: UserFilters) {
  const { data } = await api.get<PaginatedUsers>('/admin/users', { params: filters });
  return data;
}

export async function getUserById(id: number) {
  const { data } = await api.get<User>(`/admin/users/${id}`);
  return data;
}

export async function updateUser(id: number, payload: Partial<User> | FormData) {
  const isForm = payload instanceof FormData;
  const { data } = await api.put<{ user: User }>(`/admin/users/${id}`, payload, isForm ? {
    headers: { 'Content-Type': 'multipart/form-data' },
  } : undefined);
  return data.user;
}

export async function updateUserStatus(id: number, status: 'ACTIVE' | 'INACTIVE') {
  const { data } = await api.put<{ user: User }>(`/admin/users/${id}/status`, { status });
  return data.user;
}

export async function deleteUser(id: number) {
  await api.delete(`/admin/users/${id}`);
}

export async function exportUsers(filters: UserFilters) {
  const response = await api.get('/admin/users/export', {
    params: filters,
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'users-export.csv');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
