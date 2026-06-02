const { body, param } = require('express-validator');

const userIdParam = [param('id').isInt({ min: 1 }).withMessage('Valid user ID required')];

const updateUserValidators = [
  ...userIdParam,
  body('fullName').optional().trim().notEmpty().isLength({ max: 255 }),
  body('email').optional().trim().isEmail().normalizeEmail(),
  body('contactNumber').optional().trim().notEmpty(),
  body('role').optional().isIn(['ADMIN', 'STUDENT']).withMessage('Role must be ADMIN or STUDENT'),
];

const statusValidators = [
  ...userIdParam,
  body('status').isIn(['ACTIVE', 'INACTIVE']).withMessage('Status must be ACTIVE or INACTIVE'),
];

module.exports = { userIdParam, updateUserValidators, statusValidators };
