import { rateLimit } from 'express-rate-limit';

import config from '@/config';

import type { RateLimitRequestHandler, Options } from 'express-rate-limit';

type RateLimitType = 'basic' | 'auth' | 'passReset';

// Default rate limit configuration applied for all types

const defaultLimitOpt: Partial<Options> = {
  windowMs: config.WINDOW_MS, // 1 hour window
  legacyHeaders: false,
  standardHeaders: true,
};

// Map holding specific rate limit options based on type
const rateLimitOpt = new Map<RateLimitType, Partial<Options>>([
  ['basic', { ...defaultLimitOpt, limit: 100 }], // 100 requests per window for basit type
  ['auth', { ...defaultLimitOpt, limit: 10 }], // 10 requests per window for auth type
  ['passReset', { ...defaultLimitOpt, limit: 3 }], // 3 requests per window for passReset type
]);

// Function to get rate limit middleware based on type
const expressRateLimit = (type: RateLimitType): RateLimitRequestHandler => {
  return rateLimit(rateLimitOpt.get(type)); // Retrieve config from map and return middleware
};

export default expressRateLimit;
