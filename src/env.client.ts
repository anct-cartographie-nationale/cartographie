import { config, z } from 'zod';

if (typeof window !== 'undefined') {
  config({ jitless: true });
}

const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1, { message: 'NEXT_PUBLIC_APP_NAME must not be empty' }),
  NEXT_PUBLIC_BASE_PATH: z.string().default(''),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  NEXT_ASSET_PREFIX: z.string().default(''),
  NEXT_PUBLIC_MATOMO_URL: z.string().url().optional(),
  NEXT_PUBLIC_MATOMO_SITE_ID: z.string().optional(),
  NEXT_PUBLIC_SENTRY_DSN: z.union([z.string().url(), z.literal('')]).optional(),
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: z.string().optional()
});

export const clientEnv = clientEnvSchema.parse({
  NEXT_PUBLIC_APP_NAME: process.env['NEXT_PUBLIC_APP_NAME'],
  NEXT_PUBLIC_BASE_PATH: process.env['NEXT_PUBLIC_BASE_PATH'],
  NEXT_PUBLIC_SITE_URL: process.env['NEXT_PUBLIC_SITE_URL'],
  NEXT_ASSET_PREFIX: process.env['NEXT_ASSET_PREFIX'],
  NEXT_PUBLIC_MATOMO_URL: process.env['NEXT_PUBLIC_MATOMO_URL'],
  NEXT_PUBLIC_MATOMO_SITE_ID: process.env['NEXT_PUBLIC_MATOMO_SITE_ID'],
  NEXT_PUBLIC_SENTRY_DSN: process.env['NEXT_PUBLIC_SENTRY_DSN'],
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: process.env['NEXT_PUBLIC_SENTRY_ENVIRONMENT']
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;
