/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';
import config from '@/config';

/**
 * Models
 */
import Link from '@/models/link';

/**
 * Utils
 */
import { generateBackHalf } from '@/utils';

/**
 * Types
 */
import { Request, Response } from 'express';
import type { ILink } from '@/models/link';
type RequestBody = Pick<ILink, 'title' | 'destination' | 'backHalf'>;

const createShortLink = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const {
      title,
      destination,
      backHalf = generateBackHalf(),
    } = req.body as RequestBody;

    const link = await Link.create({
      title,
      destination,
      backHalf,
      shortLink: `${config.CLIENT_ORIGIN}/${backHalf}`,
      creator: userId,
    });

    res.status(200).json({ link });
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during link creation', error);
  }
};

export default createShortLink;
