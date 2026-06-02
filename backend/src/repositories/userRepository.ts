import { Prisma, Role, UserStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { UserListQuery, PaginatedResult } from '../types';

export class UserRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  }

  async findById(userId: number) {
    return prisma.user.findUnique({ where: { userId } });
  }

  async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data });
  }

  async update(userId: number, data: Prisma.UserUpdateInput) {
    return prisma.user.update({ where: { userId }, data });
  }

  async delete(userId: number) {
    return prisma.user.delete({ where: { userId } });
  }

  async updateLastLogin(userId: number) {
    return prisma.user.update({
      where: { userId },
      data: { lastLogin: new Date() },
    });
  }

  async findAllPaginated(query: UserListQuery): Promise<PaginatedResult<ReturnType<typeof prisma.user.findMany> extends Promise<infer T> ? T extends (infer U)[] ? U : never : never>> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};

    if (query.searchName) {
      where.fullName = { contains: query.searchName };
    }
    if (query.searchEmail) {
      where.email = { contains: query.searchEmail.toLowerCase() };
    }
    if (query.role) {
      where.role = query.role;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.registrationFrom || query.registrationTo) {
      where.createdAt = {};
      if (query.registrationFrom) {
        where.createdAt.gte = new Date(query.registrationFrom);
      }
      if (query.registrationTo) {
        const to = new Date(query.registrationTo);
        to.setHours(23, 59, 59, 999);
        where.createdAt.lte = to;
      }
    }

    const sortableFields = ['fullName', 'email', 'role', 'status', 'createdAt', 'lastLogin'] as const;
    const sortBy = sortableFields.includes(query.sortBy as typeof sortableFields[number])
      ? query.sortBy!
      : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getDashboardMetrics() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [totalUsers, activeUsers, newRegistrations, studentCount] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: UserStatus.ACTIVE } }),
      prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      prisma.user.count({ where: { role: Role.STUDENT } }),
    ]);

    return { totalUsers, activeUsers, newRegistrations, studentCount };
  }

  async findAllForExport(query: Omit<UserListQuery, 'page' | 'limit'>) {
    const where: Prisma.UserWhereInput = {};
    if (query.searchName) where.fullName = { contains: query.searchName };
    if (query.searchEmail) where.email = { contains: query.searchEmail.toLowerCase() };
    if (query.role) where.role = query.role;
    if (query.status) where.status = query.status;
    if (query.registrationFrom || query.registrationTo) {
      where.createdAt = {};
      if (query.registrationFrom) where.createdAt.gte = new Date(query.registrationFrom);
      if (query.registrationTo) {
        const to = new Date(query.registrationTo);
        to.setHours(23, 59, 59, 999);
        where.createdAt.lte = to;
      }
    }
    return prisma.user.findMany({ where, orderBy: { createdAt: 'desc' } });
  }
}

export const userRepository = new UserRepository();
