import nodemailer from 'nodemailer';

/**
 * Custom Modules
 */
import config from '@/config';

// Create a reusable transporter object using SMTP transport for sending emails
const nodemailerTransport = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  auth: {
    user: config.SMTP_AUTH_USERNAME,
    pass: config.SMTP_AUTH_PASS,
  },
});

export default nodemailerTransport;
