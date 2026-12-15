import type { Metadata } from 'next';
import { appVersion } from '@/configuration/app/version';
import { pageBuilder } from '@/configuration/nextjs';
import { clientEnv } from '@/env.client';
import { serverEnv } from '@/env.server';
import { IntegrerPage } from '@/features/integration/abilities/integrer-la-cartographie/ui/pages/IntegrerPage';

const DEFAULT_SITE_URL = 'https://cartographie.societenumerique.gouv.fr';

export const metadata: Metadata = {
  title: 'Intégrer la cartographie | Cartographie Nationale',
  description:
    "Générez un lien, un code d'intégration ou un QR code de la cartographie nationale des lieux d'inclusion numérique pour votre territoire."
};

export default pageBuilder().render(async () => (
  <IntegrerPage
    siteUrl={clientEnv.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL}
    version={appVersion}
    contactEmail={serverEnv.CONTACT_EMAIL_TO}
  />
));
