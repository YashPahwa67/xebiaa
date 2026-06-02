import { Role } from '@prisma/client';
import { userRepository } from '../repositories/userRepository';
import { auditService } from './auditService';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { toPublicUser } from '../utils/userMapper';

export class AuthService {
  async register(data: {
    fullName: string;
    email: string;
    contactNumber: string;
    password: string;
    profilePictureUrl?: string;
  }, ipAddress?: string) {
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
      role: Role.STUDENT,
    });

    await auditService.log('USER_CREATION', user.userId, ipAddress);

    return toPublicUser(user);
  }

  async login(email: string, password: string, ipAddress?: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
    }

    if (user.status !== 'ACTIVE') {
      throw Object.assign(new Error('Account is deactivated'), { statusCode: 403 });
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
    }

    await userRepository.updateLastLogin(user.userId);
    await auditService.log('LOGIN', user.userId, ipAddress);

    const token = signToken({
      userId: user.userId,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: toPublicUser({ ...user, lastLogin: new Date() }),
    };
  }

  async logout(userId: number, ipAddress?: string) {
    await auditService.log('LOGOUT', userId, ipAddress);
  }
}

export const authService = new AuthService();
