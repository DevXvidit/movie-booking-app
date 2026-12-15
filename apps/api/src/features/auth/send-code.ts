import { logger } from '@/lib/logger';

export async function logLoginCode(email: string, code: string) {
  logger.info(`Login code for ${email}: ${code}`);
}
