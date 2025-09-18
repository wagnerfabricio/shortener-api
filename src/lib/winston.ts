import { createLogger, format, transports, transport } from 'winston';
import { Logtail } from '@logtail/node';
import { LogtailTransport } from '@logtail/winston';

import config from '@/config';

const transportation: transport[] = [];

// Throw error if source token or host is not provided
if (!config.LOGTAIL_SOURCE_TOKEN || !config.LOGTAIL_INGESTING_HOST) {
  throw new Error('Logtail source token or ingesting host is not provided.');
}

const logtail = new Logtail(config.LOGTAIL_SOURCE_TOKEN, {
  endpoint: config.LOGTAIL_INGESTING_HOST,
});

// in production environment, push LogtailTransport to winston transport.
if (config.NODE_ENV === 'production') {
  transportation.push(new LogtailTransport(logtail));
}

const { combine, timestamp, printf, label, colorize } = format;
if (config.NODE_ENV === 'development') {
  transportation.push(
    new transports.Console({
      format: combine(
        colorize({ all: true }),
        label(),
        timestamp({ format: 'DD MMMM HH:mm:ss' }),
        printf(({ level, message, timestamp }) => {
          return `${timestamp} [${level}]: ${message}`;
        }),
      ),
    }),
  );
}

// Create a winston logger with the selected transports
const logger = createLogger({
  transports: transportation,
});

export { logtail, logger };
