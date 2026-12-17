import type { Email } from '@/features/auth/brevo';

export const APP_NAME = 'Movie Booking';
export const LOGIN_CODE_MINUTES = 5;

export function loginCodeEmail(to: string, code: string): Email {
  const lifetime = `It works for ${LOGIN_CODE_MINUTES} minutes and can be used once.`;
  const ignore = 'If you did not ask for this code, you can ignore this email.';
  return {
    to,
    subject: `${code} is your ${APP_NAME} login code`,
    text: `Your ${APP_NAME} login code is ${code}.\n\n${lifetime}\n\n${ignore}`,
    html: `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background:#f5f2f3;font-family:Arial,Helvetica,sans-serif;color:#1d1518">
    <div style="max-width:440px;margin:0 auto;padding:32px;background:#ffffff;border-radius:20px">
      <p style="margin:0 0 24px;font-size:16px;font-weight:bold">${APP_NAME}</p>
      <p style="margin:0 0 12px;font-size:16px">Your login code is</p>
      <p style="margin:0 0 24px;font-size:36px;font-weight:bold;letter-spacing:8px">${code}</p>
      <p style="margin:0 0 12px;font-size:14px;line-height:21px;color:#5c4f54">${lifetime}</p>
      <p style="margin:0;font-size:14px;line-height:21px;color:#5c4f54">${ignore}</p>
    </div>
  </body>
</html>`,
  };
}
