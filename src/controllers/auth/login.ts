import bcrypt from 'bcrypt';

/**
 * Custom Modules
 */
import { generateAccessToken, generateRefreshToken } from '@/lib/jwt';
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
import type { IUser } from '@/models/user';
type RequestBody = Pick<IUser, 'email'>;

const login = async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body as RequestBody;

  try {
    const user = await User.findOne({ email }).exec();

    if (!user) {
      return;
    }

    const refreshToken = generateRefreshToken({ userId: user._id });
    const accessToken = generateAccessToken({ userId: user._id });

    // Update refreshToken in database
    user.refreshToken = refreshToken;
    await user.save();

    // Response refreshToken in cookies
    res.cookie('refreshToken', refreshToken, {
      httpOnly: config.NODE_ENV === 'production',
      secure: true,
      maxAge: config.COOKIE_MAX_AGE,
    });

    // Response with success status, accessToken and userInfo
    res.status(200).json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      accessToken,
    });
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during account login', error);
  }
};

export default login;
