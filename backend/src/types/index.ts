import { Role, UserStatus } from '@prisma/client';

export interface JwtPayload {
  userId: number;
  email: string;
  role: Role;
}

export interface AuthenticatedRequest {
  user?: JwtPayload;
}

export interface UserListQuery {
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

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardMetrics {
  totalUsers: number;
  activeUsers: number;
  newRegistrations: number;
  studentCount: number;
}
