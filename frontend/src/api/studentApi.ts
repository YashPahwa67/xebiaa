import api from './client';
import { User } from '../types';

export async function getProfile() {
  const { data } = await api.get<User>('/student/profile');
  return data;
}

export async function updateProfile(formData: FormData) {
  const { data } = await api.put<{ user: User }>('/student/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.user;
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}) {
  const { data } = await api.put('/student/change-password', payload);
  return data;
}
