'use client';

import type { Region } from '@/libraries/collectivites';
import { inject } from '@/libraries/injection';
import { cadrage, forgetUserMapCentre, map$, setZoom } from '@/libraries/map';
import { useTap } from '@/libraries/reactivity';
import { MAP_CONFIG } from '@/shared/injection';
import { highlightRegion } from '@/shared/ui/highlight-decoupage-administratif';

export const useMapRegionLocation = (region: Region) => {
  const initialLocation = cadrage(region, inject(MAP_CONFIG));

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
    highlightRegion(map, region.code);
  });
};
