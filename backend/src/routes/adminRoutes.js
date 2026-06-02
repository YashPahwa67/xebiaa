const { Router } = require('express');
const { adminController } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadProfilePicture } = require('../middleware/upload');
const { validate } = require('../middleware/validate');
const {
  updateUserValidators,
  statusValidators,
  userIdParam,
} = require('../validators/adminValidators');

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/metrics', (req, res) => adminController.getMetrics(req, res));
router.get('/users/export', (req, res) => adminController.exportUsers(req, res));
router.get('/users', (req, res) => adminController.getUsers(req, res));
router.get('/users/:id', userIdParam, validate, (req, res) =>
  adminController.getUserById(req, res)
);

router.put(
  '/users/:id',
  uploadProfilePicture.single('profilePicture'),
  updateUserValidators,
  validate,
  (req, res) => adminController.updateUser(req, res)
);

router.put('/users/:id/status', statusValidators, validate, (req, res) =>
  adminController.updateStatus(req, res)
);

router.delete('/users/:id', userIdParam, validate, (req, res) =>
  adminController.deleteUser(req, res)
);

module.exports = router;
