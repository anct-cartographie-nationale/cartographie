import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { searchLieuxByName } from '@/features/lieux-inclusion-numerique/abilities/rechercher-un-lieu-par-son-nom/implementations/lieux-cache/search-lieux-by-name.query';
import { rechercheParNom } from '@/libraries/api-publique';

export const GET = routeBuilder()
  .use(withSearchParams((raw) => rechercheParNom.parse(raw)))
  .use(
    withFetch('lieux', ({ searchParams }) => searchLieuxByName(searchParams.q), {
      cache: { cacheKey: ({ searchParams }) => ['search', searchParams.q], revalidate: false, tags: ['lieux'] }
    })
  )
  .handle(async ({ lieux }) => Response.json(lieux));
