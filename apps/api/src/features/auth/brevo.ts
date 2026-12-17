import { AppError } from '@/lib/app-error';
import { logger } from '@/lib/logger';

const SEND_URL = 'https://api.brevo.com/v3/smtp/email';

export type Email = { to: string; subject: string; text: string; html: string };
export type SendEmail = (email: Email) => Promise<void>;

type BrevoOptions = { apiKey: string; fromEmail: string; fromName: string };

export function createBrevoMailer(
  { apiKey, fromEmail, fromName }: BrevoOptions,
  fetchImpl: typeof fetch = fetch,
): SendEmail {
  async function post({ to, subject, text, html }: Email): Promise<void> {
    const response = await fetchImpl(SEND_URL, {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sender: { email: fromEmail, name: fromName },
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`Brevo answered ${response.status}: ${await response.text()}`);
  }

  return async (email) => {
    try {
      await post(email);
    } catch (error) {
      logger.error({ err: error }, 'Email was not sent');
      throw new AppError(502, 'email_not_sent', 'We could not send the email. Try again');
    }
  };
}
