import { clientEnv } from '@/env.client';

export const siteUrl: string = clientEnv.NEXT_PUBLIC_SITE_URL ?? 'https://cartographie.societenumerique.gouv.fr';
