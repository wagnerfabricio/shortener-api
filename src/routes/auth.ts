import bcrypt from 'bcrypt';
import { Router } from 'express';
import { body } from 'express-validator';

/**
 * Custom Modules
 */
import expressRateLimit from '@/lib/expressRateLimit';

/**
 * Models
 */
import User from '@/models/user';

/**
 * Controllers
 */
import register from '@/controllers/auth/register';
import login from '@/controllers/auth/login';
import logout from '@/controllers/auth/logout';
import refreshToken from '@/controllers/auth/refreshToken';
import forgotPassword from '@/controllers/auth/forgotPassword';
import resetPassword from '@/controllers/auth/resetPassword';

/**
 * Middlewares
 */
import validationError from '@/middlewares/validationError';
import authentication from '@/middlewares/authentication';

const router = Router();

/**
 * Post route to register user
 */
router.post(
  '/register',
  expressRateLimit('basic'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email address')
    .normalizeEmail()
    .custom(async (value) => {
      // TODO: Do this process after configuring "User" model
      // Check if the email is already in use
      const userExists = await User.exists({ email: value }).exec();
      if (userExists) {
        throw new Error('Email is already in use');
      }
    }),
  body('password')
    .trim()
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  body('role')
    .notEmpty()
    .withMessage('Role is required')
    .isIn(['user', 'admin'])
    .withMessage('Role is not supported'),
  validationError,
  register,
);

/**
 * Post route to login user
 */
router.post(
  '/login',
  expressRateLimit('auth'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email address')
    .normalizeEmail()
    .custom(async (value) => {
      // Check if the email exists
      const user = await User.exists({ email: value }).exec();
      if (!user) {
        throw new Error('Invalid email or password');
      }
    }),
  body('password')
    .trim()
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .custom(async (password, { req }) => {
      // Retrieve email from request body
      const { email } = req.body;

      // Find user by email
      const user = await User.findOne({ email })
        .select('password')
        .lean()
        .exec();

      // If user not found, throw error
      if (!user) {
        throw new Error('Invalid email or password');
      }

      const passwordIsValid = await bcrypt.compare(password, user.password);

      if (!passwordIsValid) {
        throw new Error('Invalid email or password');
      }
    }),
  validationError,
  login,
);

/**
 * Delete route to logout user
 */
router.delete('/logout', expressRateLimit('basic'), authentication, logout);

/**
 * Get route to refresh token
 */

router.get('/refresh-token', expressRateLimit('basic'), refreshToken);

/**
 * Post route to send reset password link
 */
router.post(
  '/forgot-password',
  expressRateLimit('basic'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email address')
    .custom(async (email) => {
      const userExists = await User.exists({ email }).exec();

      if (!userExists) {
        throw new Error('No user found with this email');
      }
    }),
  validationError,
  forgotPassword,
);

/**
 * Post route to reset password
 */
router.post(
  '/reset-password',
  expressRateLimit('passReset'),
  body('password')
    .trim()
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  validationError,
  resetPassword,
);

export default router;
