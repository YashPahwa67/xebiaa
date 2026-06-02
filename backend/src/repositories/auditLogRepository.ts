import { prisma } from '../lib/prisma';

export class AuditLogRepository {
  async create(data: { userId?: number; action: string; ipAddress?: string }) {
    return prisma.auditLog.create({ data });
  }

  async findByUserId(userId: number, limit = 50) {
    return prisma.auditLog.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
  }
}

export const auditLogRepository = new AuditLogRepository();
