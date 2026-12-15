import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { withRegionRoute } from '@/features/collectivites-territoriales/middlewares/with-region-route';
import { countLieux } from '@/features/lieux-inclusion-numerique/abilities/compter-les-lieux/implementations/lieux-cache/count-lieux.query';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';

export const GET = routeBuilder()
  .use(
    withRegionRoute('slug'),
    withSearchParams((raw) => filtersSchema.parse(raw))
  )
  .use(
    withFetch('totalLieux', ({ region, searchParams }) => countLieux(region)(searchParams, new Date()), {
      cache: {
        cacheKey: ({ region, searchParams }) => ['region', region.code, searchParams],
        revalidate: false,
        tags: ['lieux']
      }
    })
  )
  .handle(async ({ totalLieux }) => Response.json({ totalLieux }));
