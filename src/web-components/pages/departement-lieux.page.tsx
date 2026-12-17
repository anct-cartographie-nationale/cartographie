import { Page as toPage, PageSize as toPageSize } from '@arckit/resultset';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useParams, useSearch } from '@tanstack/react-router';
import { type FC, useMemo } from 'react';
import { LieuxPage } from '@/features/lieux-inclusion-numerique/abilities/lister-les-lieux/ui/pages/LieuxPage';
import {
  type Departement,
  departementMatchingSlug,
  departements,
  type Region,
  regionMatchingSlug,
  regions
} from '@/libraries/collectivites';
import { useFilteredSearchParams } from '@/libraries/filtre-de-territoire';
import { inject } from '@/libraries/injection';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { buildExportUrl } from '../api';
import { useBreadcrumbItems } from '../breadcrumb/use-breadcrumb-items';
import { CARTOGRAPHIE_API } from '../injection';
import { MessageDErreur } from '../messages';

const PAGE_SIZE = 24;

export const Page: FC = () => {
  const api = inject(CARTOGRAPHIE_API);
  const { region: regionSlug, departement: departementSlug } = useParams({ from: '/$region/$departement/lieux' });
  const search = useSearch({ from: '/$region/$departement/lieux' });
  const baseSearchParams = useMemo(() => new URLSearchParams(search), [search]);
  const searchParams = useFilteredSearchParams(baseSearchParams);
  const currentPage = search.page;

  const region: Region | undefined = regions.find(regionMatchingSlug(regionSlug));
  const departement: Departement | undefined = departements.find(departementMatchingSlug(departementSlug));

  const { data } = useQuery({
    queryKey: ['lieux', 'departement', departement?.code, currentPage, PAGE_SIZE, searchParams.toString()],
    queryFn: departement ? () => api.fetchDepartementLieux(departement.code, currentPage, PAGE_SIZE, searchParams) : skipToken
  });

  const breadcrumbsItems = useBreadcrumbItems([
    { label: 'France', href: hrefWithSearchParams('/')(searchParams, ['page']) },
    { label: region?.nom ?? '', href: hrefWithSearchParams(`/${region?.slug}`)(searchParams, ['page']) },
    { label: departement?.nom ?? '' }
  ]);

  if (!(region && departement)) {
    return <MessageDErreur>Page non trouvée</MessageDErreur>;
  }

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
      breadcrumbsItems={breadcrumbsItems}
      mapHref={hrefWithSearchParams(`/${region.slug}/${departement.slug}`)(searchParams, ['page'])}
      exportHref={buildExportUrl(`/${region.slug}/${departement.slug}/lieux/exporter`, searchParams)}
    />
  );
};
