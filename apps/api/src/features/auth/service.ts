import type { CurrentUser, LoginResult } from '@movie-booking/shared';
import { isAPIError } from 'better-auth/api';
import { asc, eq } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { partnerMembers, partners, users } from '@/db/schema';
import type { BetterAuth } from '@/features/auth/better-auth';
import type { SendCode } from '@/features/auth/send-code';
import { AppError } from '@/lib/app-error';

export type AuthService = {
  sendCode: (email: string) => Promise<void>;
  login: (email: string, code: string) => Promise<LoginResult>;
  logout: (token: string) => Promise<void>;
  userFromToken: (token: string) => Promise<CurrentUser | null>;
  rename: (userId: string, name: string) => Promise<CurrentUser>;
};

const loginErrors: Record<string, AppError> = {
  INVALID_OTP: new AppError(400, 'invalid_code', 'That code is not right'),
  OTP_EXPIRED: new AppError(400, 'code_expired', 'That code has expired. Ask for a new one'),
  TOO_MANY_ATTEMPTS: new AppError(400, 'too_many_attempts', 'Too many wrong codes. Ask for a new one'),
};

function toLoginError(error: unknown): unknown {
  return (isAPIError(error) && error.body?.code && loginErrors[error.body.code]) || error;
}

function bearerHeaders(token: string) {
  return new Headers({ authorization: `Bearer ${token}` });
}

export function createAuthService(db: Database, auth: BetterAuth, sendCode: SendCode): AuthService {
  async function findUser(id: string): Promise<CurrentUser | null> {
    const [user] = await db
      .select({ id: users.id, email: users.email, name: users.name, platformRole: users.platformRole })
      .from(users)
      .where(eq(users.id, id));
    if (!user) return null;

    const memberships = await db
      .select({
        partnerId: partners.id,
        partnerName: partners.displayName,
        partnerStatus: partners.status,
        role: partnerMembers.role,
      })
      .from(partnerMembers)
      .innerJoin(partners, eq(partners.id, partnerMembers.partnerId))
      .where(eq(partnerMembers.userId, id))
      .orderBy(asc(partners.displayName));
    return { ...user, memberships };
  }

  async function getUser(id: string): Promise<CurrentUser> {
    const user = await findUser(id);
    if (!user) throw new AppError(404, 'user_not_found', 'This account does not exist');
    return user;
  }

  return {
    async sendCode(email) {
      await sendCode(email, await auth.api.createVerificationOTP({ body: { email, type: 'sign-in' } }));
    },

    async login(email, code) {
      try {
        const { token, user } = await auth.api.signInEmailOTP({ body: { email, otp: code } });
        return { token, user: await getUser(user.id) };
      } catch (error) {
        throw toLoginError(error);
      }
    },

    async logout(token) {
      await auth.api.signOut({ headers: bearerHeaders(token) });
    },

    async userFromToken(token) {
      const session = await auth.api.getSession({ headers: bearerHeaders(token) });
      return session ? findUser(session.user.id) : null;
    },

    async rename(userId, name) {
      await db.update(users).set({ name }).where(eq(users.id, userId));
      return getUser(userId);
    },
  };
}
