import { routeBuilder, withFetch, withParams, withRequired } from '@arckit/nextjs/route';
import { appendCollectivites } from '@/features/collectivites-territoriales/abilities/rattacher-un-lieu-a-son-territoire/domain/append-collectivites';
import { fetchLieuDetails } from '@/features/lieux-inclusion-numerique/abilities/consulter-la-fiche-d-un-lieu/implementations/lieux-cache/fetch-lieu-details.query';
import { toLieuDetails } from '@/libraries/inclusion-numerique-api/transfer/to-lieu-details';

export const GET = routeBuilder()
  .use(withParams('id'))
  .use(
    withFetch('lieu', ({ id }) => fetchLieuDetails(id), {
      cache: { cacheKey: ({ id }) => ['lieu', id], revalidate: false, tags: ['lieux'] }
    })
  )
  .use(withRequired('lieu'))
  .handle(async ({ lieu }) => Response.json(toLieuDetails(appendCollectivites(lieu))));
