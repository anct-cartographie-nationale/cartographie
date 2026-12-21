import { withFetch, withMap } from '@arckit/nextjs/page';
import { withPagination, withSearchParams } from '@arckit/nextjs/page/middlewares';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pageBuilder } from '@/configuration/nextjs';
import { clientEnv } from '@/env.client';
import { appendCollectivites } from '@/features/collectivites-territoriales/abilities/rattacher-un-lieu-a-son-territoire/domain/append-collectivites';
import { withRegion } from '@/features/collectivites-territoriales/middlewares/with-region';
import { fetchLieux } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/implementations/lieux-cache/fetch-lieux.query';
import { LieuxPage } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/ui/pages/LieuxPage';
import { type Region, regionMatchingSlug, regions } from '@/libraries/collectivites';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';
import { toLieuListItem } from '@/libraries/inclusion-numerique-api/transfer';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { appPageTitle } from '@/libraries/utils';
import { pageSchema } from '@/libraries/utils/page';

type PageProps = {
  params: Promise<{ region: string }>;
  searchParams?: Promise<{ page: string }>;
};

const PAGE_SIZE = 24;

export const generateStaticParams = async () => regions.map(({ slug }: Region) => ({ region: slug }));

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const region: Region | undefined = regions.find(regionMatchingSlug((await params).region));
  return region
    ? {
        title: appPageTitle(clientEnv.NEXT_PUBLIC_APP_NAME)('Liste des lieux', region.nom),
        description: `Consultez la liste de tous les lieux d'inclusion numérique de la région ${region.nom}.`
      }
    : notFound();
};

export default pageBuilder()
  .use(
    withRegion(),
    withSearchParams((raw) => filtersSchema.parse(raw))
  )
  .use(withPagination((value) => pageSchema.parse(value)))
  .use(withMap('maintenant', () => new Date()))
  .use(
    withFetch(
      'lieuxData',
      ({ region, searchParams, page, maintenant }) => fetchLieux(region)(searchParams, { page, limit: PAGE_SIZE }, maintenant),
      {
        cache: {
          cacheKey: ({ region, searchParams, page }) => ['lieuxData', 'region', region.code, searchParams, page, PAGE_SIZE],
          revalidate: false,
          tags: ['lieux']
        }
      }
    )
  )
  .render(async ({ region, lieuxData, urlSearchParams, maintenant }) => (
    <LieuxPage
      maintenant={maintenant}
      paginated={{ ...lieuxData, items: lieuxData.items.map((lieu) => toLieuListItem()(appendCollectivites(lieu))) }}
      searchParams={urlSearchParams}
      breadcrumbsItems={[
        { label: 'France', href: hrefWithSearchParams('/')(urlSearchParams, ['page']) },
        { label: region.nom }
      ]}
      mapHref={hrefWithSearchParams(`/${region.slug}`)(urlSearchParams, ['page'])}
      exportHref={hrefWithSearchParams(`/${region.slug}/lieux/exporter`)(urlSearchParams, ['page'])}
    />
  ));
