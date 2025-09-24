/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';

/**
 * Models
 */
import Link from '@/models/link';

/**
 * Tyes
 */
import type { Request, Response } from 'express';
import type { ILink } from '@/models/link';
type RequestBody = Pick<ILink, 'title' | 'destination' | 'backHalf'>;

const updateLinkById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { linkId } = req.params;
    const userId = req.userId;
    const bodyContent = req.body as RequestBody;

    const isLinkAvailable = await Link.exists({ _id: linkId }).exec();

    if (!isLinkAvailable) {
      res.status(404).json({
        code: 'NotFound',
        message: 'This link is not available',
      });
      return;
    }

    const isLinkCreator = await Link.exists({
      _id: linkId,
      creator: userId,
    }).exec();

    if (!isLinkCreator) {
      res.status(403).json({
        code: 'AccessDenied',
        message: "You don't have permission to modify this link",
      });
      return;
    }

    const newLink = await Link.findOneAndUpdate({ _id: linkId }, bodyContent, {
      new: true,
    });

    res.status(200).json({
      newLink,
    });
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during update link by id', error);
  }
};

export default updateLinkById;
