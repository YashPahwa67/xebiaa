import { Response, NextFunction } from 'express';
import { studentService } from '../services/studentService';
import { AuthRequest } from '../middleware/auth';
import { getClientIp } from '../utils/getClientIp';

export class StudentController {
  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const profile = await studentService.getProfile(req.user!.userId);
      res.json(profile);
    } catch (err) {
      const error = err as Error & { statusCode?: number };
      res.status(error.statusCode || 500).json({ message: error.message });
    }
  }

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data: { fullName?: string; contactNumber?: string; profilePictureUrl?: string } = {};
      if (req.body.fullName) data.fullName = req.body.fullName;
      if (req.body.contactNumber) data.contactNumber = req.body.contactNumber;
      if (req.file) data.profilePictureUrl = `/uploads/${req.file.filename}`;

      const profile = await studentService.updateProfile(
        req.user!.userId,
        data,
        getClientIp(req)
      );
      res.json({ message: 'Profile updated', user: profile });
    } catch (err) {
      next(err);
    }
  }

  async changePassword(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await studentService.changePassword(
        req.user!.userId,
        req.body.currentPassword,
        req.body.newPassword,
        getClientIp(req)
      );
      res.json({ message: 'Password changed successfully' });
    } catch (err) {
      const error = err as Error & { statusCode?: number };
      res.status(error.statusCode || 500).json({ message: error.message });
    }
  }
}

export const studentController = new StudentController();
