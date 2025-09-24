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
import getMyLinks from '@/controllers/link/getMyLinks';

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

// Get route to get current user all links
router.get(
  '/mylinks',
  expressRateLimit('basic'),
  authentication,
  authorization(['user', 'admin']),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 to 100'),
  query('offset')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Offset must be a positive number'),
  validationError,
  getMyLinks,
);

export default router;
