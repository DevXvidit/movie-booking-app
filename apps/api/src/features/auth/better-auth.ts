import { LOGIN_CODE_LENGTH } from '@movie-booking/shared';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { bearer, emailOTP } from 'better-auth/plugins';

import type { Database } from '@/db/client';
import * as schema from '@/db/schema';
import { LOGIN_CODE_MINUTES } from '@/features/auth/login-code-email';

const DAY_SECONDS = 24 * 60 * 60;

type BetterAuthOptions = {
  secret: string;
  baseUrl: string;
};

export function createBetterAuth(db: Database, { secret, baseUrl }: BetterAuthOptions) {
  return betterAuth({
    secret,
    baseURL: baseUrl,
    database: drizzleAdapter(db, { provider: 'pg', schema, usePlural: true }),
    advanced: { database: { generateId: 'uuid' } },
    session: { expiresIn: 30 * DAY_SECONDS, updateAge: DAY_SECONDS },
    telemetry: { enabled: false },
    plugins: [
      bearer(),
      emailOTP({
        otpLength: LOGIN_CODE_LENGTH,
        expiresIn: LOGIN_CODE_MINUTES * 60,
        allowedAttempts: 3,
        storeOTP: 'hashed',
        sendVerificationOTP: () => Promise.reject(new Error('Login codes are sent by the auth service')),
      }),
    ],
  });
}

export type BetterAuth = ReturnType<typeof createBetterAuth>;
