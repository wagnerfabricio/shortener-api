/**
 * Custom Modules
 */
import { verifyRefreshToken, generateAccessToken } from '@/lib/jwt';
import { logger } from '@/lib/winston';

/**
 * Types
 */
import type { Request, Response } from 'express';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import type { TokenPayload } from '@/lib/jwt';

const refreshToken = async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.cookies;

  // Handle case when refresh token doesn't exists
  if (!refreshToken) {
    res.status(401).json({
      code: 'Unauthorized',
      message: 'Refresh token required',
    });
    return;
  }

  try {
    const { userId } = verifyRefreshToken(refreshToken) as TokenPayload;

    const accessToken = generateAccessToken({ userId });

    res.status(200).json({
      accessToken,
    });
  } catch (error) {
    // Handle invalid refresh token
    if (error instanceof JsonWebTokenError) {
      res.status(401).json({
        code: 'RefreshTokenError',
        message: 'Invalid refresh token',
      });
      return;
    }

    // Handle expired refresh token
    if (error instanceof TokenExpiredError) {
      res.status(401).json({
        code: 'RefreshTokenExpired',
        message: 'Refresh token expired',
      });
      return;
    }

    // Unexpected server errors
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during refresh token', error);
    return;
  }
};

export default refreshToken;
