/**
 * Custom modules
 */
import { logger } from '@/lib/winston';
import { verifyAccessToken } from '@/lib/jwt';

/**
 * Types
 */
import type { NextFunction, Request, Response } from 'express';
import { TokenExpiredError, JsonWebTokenError } from 'jsonwebtoken';
import { TokenPayload } from '@/lib/jwt';

const authentication = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const { authorization } = req.headers;

  if (!authorization) {
    res.status(401).json({
      code: 'AccessTokenError',
      message: 'Access token is required',
    });
    return;
  }

  const [_, accessToken] = authorization.split(' ');

  try {
    // Get userId from jwt payload
    const { userId } = verifyAccessToken(accessToken) as TokenPayload;

    // Send the userId to next controller
    req.userId = userId;

    next();
  } catch (error) {
    // Handle expired accessToken
    if (error instanceof TokenExpiredError) {
      res.status(401).json({
        code: 'AccessTokenExpired',
        message: 'Access token expired',
      });
      return;
    }

    // Handle invalid accessToken
    if (error instanceof JsonWebTokenError) {
      res.status(401).json({
        code: 'AccessTokenError',
        message: 'Invalid access token',
      });
      return;
    }

    // Unexpected server errors
    res.status(500).json({
      code: 'ServerError',
      message: 'Internal server error',
    });

    logger.error({
      message: 'Error on controll access token',
      error,
    });
  }
};

export default authentication;
