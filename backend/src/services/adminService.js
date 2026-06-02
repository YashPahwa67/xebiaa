const { userRepository } = require('../repositories/userRepository');
const { auditService } = require('./auditService');
const { hashPassword } = require('../utils/password');
const { toPublicUser } = require('../utils/userMapper');

class AdminService {
  async getUsers(query) {
    const result = await userRepository.findAllPaginated(query);
    return {
      ...result,
      data: result.data.map(toPublicUser),
    };
  }

  async getUserById(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return toPublicUser(user);
  }

  async updateUser(userId, data, adminId, ipAddress) {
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

  async updateStatus(userId, status, adminId, ipAddress) {
    const user = await userRepository.findById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    if (user.userId === adminId) {
      throw Object.assign(new Error('Cannot change your own status'), { statusCode: 400 });
    }

    const updated = await userRepository.update(userId, { status });
    await auditService.log(`STATUS_CHANGE:${status}`, adminId, ipAddress);
    return toPublicUser(updated);
  }

  async deleteUser(userId, adminId, ipAddress) {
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

  async exportUsers(query) {
    const users = await userRepository.findAllForExport(query);
    return users.map(toPublicUser);
  }

  async createAdmin(data, adminId, ipAddress) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) throw Object.assign(new Error('Email already exists'), { statusCode: 409 });

    const passwordHash = await hashPassword(data.password);
    const user = await userRepository.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      contactNumber: data.contactNumber,
      profilePictureUrl: data.profilePictureUrl,
      passwordHash,
      role: 'ADMIN',
    });

    await auditService.log('ADMIN_CREATION', adminId, ipAddress);
    return toPublicUser(user);
  }
}

const adminService = new AdminService();

module.exports = { AdminService, adminService };
