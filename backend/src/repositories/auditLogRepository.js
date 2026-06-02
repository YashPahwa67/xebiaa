const { prisma } = require('../lib/prisma');

class AuditLogRepository {
  async create(data) {
    return prisma.auditLog.create({ data });
  }

  async findByUserId(userId, limit = 50) {
    return prisma.auditLog.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
  }
}

const auditLogRepository = new AuditLogRepository();

module.exports = { AuditLogRepository, auditLogRepository };
