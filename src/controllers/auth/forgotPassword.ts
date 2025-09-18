/**
 * Custom Modules
 */
import { logger } from '@/lib/winston';
import config from '@/config';
import { generatePasswordResetToken } from '@/lib/jwt';
import nodemailerTransport from '@/lib/nodemailer';
import { resetPasswordTemplate } from '@/mailTemplates/resetPassword';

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

  try {
    const passwordResetToken = generatePasswordResetToken({ email });

    const user = await User.findOne({ email })
      .select('name passwordResetToken')
      .exec();

    // Handle case when user not found
    if (!user) return;

    // Send the reset token to user email
    await nodemailerTransport.sendMail({
      from: '"Shortener" <contact@shortenerurl.com>',
      to: email,
      subject: 'Password Reset Request',
      html: resetPasswordTemplate({
        name: user.name,
        resetLink: `${config.CLIENT_ORIGIN}/reset-password?token=${passwordResetToken}`,
      }),
    });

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
