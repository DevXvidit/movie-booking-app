import type { SendEmail } from '@/features/auth/brevo';
import { loginCodeEmail } from '@/features/auth/login-code-email';
import { logger } from '@/lib/logger';

const UNREACHABLE_ADDRESS = /[@.]example\.(com|net|org)$/;

export type SendCode = (email: string, code: string) => Promise<void>;

export function createCodeSender(sendEmail: SendEmail | null): SendCode {
  return async (email, code) => {
    if (!sendEmail || UNREACHABLE_ADDRESS.test(email)) {
      logger.info(`Login code for ${email}: ${code}`);
      return;
    }
    await sendEmail(loginCodeEmail(email, code));
  };
}
