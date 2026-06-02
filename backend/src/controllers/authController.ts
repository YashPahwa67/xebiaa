import { Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { AuthRequest } from '../middleware/auth';
import { getClientIp } from '../utils/getClientIp';
export class AuthController {
  async register(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const profilePictureUrl = req.file
        ? `/uploads/${req.file.filename}`
        : undefined;

      const user = await authService.register(
        {
          fullName: req.body.fullName,
          email: req.body.email,
          contactNumber: req.body.contactNumber,
          password: req.body.password,
          profilePictureUrl,
        },
        getClientIp(req)
      );

      res.status(201).json({ message: 'Registration successful', user });
    } catch (err) {
      const error = err as Error & { statusCode?: number };
      if (error.statusCode) {
        res.status(error.statusCode).json({ message: error.message });
        return;
      }
      next(err);
    }
  }

  async login(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(
        req.body.email,
        req.body.password,
        getClientIp(req)
      );

      res.cookie('token', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000,
      });

      res.json({
        message: 'Login successful',
        token: result.token,
        user: result.user,
      });
    } catch (err) {
      const error = err as Error & { statusCode?: number };
      res.status(error.statusCode || 401).json({ message: error.message });
    }
  }

  async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (req.user) {
        await authService.logout(req.user.userId, getClientIp(req));
      }
      res.clearCookie('token');
      res.json({ message: 'Logged out successfully' });
    } catch (err) {
      next(err);
    }
  }

  async me(req: AuthRequest, res: Response) {
    res.json({ user: req.user });
  }
}

export const authController = new AuthController();
