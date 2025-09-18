/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';
import config from '@/config';
import { generatePasswordResetToken } from '@/lib/jwt';

/**
 * Models
 */
import User from '@/models/user';

/**
 * Types
 */
import type { Request, Response } from 'express';
import type { IUser } from '@/models/user';
type RequestBody = Pick<IUser, 'email'>;

const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body as RequestBody;
  console.log('🚀 ~ forgotPassword ~ req.body:', req.body);
  console.log('🚀 ~ forgotPassword ~ email:', email);

  try {
    const passwordResetToken = generatePasswordResetToken({ email });

    const user = await User.findOne({ email })
      .select('name passwordResetToken')
      .exec();

    // Handle case when user not found
    if (!user) return;

    // Send the reset token to user email
    //TODO: Add nodemailer to send emails;

    // Store the reset token in user data and save
    user.passwordResetToken = passwordResetToken;
    await user.save();

    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during forgot password', error);
  }
};

export default forgotPassword;
