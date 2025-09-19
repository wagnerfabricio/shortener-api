import { Router } from 'express';
import { body } from 'express-validator';
import bcrypt from 'bcrypt';

/**
 * Custom Modules
 */
import validationError from '@/middlewares/validationError';
import expressRateLimit from '@/lib/expressRateLimit';

/**
 * Controllers
 */
import getCurrentUser from '@/controllers/user/getCurrentUser';
import deleteCurrentUser from '@/controllers/user/deleteCurrentUser';
import updateCurrentUser from '@/controllers/user/updateCurrentUser';

/**
 * Middlewares
 */
import authentication from '@/middlewares/authentication';
import authorization from '@/middlewares/authorization';

/**
 * Models
 */
import User from '@/models/user';

const router = Router();

// Get route for current user
router.get(
  '/current',
  expressRateLimit('basic'),
  authentication,
  authorization(['user', 'admin']),
  getCurrentUser,
);

// Delete route for current user
router.delete(
  '/current',
  expressRateLimit('basic'),
  authentication,
  authorization(['user', 'admin']),
  deleteCurrentUser,
);

// Patch route for current user
router.patch(
  '/current',
  expressRateLimit('basic'),
  authentication,
  authorization(['user', 'admin']),
  body('name').optional(),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Invalid email address')
    .custom(async (email) => {
      const emailAlreadyExist = await User.exists({ email }).exec();
      if (emailAlreadyExist) {
        throw new Error('This email is already in use');
      }
    }),
  body('current_password')
    .optional()
    .custom(async (currentPassword, { req }) => {
      const userId = req.userId;

      const user = await User.findById(userId).select('password').lean().exec();

      if (!user) return;

      const passwordIsValid = await bcrypt.compare(
        currentPassword,
        user.password,
      );

      if (!passwordIsValid) {
        throw new Error('Current password is wrong');
      }
    }),
  body('new_password')
    .optional()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  body('role')
    .optional()
    .custom(() => {
      throw new Error('You do not have permission to change the role');
    }),
  validationError,
  updateCurrentUser,
);
export default router;
