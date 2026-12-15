'use client';

import type { Departement } from '@/libraries/collectivites';
import { inject } from '@/libraries/injection';
import { cadrage, forgetUserMapCentre, map$, setZoom } from '@/libraries/map';
import { useTap } from '@/libraries/reactivity';
import { MAP_CONFIG, TERRITOIRE_FILTER } from '@/shared/injection';
import { highlightDepartement } from '@/shared/ui/highlight-decoupage-administratif';

export const useMapDepartementLocation = (departement: Departement) => {
  const mapConfig = inject(MAP_CONFIG);
  const initialLocation = cadrage(departement, inject(TERRITOIRE_FILTER).type === 'regions' ? {} : mapConfig);

  useTap(map$, (map) => {
    forgetUserMapCentre();
    setZoom(initialLocation.zoom);
    if (!map) {
      return;
    }
    map.flyTo({
      center: [initialLocation.longitude, initialLocation.latitude],
      zoom: initialLocation.zoom,
      duration: 400
    });
    if (!map.isStyleLoaded()) {
      return;
    }
    highlightDepartement(map, departement.code);
  });
};
