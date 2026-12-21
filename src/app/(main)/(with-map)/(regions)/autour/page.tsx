import { withFetch, withMap } from '@arckit/nextjs/page';
import { withDecode, withPagination, withSearchParams } from '@arckit/nextjs/page/middlewares';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pageBuilder } from '@/configuration/nextjs';
import { clientEnv } from '@/env.client';
import { appendCollectivites } from '@/features/collectivites-territoriales/abilities/rattacher-un-lieu-a-son-territoire/domain/append-collectivites';
import { fetchLieuxAutour } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/implementations/lieux-cache/fetch-lieux.query';
import { LieuxAutourPage } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/ui/pages/LieuxAutourPage';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';
import { autourLocalisation } from '@/libraries/inclusion-numerique-api/filters/autour';
import { autourSchema } from '@/libraries/inclusion-numerique-api/filters/autour.schema';
import { toLieuListItem } from '@/libraries/inclusion-numerique-api/transfer';
import { appPageTitle } from '@/libraries/utils';
import { pageSchema } from '@/libraries/utils/page';

const PAGE_SIZE = 10;

export const metadata: Metadata = {
  title: appPageTitle(clientEnv.NEXT_PUBLIC_APP_NAME)('Lieux les plus proches de votre recherche'),
  description: "Consultez les lieux d'inclusion numérique les plus proches de votre recherche.",
  robots: { index: false, follow: true }
};

export default pageBuilder()
  .use(withSearchParams())
  .use(withDecode('searchParams', filtersSchema.extend(autourSchema.shape), notFound))
  .use(withPagination((value) => pageSchema.parse(value)))
  .use(withMap('maintenant', () => new Date()))
  .use(
    withFetch('lieuxData', ({ searchParams, page, maintenant }) =>
      fetchLieuxAutour({ latitude: searchParams.lat, longitude: searchParams.lng })(
        searchParams,
        { page, limit: PAGE_SIZE },
        maintenant
      )
    )
  )
  .render(async ({ searchParams: { lat, lng, adresse, commune, geolocalise }, lieuxData, maintenant }) => (
    <LieuxAutourPage
      maintenant={maintenant}
      paginated={{
        ...lieuxData,
        items: lieuxData.items.map((lieu) =>
          toLieuListItem(autourLocalisation({ lat, lng, adresse, commune, geolocalise }))(appendCollectivites(lieu))
        )
      }}
      autour={{ lat, lng, adresse, commune, geolocalise }}
    />
  ));
