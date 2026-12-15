import { routeBuilder, withFetch, withSearchParams } from '@arckit/nextjs/route';
import { appendCollectivites } from '@/features/collectivites-territoriales/abilities/rattacher-un-lieu-a-son-territoire/domain/append-collectivites';
import { withRegionRoute } from '@/features/collectivites-territoriales/middlewares/with-region-route';
import { fetchLieux } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/implementations/lieux-cache/fetch-lieux.query';
import { listeNationale } from '@/libraries/api-publique';
import { toLieuListItem } from '@/libraries/inclusion-numerique-api/transfer/to-lieu-list-item';

export const GET = routeBuilder()
  .use(
    withRegionRoute('slug'),
    withSearchParams((raw) => listeNationale.parse(raw))
  )
  .use(
    withFetch(
      'lieuxData',
      ({ region, searchParams: { page, limit, ...filters } }) => fetchLieux(region)(filters, { page, limit }, new Date()),
      {
        cache: {
          cacheKey: ({ region, searchParams }) => ['lieux', 'region', region.code, searchParams],
          revalidate: false,
          tags: ['lieux']
        }
      }
    )
  )
  .handle(async ({ lieuxData: { items, totalItems } }) =>
    Response.json({ lieux: items.map((lieu) => toLieuListItem()(appendCollectivites(lieu))), totalLieux: totalItems })
  );
