const { authService } = require('../services/authService');
const { getClientIp } = require('../utils/getClientIp');

class AuthController {
  async register(req, res, next) {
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
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }

  async login(req, res, next) {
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
      res.status(err.statusCode || 401).json({ message: err.message });
    }
  }

  async logout(req, res, next) {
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

  me(req, res) {
    res.json({ user: req.user });
  }
}

const authController = new AuthController();

module.exports = { AuthController, authController };
