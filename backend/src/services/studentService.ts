import { userRepository } from '../repositories/userRepository';
import { auditService } from './auditService';
import { hashPassword, comparePassword } from '../utils/password';
import { toPublicUser } from '../utils/userMapper';

export class StudentService {
  async getProfile(userId: number) {
    const user = await userRepository.findById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return toPublicUser(user);
  }

  async updateProfile(
    userId: number,
    data: { fullName?: string; contactNumber?: string; profilePictureUrl?: string },
    ipAddress?: string
  ) {
    const user = await userRepository.update(userId, data);
    await auditService.log('PROFILE_UPDATE', userId, ipAddress);
    return toPublicUser(user);
  }

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
    ipAddress?: string
  ) {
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

export const studentService = new StudentService();
