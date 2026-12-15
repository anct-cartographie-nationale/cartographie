'use client';

import type { Departement } from '@/libraries/collectivites';
import { TERRITOIRE_FILTER } from '@/libraries/filtre-de-territoire';
import { inject } from '@/libraries/injection';
import { cadrage, forgetUserMapCentre, highlightDepartement, MAP_CONFIG, map$, setZoom } from '@/libraries/map';
import { useTap } from '@/libraries/reactivity';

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
