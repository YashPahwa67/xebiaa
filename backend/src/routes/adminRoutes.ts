import { Router, RequestHandler } from 'express';
import { Role } from '@prisma/client';
import { adminController } from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';
import { uploadProfilePicture } from '../middleware/upload';
import { validate } from '../middleware/validate';
import { updateUserValidators, statusValidators } from '../validators/adminValidators';

const router = Router();

router.use(authenticate, authorize(Role.ADMIN));

router.get('/metrics', (req, res) => adminController.getMetrics(req, res));
router.get('/users/export', (req, res) => adminController.exportUsers(req, res));
router.get('/users', (req, res) => adminController.getUsers(req, res));
router.get('/users/:id', (req, res) => adminController.getUserById(req, res));

router.put(
  '/users/:id',
  uploadProfilePicture.single('profilePicture'),
  updateUserValidators,
  validate,
  ((req, res) => adminController.updateUser(req, res)) as RequestHandler
);

router.put('/users/:id/status', statusValidators, validate, ((req, res) =>
  adminController.updateStatus(req, res)) as RequestHandler);

router.delete('/users/:id', (req, res) => adminController.deleteUser(req, res));

export default router;
