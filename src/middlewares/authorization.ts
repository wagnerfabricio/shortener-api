/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';

/**
 * Models
 */
import User from '@/models/user';

/**
 * Types
 */
import type { Request, Response, NextFunction } from 'express';
type Role = 'user' | 'admin';

const authorization = (role: Role[]) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const userId = req.userId;

    try {
      const user = await User.findById(userId).select('role').lean().exec();

      if (!user) {
        res.status(403).json({
          code: 'AuthorizationError',
          message: "You don't have an account, please register to get access",
        });
        return;
      }

      // Handle case when user doesn't have the role to access
      if (!role.includes(user.role)) {
        res.status(403).json({
          code: 'AuthorizationError',
          message: 'Unauthorized access',
        });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({
        code: 'InternalServerError',
        message: 'Something went wrong',
      });
      logger.error('Error during getting authorization', error);
    }
  };
};

export default authorization;
