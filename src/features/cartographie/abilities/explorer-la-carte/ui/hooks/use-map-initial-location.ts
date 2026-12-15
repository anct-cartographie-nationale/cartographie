'use client';

import { france } from '@/libraries/collectivites';
import { inject } from '@/libraries/injection';
import { cadrage, map$, setZoom } from '@/libraries/map';
import { useTap } from '@/libraries/reactivity';
import { MAP_CONFIG } from '@/shared/injection';
import { removeHighlightDecoupageAdministratif } from '@/shared/ui/highlight-decoupage-administratif';

const defaultConfig = france.find(({ nom }): boolean => nom === 'France métropolitaine');

export const useMapInitialLocation = () => {
  const mapConfig = inject(MAP_CONFIG);
  const initialLocation = defaultConfig ? cadrage(defaultConfig, mapConfig) : null;

  useTap(map$, (map) => {
    if (!initialLocation) {
      return;
    }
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
    removeHighlightDecoupageAdministratif(map);
  });
};
