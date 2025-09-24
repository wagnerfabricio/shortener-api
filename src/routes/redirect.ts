import Router from 'express';

/**
 * Controllers
 */
import redirect from '@/controllers/redirect/redirect';

/**
 * Middlewares
 */
import expressRateLimit from '@/lib/expressRateLimit';

const router = Router();

// Get route to redirect url
router.get('/:backHalf', expressRateLimit('basic'), redirect);

export default router;
