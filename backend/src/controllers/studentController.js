const { studentService } = require('../services/studentService');
const { getClientIp } = require('../utils/getClientIp');

class StudentController {
  async getProfile(req, res, next) {
    try {
      const profile = await studentService.getProfile(req.user.userId);
      res.json(profile);
    } catch (err) {
      res.status(err.statusCode || 500).json({ message: err.message });
    }
  }

  async updateProfile(req, res, next) {
    try {
      const data = {};
      if (req.body.fullName) data.fullName = req.body.fullName;
      if (req.body.contactNumber) data.contactNumber = req.body.contactNumber;
      if (req.file) data.profilePictureUrl = `/uploads/${req.file.filename}`;

      const profile = await studentService.updateProfile(
        req.user.userId,
        data,
        getClientIp(req)
      );
      res.json({ message: 'Profile updated', user: profile });
    } catch (err) {
      next(err);
    }
  }

  async changePassword(req, res, next) {
    try {
      await studentService.changePassword(
        req.user.userId,
        req.body.currentPassword,
        req.body.newPassword,
        getClientIp(req)
      );
      res.json({ message: 'Password changed successfully' });
    } catch (err) {
      res.status(err.statusCode || 500).json({ message: err.message });
    }
  }
}

const studentController = new StudentController();

module.exports = { StudentController, studentController };
