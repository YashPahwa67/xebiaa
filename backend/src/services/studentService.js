const { userRepository } = require('../repositories/userRepository');
const { auditService } = require('./auditService');
const { hashPassword, comparePassword } = require('../utils/password');
const { toPublicUser } = require('../utils/userMapper');

class StudentService {
  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return toPublicUser(user);
  }

  async updateProfile(userId, data, ipAddress) {
    const user = await userRepository.update(userId, data);
    await auditService.log('PROFILE_UPDATE', userId, ipAddress);
    return toPublicUser(user);
  }

  async changePassword(userId, currentPassword, newPassword, ipAddress) {
    const user = await userRepository.findById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

    const valid = await comparePassword(currentPassword, user.passwordHash);
    if (!valid) {
      throw Object.assign(new Error('Current password is incorrect'), { statusCode: 400 });
    }

    const passwordHash = await hashPassword(newPassword);
    await userRepository.update(userId, { passwordHash });
    await auditService.log('PASSWORD_CHANGE', userId, ipAddress);
  }
}

const studentService = new StudentService();

module.exports = { StudentService, studentService };
