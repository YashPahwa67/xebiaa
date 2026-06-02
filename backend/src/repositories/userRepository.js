const { prisma } = require('../lib/prisma');

class UserRepository {
  async findByEmail(email) {
    return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  }

  async findById(userId) {
    return prisma.user.findUnique({ where: { userId } });
  }

  async create(data) {
    return prisma.user.create({ data });
  }

  async update(userId, data) {
    return prisma.user.update({ where: { userId }, data });
  }

  async delete(userId) {
    return prisma.user.delete({ where: { userId } });
  }

  async updateLastLogin(userId) {
    return prisma.user.update({
      where: { userId },
      data: { lastLogin: new Date() },
    });
  }

  async findAllPaginated(query) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 10));
    const skip = (page - 1) * limit;

    const where = {};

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

    const sortableFields = ['fullName', 'email', 'role', 'status', 'createdAt', 'lastLogin'];
    const sortBy = sortableFields.includes(query.sortBy) ? query.sortBy : 'createdAt';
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
      prisma.user.count({ where: { status: 'ACTIVE' } }),
      prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      prisma.user.count({ where: { role: 'STUDENT' } }),
    ]);

    return { totalUsers, activeUsers, newRegistrations, studentCount };
  }

  async findAllForExport(query) {
    const where = {};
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

const userRepository = new UserRepository();

module.exports = { UserRepository, userRepository };
