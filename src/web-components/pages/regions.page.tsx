import { useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { type FC, useMemo } from 'react';
import { RegionsPage } from '@/features/cartographie/abilities/explorer-la-carte/ui/pages/RegionsPage';
import { filterRegionsByTerritoire } from '@/libraries/collectivites';
import { inject } from '@/libraries/injection';
import { useFilteredSearchParams } from '@/shared/hooks';
import { TERRITOIRE_FILTER } from '@/shared/injection/keys/territoire-filter.key';
import { CARTOGRAPHIE_API } from '../injection';

export const Page: FC = () => {
  const api = inject(CARTOGRAPHIE_API);
  const search = useSearch({ strict: false }) as Record<string, string>;
  const baseSearchParams = useMemo(() => new URLSearchParams(search), [search]);
  const searchParams = useFilteredSearchParams(baseSearchParams);
  const territoireFilter = inject(TERRITOIRE_FILTER);

  const filteredRegions = filterRegionsByTerritoire({
    territoire_type: territoireFilter.type,
    territoires: territoireFilter.codes
  });

  const { data: totalLieux = 0 } = useQuery({
    queryKey: ['stats', 'total', searchParams.toString()],
    queryFn: () => api.fetchTotalLieux(searchParams)
  });

  return <RegionsPage totalLieux={totalLieux} regions={filteredRegions} />;
};
