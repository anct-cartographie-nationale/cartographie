import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { searchMediateursByName } from '@/features/lieux-inclusion-numerique/abilities/mediateurs-search/query/search-mediateurs-by-name';
import { rechercheParNom } from '@/libraries/api-publique';

const HEURES_DE_CACHE = 6;

const SIX_HOURS = HEURES_DE_CACHE * 60 * 60;

export const GET = routeBuilder()
  .use(withSearchParams((raw) => rechercheParNom.parse(raw)))
  .use(
    withFetch('mediateurs', ({ searchParams }) => searchMediateursByName(searchParams.q), {
      cache: { cacheKey: ({ searchParams }) => ['mediateurs', searchParams.q], revalidate: SIX_HOURS }
    })
  )
  .handle(async ({ mediateurs }) => Response.json(mediateurs));
