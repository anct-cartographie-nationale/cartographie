import { withFetch, withMap } from '@arckit/nextjs/page';
import { withSearchParams } from '@arckit/nextjs/page/middlewares';
import type { Metadata } from 'next';
import { pageBuilder } from '@/configuration/nextjs';
import { clientEnv } from '@/env.client';
import { RegionsPage } from '@/features/cartographie/abilities/explorer-la-carte/ui/pages/RegionsPage';
import { countLieux } from '@/features/lieux-inclusion-numerique/abilities/compter-les-lieux/implementations/lieux-cache/count-lieux.query';
import { filterRegionsByTerritoire } from '@/libraries/collectivites';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';
import { contentId, SkipLinksPortal } from '@/libraries/ui/blocks';
import { LocationFranceIllustration } from '@/libraries/ui/pictograms';
import { appPageTitle } from '@/libraries/utils';

export const metadata: Metadata = {
  title: appPageTitle(clientEnv.NEXT_PUBLIC_APP_NAME)('France')
};

export default pageBuilder()
  .use(withSearchParams((raw) => filtersSchema.parse(raw)))
  .use(
    withFetch('totalLieux', ({ searchParams }) => countLieux()(searchParams, new Date()), {
      cache: { cacheKey: ({ searchParams }) => ['totalLieux', searchParams], revalidate: false, tags: ['lieux'] }
    }),
    withMap('regions', ({ searchParams }) => filterRegionsByTerritoire(searchParams))
  )
  .render(async ({ totalLieux, regions }) => (
    <>
      <SkipLinksPortal />
      <main id={contentId} className='flex flex-col justify-between h-full gap-16'>
        <div>
          <LocationFranceIllustration className='mb-6 mt-18' />
          <h1 className='mb-12 text-3xl text-base-title font-light'>
            <span className='font-bold'>
              {totalLieux} {"lieux d'inclusion numérique"}
            </span>
          </h1>
          <RegionsPage totalLieux={totalLieux} regions={regions} />
        </div>
      </main>
    </>
  ));
