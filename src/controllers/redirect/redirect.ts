/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';

/**
 * Models
 */
import Link from '@/models/link';
import User from '@/models/user';

/**
 * Types
 */
import type { Request, Response } from 'express';

const redirect = async (req: Request, res: Response): Promise<void> => {
  try {
    const { backHalf } = req.params;
    const backHalfExist = await Link.exists({ backHalf }).exec();
    console.log('🚀 ~ redirect ~ backHalfExist:', backHalfExist);

    if (!backHalfExist) {
      res.status(404).json({
        code: 'NotFound',
        message: 'Link not found',
      });
      return;
    }

    const link = await Link.findById(backHalfExist._id)
      .select('destination creator totalVisitCount')
      .exec();

    if (!link) return;
    console.log('🚀 ~ redirect ~ link:', link);

    link.totalVisitCount++;
    await link?.save();

    const user = await User.findById(link.creator)
      .select('totalVisitCount')
      .exec();

    if (!user) return;

    user.totalVisitCount++;
    await user.save();

    res.redirect(
      link.destination.startsWith('http')
        ? link.destination
        : `https://${link.destination}`,
    );
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during redirect link', error);
  }
};

export default redirect;
