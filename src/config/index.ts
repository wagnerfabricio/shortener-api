import dotenv from 'dotenv';

dotenv.config();

/**
 * Constants
 */
const CORS_WHITELIST = ['https://example1.com'];
const _1H_IN_MS = 60 * 60 * 1000;
const _7D_IN_MS = 1000 * 60 * 60 * 24 * 7;

const config = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_WHITELIST,
  LOGTAIL_SOURCE_TOKEN: process.env.LOGTAIL_SOURCE_TOKEN,
  LOGTAIL_INGESTING_HOST: process.env.LOGTAIL_INGESTING_HOST,
  WINDOW_MS: _1H_IN_MS,
  COOKIE_MAX_AGE: _7D_IN_MS,
  MONGO_CONNECTION_URI: process.env.MONGO_CONNECTION_URI || '',
  WHITELISTED_EMAILS: process.env.WHITELISTED_EMAILS?.split(',') || [],
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET!,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET!,
  JWT_PASSWORD_RESET_SECRET: process.env.JWT_PASSWORD_RESET_SECRET!,
  SMTP_AUTH_USERNAME: process.env.SMTP_AUTH_USERNAME!,
  SMTP_AUTH_PASS: process.env.SMTP_AUTH_PASS!,
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN!,
};

export default config;
