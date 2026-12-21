import { Page as toPage, PageSize as toPageSize } from '@arckit/resultset';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import type { FC } from 'react';
import { LieuxAutourPage } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/ui/pages/LieuxAutourPage';
import {
  autourBreadcrumbs,
  withNearestCommune
} from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/ui/presenters/autour.presenter';
import { useFilteredSearchParams } from '@/libraries/filtre-de-territoire';
import { withoutAutourParams } from '@/libraries/inclusion-numerique-api/filters/autour';
import { autourSchema } from '@/libraries/inclusion-numerique-api/filters/autour.schema';
import { inject } from '@/libraries/injection';
import { useSearchParams } from '@/libraries/nextjs/shim';
import { useBreadcrumbItems } from '../breadcrumb/use-breadcrumb-items';
import { CARTOGRAPHIE_API } from '../injection';
import { MessageDErreur } from '../messages';

const PAGE_SIZE = 10;

export const Page: FC = () => {
  const api = inject(CARTOGRAPHIE_API);
  const { page: currentPage } = useSearch({ from: '/with-map/autour' });
  const baseSearchParams = useSearchParams();
  const searchParams = useFilteredSearchParams(baseSearchParams);
  const autour = autourSchema.safeParse(Object.fromEntries(baseSearchParams)).data;

  const { data } = useQuery({
    queryKey: ['lieux', 'autour', currentPage, searchParams.toString()],
    queryFn: autour ? () => api.fetchLieuxAutour(currentPage, PAGE_SIZE, searchParams) : skipToken
  });

  const filters = withoutAutourParams(searchParams);
  filters.delete('page');
  const breadcrumbsItems = useBreadcrumbItems(
    autour ? autourBreadcrumbs(withNearestCommune(autour, data?.lieux ?? []), filters) : []
  );

  if (!autour) {
    return <MessageDErreur>Page non trouvée</MessageDErreur>;
  }

  return (
    <LieuxAutourPage
      maintenant={new Date()}
      paginated={{
        items: data?.lieux ?? [],
        totalItems: data?.totalLieux ?? 0,
        currentPage: toPage(currentPage),
        pageSize: toPageSize(PAGE_SIZE)
      }}
      autour={autour}
      breadcrumbsItems={breadcrumbsItems}
    />
  );
};
