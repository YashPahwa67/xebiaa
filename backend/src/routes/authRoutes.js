const { Router } = require('express');
const { authController } = require('../controllers/authController');
const { uploadProfilePicture } = require('../middleware/upload');
const { validate } = require('../middleware/validate');
const { registerValidators, loginValidators } = require('../validators/authValidators');
const { authenticate } = require('../middleware/auth');

const router = Router();

router.post(
  '/register',
  uploadProfilePicture.single('profilePicture'),
  registerValidators,
  validate,
  (req, res, next) => authController.register(req, res, next)
);

router.post('/login', loginValidators, validate, (req, res, next) =>
  authController.login(req, res, next)
);

router.post('/logout', authenticate, (req, res, next) =>
  authController.logout(req, res, next)
);

router.get('/me', authenticate, (req, res) => authController.me(req, res));

module.exports = router;
