import { layoutBuilder, withFetch, withSearchParamsFromHeaders } from '@arckit/nextjs/layout';
import { lieuxParTerritoire } from '@/features/collectivites-territoriales/abilities/compter-les-lieux-par-territoire/implementations/lieux-cache/lieux-par-territoire.query';
import { filtersSchema } from '@/libraries/inclusion-numerique-api';
import { ClientLayout } from './client.layout';

export default layoutBuilder()
  .use(withSearchParamsFromHeaders((raw) => filtersSchema.parse(raw)))
  .use(
    withFetch('stats', ({ searchParams }) => lieuxParTerritoire(searchParams, new Date()), {
      cache: { cacheKey: ({ searchParams }) => ['stats', searchParams], revalidate: false, tags: ['lieux'] }
    })
  )
  .render(async ({ stats: { regions, departements } }, { children }) => (
    <ClientLayout regions={regions} departements={departements}>
      {children}
    </ClientLayout>
  ));
