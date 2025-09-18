/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';
import config from '@/config';

/**
 * Models
 */
import User from '@/models/user';

/**
 * Types
 */
import type { Request, Response } from 'express';

const logout = async (req: Request, res: Response): Promise<void> => {
  const userId = req.userId;

  try {
    // Set current user refreshToken to null
    await User.updateOne({ _id: userId }, { refreshToken: null });

    // Clear the cookie from client
    res.clearCookie('refreshToken', {
      maxAge: config.COOKIE_MAX_AGE,
      httpOnly: config.NODE_ENV === 'production',
      secure: true,
    });

    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during account logout', error);
  }
};

export default logout;
