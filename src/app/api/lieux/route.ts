import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { appendCollectivites } from '@/features/collectivites-territoriales/abilities/rattacher-un-lieu-a-son-territoire/domain/append-collectivites';
import { fetchLieux } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/implementations/lieux-cache/fetch-lieux.query';
import { listeNationale } from '@/libraries/api-publique';
import { toLieuListItem } from '@/libraries/inclusion-numerique-api/transfer/to-lieu-list-item';

export const GET = routeBuilder()
  .use(withSearchParams((raw) => listeNationale.parse(raw)))
  .use(
    withFetch(
      'lieuxData',
      ({ searchParams: { page, limit, ...filters } }) => fetchLieux()(filters, { page, limit }, new Date()),
      {
        cache: { cacheKey: ({ searchParams }) => ['lieux', searchParams], revalidate: false, tags: ['lieux'] }
      }
    )
  )
  .handle(async ({ lieuxData: { items, totalItems } }) =>
    Response.json({ lieux: items.map((lieu) => toLieuListItem()(appendCollectivites(lieu))), totalLieux: totalItems })
  );
