/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';

/**
 * Models
 */
import User from '@/models/user';
import Link from '@/models/link';

/**
 * Types
 */
import type { Request, Response } from 'express';

const deleteCurrentUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.userId;

    await Link.deleteMany({ creator: userId });
    await User.deleteOne({ _id: userId });

    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during deleting current user', error);
  }
};

export default deleteCurrentUser;
