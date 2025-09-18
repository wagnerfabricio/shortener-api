import bcrypt from 'bcrypt';

/**
 * Custom Modules
 */
import { verifyPasswordResetToken } from '@/lib/jwt';
import { logger } from '@/lib/winston';
import nodemailerTransport from '@/lib/nodemailer';
import { passResetInfoTemplate } from '@/mailTemplates/passResetInfo';

/**
 * Models
 */
import User from '@/models/user';

/**
 * Types
 */
import type { Request, Response } from 'express';
import { TokenExpiredError, JsonWebTokenError } from 'jsonwebtoken';
import { ResetLinkPayload } from '@/lib/jwt';
import type { IUser } from '@/models/user';
type RequestQuery = { token: string };
type RequestBody = Pick<IUser, 'password'>;

const resetPassword = async (req: Request, res: Response): Promise<void> => {
  const { password } = req.body as RequestBody;
  const { token } = req.query as RequestQuery;

  try {
    // Retrieve the email from the token or throw an error
    const { email } = verifyPasswordResetToken(token) as ResetLinkPayload;

    const user = await User.findOne({ email })
      .select('password passwordResetToken name')
      .exec();

    if (!user) return;

    if (!user.passwordResetToken) {
      res.status(404).json({
        code: 'TokenNotFound',
        message: 'This token is already used',
      });
      return;
    }
    const salt = await bcrypt.genSalt();
    const hasPassword = await bcrypt.hash(password, salt);

    user.password = hasPassword;
    user.passwordResetToken = null;
    await user.save();

    res.sendStatus(204);

    await nodemailerTransport.sendMail({
      from: '"Shortener" <contact@shortenerurl.com>',
      to: `${user.name} <${email}>`,
      subject: 'Password Successfully Reset',
      html: passResetInfoTemplate({ name: user.name }),
    });
  } catch (error) {
    // Handle expired token
    if (error instanceof TokenExpiredError) {
      res.status(401).json({
        code: 'ResetTokenExpired',
        message: 'Your password reset token has been expired',
      });
      return;
    }

    // Handle invalid token
    if (error instanceof JsonWebTokenError) {
      res.status(401).json({
        code: 'ResetTokenError',
        message: 'Invalid reset password token',
      });
      return;
    }

    res.status(500).json({
      code: 'InternalServerError',
      message: 'Something went wrong',
    });
    logger.error('Error during reseting password', error);
  }
};

export default resetPassword;
