import { useQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';
import type { FC } from 'react';
import { DepartementsPage } from '@/features/cartographie/abilities/explorer-la-carte/ui/pages/DepartementsPage';
import {
  departements,
  filterDepartementsByTerritoire,
  matchingDepartementsFrom,
  regionMatchingSlug,
  regions
} from '@/libraries/collectivites';
import { TERRITOIRE_FILTER, useFilteredSearchParams } from '@/libraries/filtre-de-territoire';
import { inject } from '@/libraries/injection';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { useSearchParams } from '@/libraries/nextjs/shim';
import { useBreadcrumbItems } from '../breadcrumb/use-breadcrumb-items';
import { CARTOGRAPHIE_API } from '../injection';
import { MessageDErreur } from '../messages';

export const Page: FC = () => {
  const api = inject(CARTOGRAPHIE_API);
  const { region: regionSlug } = useParams({ from: '/with-map/$region' });
  const searchParams = useFilteredSearchParams(useSearchParams());
  const territoireFilter = inject(TERRITOIRE_FILTER);

  const region = regions.find(regionMatchingSlug(regionSlug));

  const { data: totalLieux = 0 } = useQuery({
    queryKey: ['stats', 'region', regionSlug, searchParams.toString()],
    queryFn: () => api.fetchRegionTotalLieux(regionSlug, searchParams),
    enabled: region !== undefined
  });

  const breadcrumbsItems = useBreadcrumbItems([
    { label: 'France', href: hrefWithSearchParams('/')(searchParams) },
    { label: region?.nom ?? '' }
  ]);

  if (!region) {
    return <MessageDErreur>Région non trouvée</MessageDErreur>;
  }

  const regionDepartements = departements.filter(matchingDepartementsFrom(region));
  const territoireFilteredDepartements = filterDepartementsByTerritoire({
    territoire_type: territoireFilter.type,
    territoires: territoireFilter.codes
  });
  const filteredDepartements = regionDepartements.filter((d) =>
    territoireFilteredDepartements.some((td) => td.code === d.code)
  );

  return (
    <DepartementsPage
      totalLieux={totalLieux}
      region={region}
      departements={filteredDepartements}
      breadcrumbsItems={breadcrumbsItems}
    />
  );
};
