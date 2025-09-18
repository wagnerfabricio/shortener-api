import jwt, { JwtPayload } from 'jsonwebtoken';

/**
 * Custom Modules
 */
import config from '@/config';

/**
 * Types
 */
import type { Types } from 'mongoose';
export type TokenPayload = { userId: Types.ObjectId };
export type ResetLinkPayload = { email: string };

/**
 * Generate JWT Access Token with 30 minutes expiration
 * @param payload - Token payload
 * @returns JWT Access Token
 */
const generateAccessToken = (payload: TokenPayload): string => {
  const token = jwt.sign(payload, config.JWT_ACCESS_SECRET, {
    expiresIn: '30m',
  });
  return token;
};

/**
 * Generate JWT Refresh Token with 7 days expiration
 * @param payload - Token payload
 * @returns JWT Refresh Token
 */
const generateRefreshToken = (payload: TokenPayload): string => {
  const token = jwt.sign(payload, config.JWT_REFRESH_SECRET, {
    expiresIn: '7d',
  });
  return token;
};

/**
 * Verify accessToken
 * @param accessToken
 */
const verifyAccessToken = (accessToken: string): string | JwtPayload => {
  return jwt.verify(accessToken, config.JWT_ACCESS_SECRET);
};

/**
 * Verify refreshToken
 * @param refreshToken
 */
const verifyRefreshToken = (refreshToken: string): string | JwtPayload => {
  return jwt.verify(refreshToken, config.JWT_REFRESH_SECRET);
};

export {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
