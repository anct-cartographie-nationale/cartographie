'use client';

import { Button } from '@arckit/daisyui/primitives';
import { useQuery } from '@tanstack/react-query';
import { Outlet, useSearch } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { MapProvider } from 'react-map-gl/maplibre';
import { LieuxOnMap } from '@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/ui/slots/LieuxOnMap.slot';
import { type Departement, departements, type Region, regions } from '@/libraries/collectivites';
import { useFilteredSearchParams } from '@/libraries/filtre-de-territoire';
import { withoutAutourParams } from '@/libraries/inclusion-numerique-api/filters/autour';
import { inject } from '@/libraries/injection';
import { cn } from '@/libraries/utils';
import type { AllStats, DepartementWithCount, RegionWithCount } from '../api';
import { CARTE, CARTOGRAPHIE_API } from '../injection';

const defaultRegions: RegionWithCount[] = (regions as Region[]).map((region) => ({
  ...region,
  nombreLieux: 0
}));

const defaultDepartements: DepartementWithCount[] = (departements as Departement[]).map((departement) => ({
  ...departement,
  nombreLieux: 0
}));

export const WithMapLayout = () => {
  const api = inject(CARTOGRAPHIE_API);
  const Carte = inject(CARTE);
  const [showMap, setShowMap] = useState(false);
  const search = useSearch({ strict: false }) as Record<string, string>;
  const baseSearchParams = useMemo(() => withoutAutourParams(new URLSearchParams(search)), [search]);
  const searchParams = useFilteredSearchParams(baseSearchParams);

  const defaultStats: AllStats = { regions: defaultRegions, departements: defaultDepartements };

  const { data: { regions: regionsWithCount, departements: departementsWithCount } = defaultStats } = useQuery({
    queryKey: ['stats', searchParams.toString()],
    queryFn: () => api.fetchAllStats(searchParams)
  });

  return (
    <div className='flex flex-col h-full'>
      <div className='flex flex-1 overflow-hidden'>
        <MapProvider>
          <div
            className={cn(
              'flex lg:flex-row flex-col lg:flex-nowrap flex-wrap w-full transition-transform duration-200 ease-in-out lg:translate-x-0',
              showMap ? '-translate-x-full' : 'translate-x-0'
            )}
          >
            <div className='lg:w-165 w-full h-full px-12 pt-8 pb-14 overflow-auto'>{<Outlet />}</div>
            <Carte regions={regionsWithCount} departements={departementsWithCount} lieuxSlot={<LieuxOnMap />} />
          </div>
        </MapProvider>
      </div>
      <Button className='lg:hidden' color='btn-primary' scale='btn-lg' onClick={() => setShowMap(!showMap)}>
        {showMap ? 'Masquer' : 'Afficher'} la carte
      </Button>
    </div>
  );
};
