import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import cors from 'cors';

import config from '@/config';
import corsOptions from '@/lib/cors';
import router from '@/routes';
import { logger, logtail } from '@/lib/winston';
import { connectDatabase, disconnectDatabase } from '@/lib/mongoose';

const server = express();

/**
 * Use cors
 */
server.use(cors(corsOptions));

/**
 * Secure headers
 */
server.use(helmet());

/**
 * Parse JSON request bodies
 */
server.use(express.json());

/**
 * Parse URL-encoded request bodies
 */
server.use(express.urlencoded({ extended: true }));

/**
 * Set the public folder
 */

server.use(express.static(`${__dirname}/public`));

/**
 * Cookie parser
 */
server.use(cookieParser());

/**
 * Compress response
 */
server.use(compression());

(async function (): Promise<void> {
  try {
    // Connect to the database
    await connectDatabase();

    // Add routes
    server.use('/', router);

    // Start the server and listen on the configured port
    server.listen(config.PORT, () => {
      logger.info(`🚀 ~ Server listening at http://localhost:${config.PORT}`);
    });
  } catch (error) {
    logger.error('Error during server initialization:', error);

    // Exit the process to avoid running in an unstable state
    if (config.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
})();

// Handle graceful server shutdown
const serverTermination = async (signal: NodeJS.Signals): Promise<void> => {
  try {
    // Disconnect from the database
    await disconnectDatabase();

    logger.info(' 💥 ~ Server shutdown', signal);

    // Flush any remaining logs to Logtail
    await logtail.flush();

    // Exit the process cleanly
    process.exit(0);
  } catch (error) {
    logger.error(`Error during server shutdown:`, error);
  }
};

// Listen for termination signals
process.on('SIGTERM', serverTermination);
process.on('SIGINT', serverTermination);
