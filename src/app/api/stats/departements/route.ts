import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { fetchDepartementsStats } from '@/features/collectivites-territoriales/abilities/compter-les-lieux-par-territoire/implementations/lieux-cache/lieux-par-territoire.query';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';

export const GET = routeBuilder()
  .use(withSearchParams((raw) => filtersSchema.parse(raw)))
  .use(
    withFetch('departementsStats', ({ searchParams }) => fetchDepartementsStats(searchParams, new Date()), {
      cache: { cacheKey: ({ searchParams }) => ['departements', searchParams], revalidate: false, tags: ['lieux'] }
    })
  )
  .handle(async ({ departementsStats }) => Response.json(departementsStats));
