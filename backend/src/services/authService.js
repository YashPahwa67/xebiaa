const { userRepository } = require('../repositories/userRepository');
const { auditService } = require('./auditService');
const { hashPassword, comparePassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');
const { toPublicUser } = require('../utils/userMapper');

class AuthService {
  async register(data, ipAddress) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) {
      throw Object.assign(new Error('Email already exists'), { statusCode: 409 });
    }

    const passwordHash = await hashPassword(data.password);
    const user = await userRepository.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      contactNumber: data.contactNumber,
      profilePictureUrl: data.profilePictureUrl,
      passwordHash,
      role: 'STUDENT',
    });

    await auditService.log('USER_CREATION', user.userId, ipAddress);

    return toPublicUser(user);
  }

  async login(email, password, ipAddress) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
    }

    await userRepository.update(user.userId, { status: 'ACTIVE' });
    await userRepository.updateLastLogin(user.userId);
    await auditService.log('LOGIN', user.userId, ipAddress);

    const token = signToken({
      userId: user.userId,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: toPublicUser({ ...user, status: 'ACTIVE', lastLogin: new Date() }),
    };
  }

  async logout(userId, ipAddress) {
    await userRepository.update(userId, { status: 'INACTIVE' });
    await auditService.log('LOGOUT', userId, ipAddress);
  }
}

const authService = new AuthService();

module.exports = { AuthService, authService };
