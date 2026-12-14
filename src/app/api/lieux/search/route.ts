import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { rechercheParNom } from '@/app/api/parametres';
import { searchLieuxByName } from '@/features/lieux-inclusion-numerique/abilities/map-view/query/search-lieux-by-name.server';

export const GET = routeBuilder()
  .use(withSearchParams((raw) => rechercheParNom.parse(raw)))
  .use(
    withFetch('lieux', ({ searchParams }) => searchLieuxByName(searchParams.q), {
      cache: { cacheKey: ({ searchParams }) => ['search', searchParams.q], revalidate: false, tags: ['lieux'] }
    })
  )
  .handle(async ({ lieux }) => Response.json(lieux));
