import { Router } from 'express';
import { body, query, param } from 'express-validator';

/**
 * Custom Modules
 */
import expressRateLimit from '@/lib/expressRateLimit';

/**
 * Controllers
 */
import createShortLink from '@/controllers/link/createShortLink';

/**
 * Middlewares
 */
import authentication from '@/middlewares/authentication';
import authorization from '@/middlewares/authorization';
import validationError from '@/middlewares/validationError';

/**
 * Models
 */
import Link from '@/models/link';

const router = Router();

// Post route for generating short link
router.post(
  '/generate',
  expressRateLimit('basic'),
  authentication,
  authorization(['user', 'admin']),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('destination')
    .trim()
    .notEmpty()
    .withMessage('Destination is required')
    .isURL()
    .withMessage('Invalid url'),
  body('backHalf')
    .optional()
    .trim()
    .custom(async (backHalf) => {
      // Check the backhalf is already in use
      const backHalfExist = await Link.exists({ backHalf }).lean().exec();

      if (backHalfExist) {
        throw new Error('This backHalf is already in use');
      }
    }),
  validationError,
  createShortLink,
);

export default router;
