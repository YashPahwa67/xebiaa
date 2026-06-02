import { body, param } from 'express-validator';

export const userIdParam = [param('id').isInt({ min: 1 }).withMessage('Valid user ID required')];

export const updateUserValidators = [
  ...userIdParam,
  body('fullName').optional().trim().notEmpty().isLength({ max: 255 }),
  body('email').optional().trim().isEmail().normalizeEmail(),
  body('contactNumber').optional().trim().notEmpty(),
  body('role').optional().isIn(['ADMIN', 'STUDENT']).withMessage('Role must be ADMIN or STUDENT'),
];

export const statusValidators = [
  ...userIdParam,
  body('status').isIn(['ACTIVE', 'INACTIVE']).withMessage('Status must be ACTIVE or INACTIVE'),
];
