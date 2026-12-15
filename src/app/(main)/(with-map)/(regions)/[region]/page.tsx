import { withFetch } from '@arckit/nextjs/page';
import { withSearchParams } from '@arckit/nextjs/page/middlewares';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pageBuilder } from '@/configuration/nextjs';
import { clientEnv } from '@/env.client';
import { DepartementsPage } from '@/features/cartographie/abilities/explorer-la-carte/ui/pages/DepartementsPage';
import { withRegion } from '@/features/collectivites-territoriales/middlewares/with-region';
import { countLieux } from '@/features/lieux-inclusion-numerique/abilities/compter-les-lieux/implementations/lieux-cache/count-lieux.query';
import {
  filterDepartementsByTerritoire,
  matchingDepartementsFrom,
  type Region,
  regionMatchingSlug,
  regions
} from '@/libraries/collectivites';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';
import { contentId } from '@/libraries/ui/blocks/skip-links/skip-links';
import { SkipLinksPortal } from '@/libraries/ui/blocks/skip-links/skip-links-portal';
import { LocationFranceIllustration } from '@/libraries/ui/pictograms/map/location-france.illustration';
import { appPageTitle } from '@/libraries/utils';

type PageProps = {
  searchParams?: Promise<{ page: string }>;
  params: Promise<{ region: string }>;
};

export const generateStaticParams = () => regions.map(({ slug }: Region) => ({ region: slug }));

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const region: Region | undefined = regions.find(regionMatchingSlug((await params).region));
  return region
    ? {
        title: appPageTitle(clientEnv.NEXT_PUBLIC_APP_NAME)(region.nom),
        description: `Consultez les lieux d'inclusion numérique de la région ${region.nom}.`
      }
    : notFound();
};

export default pageBuilder()
  .use(
    withRegion(),
    withSearchParams((raw) => filtersSchema.parse(raw))
  )
  .use(
    withFetch('totalLieux', ({ region, searchParams }) => countLieux(region)(searchParams, new Date()), {
      cache: {
        cacheKey: ({ region, searchParams }) => ['totalLieux', region.code, searchParams],
        revalidate: false,
        tags: ['lieux']
      }
    }),
    withFetch('departements', ({ region, searchParams }) =>
      Promise.resolve(filterDepartementsByTerritoire(searchParams).filter(matchingDepartementsFrom(region)))
    )
  )
  .render(async ({ region, totalLieux, departements }) => (
    <>
      <SkipLinksPortal />
      <main id={contentId} className='flex flex-col justify-between h-full gap-16'>
        <div>
          <DepartementsPage totalLieux={totalLieux} region={region} departements={departements}>
            <LocationFranceIllustration className='mt-10 mb-6' />
            <h1 className='mb-12 text-3xl text-base-title font-light'>
              {region.nom}
              <br />
              <span className='font-bold'>
                {totalLieux} {"lieux d'inclusion numérique"}
              </span>
            </h1>
          </DepartementsPage>
        </div>
      </main>
    </>
  ));
