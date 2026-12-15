import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { fetchLieuxForChunkServer } from '@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/implementations/lieux-cache/fetch-lieux-for-chunk.query';
import { morceauDeCarte } from '@/libraries/api-publique';

export const GET = routeBuilder()
  .use(withSearchParams((raw) => morceauDeCarte.parse(raw)))
  .use(
    withFetch(
      'lieux',
      ({ searchParams: { latitude, longitude, ...filters } }) =>
        fetchLieuxForChunkServer([longitude, latitude], filters, new Date()),
      { cache: { cacheKey: ({ searchParams }) => ['chunk', searchParams], revalidate: false, tags: ['lieux'] } }
    )
  )
  .handle(async ({ lieux }) => Response.json(lieux));
