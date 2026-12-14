import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { morceauDeCarte } from '@/app/api/parametres';
import { fetchLieuxForChunkServer } from '@/features/lieux-inclusion-numerique/abilities/map-view/query/fetch-lieux-for-chunk.server';

export const GET = routeBuilder()
  .use(withSearchParams((raw) => morceauDeCarte.parse(raw)))
  .use(
    withFetch(
      'lieux',
      ({ searchParams: { latitude, longitude, ...filters } }) => fetchLieuxForChunkServer([longitude, latitude], filters),
      { cache: { cacheKey: ({ searchParams }) => ['chunk', searchParams], revalidate: false, tags: ['lieux'] } }
    )
  )
  .handle(async ({ lieux }) => Response.json(lieux));
