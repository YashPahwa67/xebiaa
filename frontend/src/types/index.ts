export type Role = 'ADMIN' | 'STUDENT';
export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface User {
  userId: number;
  fullName: string;
  email: string;
  contactNumber: string;
  profilePictureUrl?: string | null;
  role: Role;
  status: UserStatus;
  lastLogin?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardMetrics {
  totalUsers: number;
  activeUsers: number;
  newRegistrations: number;
  studentCount: number;
}

export interface PaginatedUsers {
  data: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserFilters {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  searchName?: string;
  searchEmail?: string;
  role?: Role;
  status?: UserStatus;
  registrationFrom?: string;
  registrationTo?: string;
}
