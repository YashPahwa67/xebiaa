import { Router, RequestHandler } from 'express';
import { Role } from '@prisma/client';
import { studentController } from '../controllers/studentController';
import { authenticate, authorize } from '../middleware/auth';
import { uploadProfilePicture } from '../middleware/upload';
import { validate } from '../middleware/validate';
import {
  updateProfileValidators,
  changePasswordValidators,
} from '../validators/studentValidators';

const router = Router();

router.use(authenticate, authorize(Role.STUDENT, Role.ADMIN));

router.get('/profile', (req, res, next) => studentController.getProfile(req, res, next));

router.put(
  '/profile',
  uploadProfilePicture.single('profilePicture'),
  updateProfileValidators,
  validate,
  ((req, res, next) => studentController.updateProfile(req, res, next)) as RequestHandler
);

router.put(
  '/change-password',
  changePasswordValidators,
  validate,
  ((req, res, next) => studentController.changePassword(req, res, next)) as RequestHandler
);

export default router;
