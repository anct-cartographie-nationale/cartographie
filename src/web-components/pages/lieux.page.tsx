import { Page as toPage, PageSize as toPageSize } from '@arckit/resultset';
import { useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { type FC, useMemo } from 'react';
import { LieuxPage } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/ui/pages/LieuxPage';
import { useFilteredSearchParams } from '@/libraries/filtre-de-territoire';
import { inject } from '@/libraries/injection';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { buildExportUrl } from '../api';
import { CARTOGRAPHIE_API } from '../injection';

const PAGE_SIZE = 24;

export const Page: FC = () => {
  const api = inject(CARTOGRAPHIE_API);
  const search = useSearch({ from: '/lieux' });
  const baseSearchParams = useMemo(() => new URLSearchParams(search), [search]);
  const searchParams = useFilteredSearchParams(baseSearchParams);
  const currentPage = search.page;

  const { data } = useQuery({
    queryKey: ['lieux', 'all', currentPage, searchParams.toString()],
    queryFn: () => api.fetchAllLieux(currentPage, PAGE_SIZE, searchParams)
  });

  return (
    <LieuxPage
      maintenant={new Date()}
      paginated={{
        items: data?.lieux ?? [],
        totalItems: data?.totalLieux ?? 0,
        currentPage: toPage(currentPage),
        pageSize: toPageSize(PAGE_SIZE)
      }}
      searchParams={searchParams}
      mapHref={hrefWithSearchParams('/')(searchParams, ['page'])}
      exportHref={buildExportUrl('/lieux/exporter', searchParams)}
    />
  );
};
