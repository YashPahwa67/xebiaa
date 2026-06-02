const { Router } = require('express');
const { studentController } = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadProfilePicture } = require('../middleware/upload');
const { validate } = require('../middleware/validate');
const {
  updateProfileValidators,
  changePasswordValidators,
} = require('../validators/studentValidators');

const router = Router();

router.use(authenticate, authorize('STUDENT', 'ADMIN'));

router.get('/profile', (req, res, next) => studentController.getProfile(req, res, next));

router.put(
  '/profile',
  uploadProfilePicture.single('profilePicture'),
  updateProfileValidators,
  validate,
  (req, res, next) => studentController.updateProfile(req, res, next)
);

router.put(
  '/change-password',
  changePasswordValidators,
  validate,
  (req, res, next) => studentController.changePassword(req, res, next)
);

module.exports = router;
