import { routeBuilder, withFetch, withMap, withRequired, withSearchParams } from '@arckit/nextjs/route';
import { appendCollectivites } from '@/features/collectivites-territoriales/abilities/rattacher-un-lieu-a-son-territoire/domain/append-collectivites';
import { fetchLieuxAutour } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/implementations/lieux-cache/fetch-lieux.query';
import { listeLocale } from '@/libraries/api-publique';
import { autourLocalisation } from '@/libraries/inclusion-numerique-api/filters/autour';
import { autourSchema } from '@/libraries/inclusion-numerique-api/filters/autour.schema';
import { toLieuListItem } from '@/libraries/inclusion-numerique-api/transfer';

export const GET = routeBuilder()
  .use(withSearchParams())
  .use(withMap('autour', ({ searchParams }) => autourSchema.safeParse(searchParams).data))
  .use(withRequired('autour'))
  .use(withMap('query', ({ searchParams }) => listeLocale.parse(searchParams)))
  .use(
    withFetch('lieuxData', ({ autour: { lat, lng }, query: { page, limit, ...filters } }) =>
      fetchLieuxAutour({ latitude: lat, longitude: lng })(filters, { page, limit }, new Date())
    )
  )
  .handle(async ({ autour, lieuxData: { items, totalItems } }) =>
    Response.json({
      lieux: items.map((lieu) => toLieuListItem(autourLocalisation(autour))(appendCollectivites(lieu))),
      totalLieux: totalItems
    })
  );
