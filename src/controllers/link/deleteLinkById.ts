/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';

/**
 * Models
 */
import Link from '@/models/link';

/**
 * Types
 */
import type { Request, Response } from 'express';

const deleteLinkById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { linkId } = req.params;
    const userId = req.userId;

    const isLinkAvailable = Link.exists({ _id: linkId }).exec();

    if (!isLinkAvailable) {
      res.status(404).json({
        code: 'NotFound',
        message: `No link found with ID: ${linkId}. Please verify the ID and try again.`,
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

    await Link.deleteOne({ _id: linkId });

    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during delete link by id', error);
  }
};

export default deleteLinkById;
