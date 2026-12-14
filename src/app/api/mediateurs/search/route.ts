import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { searchMediateursByName } from '@/features/lieux-inclusion-numerique/abilities/mediateurs-search/query/search-mediateurs-by-name';
import { rechercheParNom } from '@/libraries/api-publique';

const SIX_HOURS = 6 * 60 * 60;

export const GET = routeBuilder()
  .use(withSearchParams((raw) => rechercheParNom.parse(raw)))
  .use(
    withFetch('mediateurs', ({ searchParams }) => searchMediateursByName(searchParams.q), {
      cache: { cacheKey: ({ searchParams }) => ['mediateurs', searchParams.q], revalidate: SIX_HOURS }
    })
  )
  .handle(async ({ mediateurs }) => Response.json(mediateurs));
