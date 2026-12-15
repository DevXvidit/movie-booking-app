import { LOGIN_CODE_LENGTH } from '@movie-booking/shared';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { bearer, emailOTP } from 'better-auth/plugins';

import type { Database } from '@/db/client';
import * as schema from '@/db/schema';

const DAY_SECONDS = 24 * 60 * 60;

type BetterAuthOptions = {
  secret: string;
  baseUrl: string;
  sendCode: (email: string, code: string) => Promise<void>;
};

export function createBetterAuth(db: Database, { secret, baseUrl, sendCode }: BetterAuthOptions) {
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
        expiresIn: 5 * 60,
        allowedAttempts: 3,
        storeOTP: 'hashed',
        sendVerificationOTP: ({ email, otp }) => sendCode(email, otp),
      }),
    ],
  });
}

export type BetterAuth = ReturnType<typeof createBetterAuth>;
