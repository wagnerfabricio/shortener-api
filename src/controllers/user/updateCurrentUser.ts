import bcrypt from 'bcrypt';
/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';

/**
 * Models
 */
import User from '@/models/user';

/**
 * Types
 */
import type { Request, Response } from 'express';

const updateCurrentUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.userId;
    const requestToUpdate = req.body;

    if (requestToUpdate.new_password) {
      const salt = await bcrypt.genSalt();
      const hashPassword = await bcrypt.hash(
        requestToUpdate.new_password,
        salt,
      );
      requestToUpdate.password = hashPassword;
    }

    await User.updateOne({ _id: userId }, requestToUpdate);
    console.log('🚀 ~ updateCurrentUser ~ requestToUpdate:', requestToUpdate);

    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during update current user', error);
  }
};

export default updateCurrentUser;
