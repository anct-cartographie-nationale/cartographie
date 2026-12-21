import { withFetch, withMap } from '@arckit/nextjs/page';
import { withPagination, withSearchParams } from '@arckit/nextjs/page/middlewares';
import type { Metadata } from 'next';
import { pageBuilder } from '@/configuration/nextjs';
import { clientEnv } from '@/env.client';
import { appendCollectivites } from '@/features/collectivites-territoriales/abilities/rattacher-un-lieu-a-son-territoire/domain/append-collectivites';
import { fetchLieux } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/implementations/lieux-cache/fetch-lieux.query';
import { LieuxPage } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/ui/pages/LieuxPage';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';
import { toLieuListItem } from '@/libraries/inclusion-numerique-api/transfer';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { appPageTitle } from '@/libraries/utils';
import { pageSchema } from '@/libraries/utils/page';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: appPageTitle(clientEnv.NEXT_PUBLIC_APP_NAME)('Liste des lieux', 'France'),
  description: "Consultez la liste de tous les lieux d'inclusion numérique de France."
});

const PAGE_SIZE = 24;

export default pageBuilder()
  .use(withSearchParams((raw) => filtersSchema.parse(raw)))
  .use(withPagination((value) => pageSchema.parse(value)))
  .use(withMap('maintenant', () => new Date()))
  .use(
    withFetch(
      'lieuxData',
      ({ searchParams, page, maintenant }) => fetchLieux()(searchParams, { page, limit: PAGE_SIZE }, maintenant),
      {
        cache: {
          cacheKey: ({ searchParams, page }) => ['lieuxData', searchParams, page, PAGE_SIZE],
          revalidate: false,
          tags: ['lieux']
        }
      }
    )
  )
  .render(async ({ lieuxData, urlSearchParams, maintenant }) => (
    <LieuxPage
      maintenant={maintenant}
      paginated={{ ...lieuxData, items: lieuxData.items.map((lieu) => toLieuListItem()(appendCollectivites(lieu))) }}
      searchParams={urlSearchParams}
      mapHref={hrefWithSearchParams('/')(urlSearchParams, ['page'])}
      exportHref={hrefWithSearchParams('/lieux/exporter')(urlSearchParams, ['page'])}
    />
  ));
