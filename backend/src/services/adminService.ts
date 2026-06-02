import { Role, UserStatus } from '@prisma/client';
import { userRepository } from '../repositories/userRepository';
import { auditService } from './auditService';
import { hashPassword } from '../utils/password';
import { toPublicUser } from '../utils/userMapper';
import { UserListQuery } from '../types';

export class AdminService {
  async getUsers(query: UserListQuery) {
    const result = await userRepository.findAllPaginated(query);
    return {
      ...result,
      data: result.data.map(toPublicUser),
    };
  }

  async getUserById(userId: number) {
    const user = await userRepository.findById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return toPublicUser(user);
  }

  async updateUser(
    userId: number,
    data: {
      fullName?: string;
      email?: string;
      contactNumber?: string;
      role?: Role;
      profilePictureUrl?: string;
    },
    adminId: number,
    ipAddress?: string
  ) {
    const existing = await userRepository.findById(userId);
    if (!existing) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    if (data.email && data.email.toLowerCase() !== existing.email) {
      const emailTaken = await userRepository.findByEmail(data.email);
      if (emailTaken) throw Object.assign(new Error('Email already exists'), { statusCode: 409 });
      data.email = data.email.toLowerCase();
    }

    if (data.role && data.role !== existing.role) {
      await auditService.log(`ROLE_CHANGE:${existing.role}->${data.role}`, adminId, ipAddress);
    }

    const user = await userRepository.update(userId, data);
    await auditService.log('USER_UPDATE', adminId, ipAddress);
    return toPublicUser(user);
  }

  async updateStatus(userId: number, status: UserStatus, adminId: number, ipAddress?: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    if (user.userId === adminId) {
      throw Object.assign(new Error('Cannot change your own status'), { statusCode: 400 });
    }

    const updated = await userRepository.update(userId, { status });
    await auditService.log(`STATUS_CHANGE:${status}`, adminId, ipAddress);
    return toPublicUser(updated);
  }

  async deleteUser(userId: number, adminId: number, ipAddress?: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    if (user.userId === adminId) {
      throw Object.assign(new Error('Cannot delete your own account'), { statusCode: 400 });
    }

    await userRepository.delete(userId);
    await auditService.log('USER_DELETION', adminId, ipAddress);
  }

  async getMetrics() {
    return userRepository.getDashboardMetrics();
  }

  async exportUsers(query: Omit<UserListQuery, 'page' | 'limit'>) {
    const users = await userRepository.findAllForExport(query);
    return users.map(toPublicUser);
  }

  async createAdmin(data: {
    fullName: string;
    email: string;
    contactNumber: string;
    password: string;
    profilePictureUrl?: string;
  }, adminId: number, ipAddress?: string) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) throw Object.assign(new Error('Email already exists'), { statusCode: 409 });

    const passwordHash = await hashPassword(data.password);
    const user = await userRepository.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      contactNumber: data.contactNumber,
      profilePictureUrl: data.profilePictureUrl,
      passwordHash,
      role: Role.ADMIN,
    });

    await auditService.log('ADMIN_CREATION', adminId, ipAddress);
    return toPublicUser(user);
  }
}

export const adminService = new AdminService();
