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
import updateLinkById from '@/controllers/link/updateLinkById';
import deleteLinkById from '@/controllers/link/deleteLinkById';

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

// Patch route to update logged user link by id
router.patch(
  '/:linkId',
  expressRateLimit('basic'),
  authentication,
  authorization(['user', 'admin']),
  param('linkId').isMongoId().withMessage('Invalid link id'),
  body('title').optional().trim(),
  body('destination')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid destination url'),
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
  updateLinkById,
);

// Delete route for link by id
router.delete(
  '/:linkId',
  expressRateLimit('basic'),
  authentication,
  authorization(['user', 'admin']),
  param('linkId').isMongoId().withMessage('Invalid link id'),
  validationError,
  deleteLinkById,
);

export default router;
