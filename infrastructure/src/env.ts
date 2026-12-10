import * as dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const envSchema = z.object({
  GITHUB_SHA: z.string().optional(),
  SCW_ACCESS_KEY: z.string().min(1, { message: 'Scaleway access key must not be empty' }),
  SCW_SECRET_KEY: z.string().min(1, { message: 'Scaleway secret key must not be empty' }),
  SCW_DEFAULT_PROJECT_ID: z.string().min(1, { message: 'Scaleway project id must not be empty' }),
  TAGS: z
    .string()
    .min(1, { message: 'Tags must not be empty' })
    .transform((val) =>
      val
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
    ),
  INCLUSION_NUMERIQUE_API_TOKEN: z.string().min(1, { message: 'ANCT DataSpace API token must not be empty' }),
  CACHE_RESET_TOKEN: z.string().min(1, { message: 'Cache reset token must not be empty' }),
  NEXT_PUBLIC_APP_NAME: z.string().min(1, { message: 'Application name must not be empty' }),
  NEXT_ASSET_PREFIX: z.string().min(1, { message: 'Asset prefix must not be empty' }),
  NEXT_PUBLIC_MATOMO_URL: z.string().min(1, { message: 'Matomo URL must not be empty' }),
  NEXT_PUBLIC_MATOMO_SITE_ID: z.string().min(1, { message: 'Matomo site id must not be empty' }),
  NEXT_PUBLIC_SENTRY_DSN: z.string().min(1, { message: 'Sentry DSN must not be empty' }),
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: z.string().min(1, { message: 'Sentry environment must not be empty' })
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
