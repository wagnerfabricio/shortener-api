import mongoose from 'mongoose';

import config from '@/config';
import { logger } from '@/lib/winston';

import type { ConnectOptions } from 'mongoose';

/**
 * Mongo connection options
 */

const connectionOptions: ConnectOptions = {
  serverApi: {
    version: '1',
    strict: true,
    deprecationErrors: true,
  },
  dbName: 'shortener',
};

const connectDatabase = async (): Promise<void> => {
  if (!config.MONGO_CONNECTION_URI) {
    throw new Error(
      'MONGO_CONNECTION_URI is not defined in environment variables',
    );
  }

  try {
    await mongoose.connect(config.MONGO_CONNECTION_URI, connectionOptions);
    logger.info(' 💾 Database connected successfully');
  } catch (error) {
    logger.error(' ❌ Database connection error:', error);
  }
};

const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    logger.info(' 💾 Database disconnected successfully');
  } catch (error) {
    logger.error(' ❌ Database disconnection error:', error);
  }
};

export { connectDatabase, disconnectDatabase };
