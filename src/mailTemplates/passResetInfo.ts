/**
 * Types
 */

type TemplateParams = {
  name?: string;
  supportLink?: string;
  companyName?: string;
  currentYear?: number;
};

export const passResetInfoTemplate = ({
  name,
  companyName = 'Fab Url Shortener',
  currentYear = new Date().getFullYear(),
}: TemplateParams) => {
  return `
  <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8"/>
        <style>
          p {
            margin: 0;
          }

          a {
            text-decoration: none !important;
            color: inherit !important;
          }

          .container {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 16px !important;
            color: #111;
            max-width: 600px;
            margin: auto;
            background-color: #fff;
          }

          .wrapper {
            border: 1px solid #ddd;
            border-radius: 16px;
            overflow: hidden;
          }

          .header,
          .footer {
            text-align: center;
          }

          .header {
            padding: 32px;
            background-color: #c5f0a4;
            color: #0f1709;
          }

          .logo {
            display: block;
            margin: 0 auto 12px;
          }

          .title {
            font-size: 20px;
            font-weight: bold;
          }

          .content {
            padding: 32px;
          }

          .button {
            display: block;
            text-align: center;
            padding: 16px;
            font-weight: bold;
            background-color: #c5f0a4;
            color: #0f1709 !important;
            border-radius: 10px;
          }

          .footer {
            margin-top: 32px;
          }

          .footer-text {
            font-size: 13px;
            color: #444;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="wrapper">
            <div class="header">
              <img
                src="https://cdn-icons-png.flaticon.com/512/5220/5220478.png"
                alt="${companyName}"
                width="36"
                height="36"
                class="logo"
              />
              <div class="title">Your password Has Been Reseted Successfully!</div>
            </div>
            <div class="content">
              <p style="margin-bottom: 20px">
                <strong>Hey ${name},</strong>
              </p>
              <p style="margin-bottom: 20px">
                Your password was successfully changed. You can now log in with your
                new credentials.
              </p>
              <p style="margin-bottom: 20px">
                If you didn't request this change, please contact us immediately so
                we can secure your account.
              </p>
              <a href="mailto:venites@yopmail.com" class="button"
                >Contact Support</a
              >
              <p style="margin-top: 20px">
                For your security, we recomend never sharing your password with
                anyone and using a strong, unique password for each service.
              </p>
            </div>
          </div>
          <div class="footer">
            <div class="footer-text">
              <p>If you need help, feel free to contact our support team</p>
              <a href="mailto:venites@yopmail.com"
                ><strong>support@urlshortener.com</strong></a
              >
            </div>
            <div style="margin-top: 12px" class="footer-text">
              ${currentYear} ${companyName} - All rights reserved
            </div>
          </div>
        </div>
      </body>
    </html>
`;
};
