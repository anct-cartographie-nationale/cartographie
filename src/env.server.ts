import { z } from 'zod';

const PORT_TCP_MAXIMAL = 65_535;

const PORT_SMTP_DE_SOUMISSION = 587;

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'feature', 'production', 'test']).default('development'),
  PROTOCOL: z.enum(['http', 'https']).default('https'),
  HOSTNAME: z.string().default('localhost'),
  PORT: z.coerce.number().int().min(1).max(PORT_TCP_MAXIMAL).nullish(),
  INCLUSION_NUMERIQUE_API_TOKEN: z.string().min(1, { message: 'INCLUSION_NUMERIQUE_API_TOKEN must not be empty' }),
  CACHE_RESET_TOKEN: z.string().min(1, { message: 'CACHE_RESET_TOKEN must not be empty' }),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().default(PORT_SMTP_DE_SOUMISSION),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  CONTACT_EMAIL_TO: z.string().email().default('carto@inclusion-numerique.anct.gouv.fr'),
  CONTACT_EMAIL_FROM: z.string().email().default('noreply@inclusion-numerique.anct.gouv.fr')
});

export const serverEnv = serverEnvSchema.parse(process.env);

export type ServerEnv = z.infer<typeof serverEnvSchema>;
