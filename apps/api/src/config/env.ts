import { z } from 'zod';

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
    DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, 'must be a Postgres connection string'),
    BETTER_AUTH_SECRET: z.string().min(32, 'must be at least 32 random characters'),
    TMDB_API_KEY: z.string().min(20, 'must be the TMDB API Read Access Token'),
    RAZORPAY_KEY_ID: optional(z.string().startsWith('rzp_test_', 'must be a test key (rzp_test_…)')),
    RAZORPAY_KEY_SECRET: optional(z.string().min(10)),
    RAZORPAY_WEBHOOK_SECRET: optional(z.string().min(16)),
    BREVO_API_KEY: optional(z.string().startsWith('xkeysib-', 'must be an API key (xkeysib-…), not an SMTP key')),
    MAIL_FROM_EMAIL: optional(z.email()),
    DEMO_EMAIL: optional(z.email()),
    MOVIE_SYNC_ON_START: z.stringbool().default(true),
  })
  .refine((values) => !values.BREVO_API_KEY === !values.MAIL_FROM_EMAIL, {
    error: 'BREVO_API_KEY and MAIL_FROM_EMAIL must be set together',
  });

type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
    process.exit(1);
  }
  return result.data;
}

export const env = loadEnv();
