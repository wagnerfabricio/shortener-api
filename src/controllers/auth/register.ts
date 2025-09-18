import bcrypt from 'bcrypt';

/**
 * Custom modules
 */
import { logger } from '@/lib/winston';
import config from '@/config';
import { generateMongooseId } from '@/utils';
import { generateRefreshToken, generateAccessToken } from '@/lib/jwt';

/**
 * Models
 */
import User from '@/models/user';

/**
 * Types
 */
import type { Request, Response } from 'express';
import type { IUser } from '@/models/user';
type RequestBody = Pick<IUser, 'name' | 'email' | 'password' | 'role'>;

const register = async (req: Request, res: Response): Promise<void> => {
  const { name, email, password, role } = req.body as RequestBody;

  if (role === 'admin' && !config.WHITELISTED_EMAILS.includes(email)) {
    res.status(400).json({
      code: 'BadRequest',
      message: 'You are not allowed to create an admin account',
    });
    return;
  }

  const salt = await bcrypt.genSalt();
  const hashedPassword = await bcrypt.hash(password, salt);

  try {
    // Generate custom mongoose id
    const userId = generateMongooseId();

    // Generate refreshToken for registered user
    const refreshToken = generateRefreshToken({ userId });

    // Generate accessToken for registered user
    const accessToken = generateAccessToken({ userId });

    // Create user
    const user = await User.create({
      _id: userId,
      name,
      email,
      password: hashedPassword,
      role,
      refreshToken,
    });

    // Response refreshToken in cookies
    res.cookie('refreshToken', refreshToken, {
      httpOnly: config.NODE_ENV === 'production',
      secure: true,
      maxAge: config.COOKIE_MAX_AGE,
    });

    // Response with success status, accessToken and user info
    res.status(201).json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        passwordResetToken: user.passwordResetToken,
        role: user.role,
      },
      accessToken,
    });
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during user registration', error);
  }
};

export default register;
