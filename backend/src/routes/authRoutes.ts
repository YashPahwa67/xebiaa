import { Router, RequestHandler } from 'express';
import { authController } from '../controllers/authController';
import { uploadProfilePicture } from '../middleware/upload';
import { validate } from '../middleware/validate';
import { registerValidators, loginValidators } from '../validators/authValidators';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post(
  '/register',
  uploadProfilePicture.single('profilePicture'),
  registerValidators,
  validate,
  ((req, res, next) => authController.register(req, res, next)) as RequestHandler
);

router.post('/login', loginValidators, validate, ((req, res, next) =>
  authController.login(req, res, next)) as RequestHandler);

router.post('/logout', authenticate, ((req, res, next) =>
  authController.logout(req, res, next)) as RequestHandler);

router.get('/me', authenticate, (req, res) => authController.me(req, res));

export default router;
