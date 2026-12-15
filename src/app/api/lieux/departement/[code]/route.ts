import { routeBuilder, withFetch, withMap, withParams, withRequired, withSearchParams } from '@arckit/nextjs/route';
import { appendCollectivites } from '@/features/collectivites-territoriales/abilities/rattacher-un-lieu-a-son-territoire/domain/append-collectivites';
import { fetchLieux } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/implementations/lieux-cache/fetch-lieux.query';
import { listeLocale } from '@/libraries/api-publique';
import { departementMatchingCode, departements } from '@/libraries/collectivites';
import { toLieuListItem } from '@/libraries/inclusion-numerique-api/transfer/to-lieu-list-item';

export const GET = routeBuilder()
  .use(withSearchParams((raw) => listeLocale.parse(raw)))
  .use(withParams('code'))
  .use(withMap('departement', ({ code }) => departements.find(departementMatchingCode(code))))
  .use(withRequired('departement'))
  .use(
    withFetch(
      'lieuxData',
      ({ departement, searchParams: { page, limit, ...filters } }) =>
        fetchLieux(departement)(filters, { page, limit }, new Date()),
      {
        cache: {
          cacheKey: ({ departement, searchParams }) => ['lieux', 'departement', departement.code, searchParams],
          revalidate: false,
          tags: ['lieux']
        }
      }
    )
  )
  .handle(async ({ lieuxData: { items, totalItems } }) =>
    Response.json({ lieux: items.map((lieu) => toLieuListItem()(appendCollectivites(lieu))), totalLieux: totalItems })
  );
