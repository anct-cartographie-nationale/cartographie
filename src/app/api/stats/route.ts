import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { lieuxParTerritoire } from '@/features/collectivites-territoriales/abilities/compter-les-lieux-par-territoire/implementations/lieux-cache/lieux-par-territoire.query';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';

export const GET = routeBuilder()
  .use(withSearchParams((raw) => filtersSchema.parse(raw)))
  .use(
    withFetch('stats', ({ searchParams }) => lieuxParTerritoire(searchParams, new Date()), {
      cache: { cacheKey: ({ searchParams }) => ['stats', searchParams], revalidate: false, tags: ['lieux'] }
    })
  )
  .handle(async ({ stats }) => Response.json(stats));
