import { Router } from 'express';

const router = Router();

/**
 * Routes
 */

import authRoutes from '@/routes/auth';
import userRoutes from '@/routes/user';
import linkRoutes from '@/routes/link';

router.get('/', (req, res) => {
  res.status(200).json({
    message: 'API is running',
    status: 'ok',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Auth routes
router.use('/auth', authRoutes);

// User routes
router.use('/users', userRoutes);

// Link routes
router.use('/links', linkRoutes);

export default router;
