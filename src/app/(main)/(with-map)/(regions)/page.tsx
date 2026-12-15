import { withFetch, withMap } from '@arckit/nextjs/page';
import { withSearchParams } from '@arckit/nextjs/page/middlewares';
import { pageBuilder } from '@/configuration/nextjs';
import { RegionsPage } from '@/features/cartographie/abilities/explorer-la-carte/ui/pages/RegionsPage';
import { countLieux } from '@/features/lieux-inclusion-numerique/abilities/compter-les-lieux/implementations/lieux-cache/count-lieux.query';
import { filterRegionsByTerritoire } from '@/libraries/collectivites';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';
import { contentId } from '@/libraries/ui/blocks/skip-links/skip-links';
import { SkipLinksPortal } from '@/libraries/ui/blocks/skip-links/skip-links-portal';
import { LocationFranceIllustration } from '@/libraries/ui/pictograms/map/location-france.illustration';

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
