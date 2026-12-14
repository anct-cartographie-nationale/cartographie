'use client';

import type { ReactNode } from 'react';
import { Map as MapLibre, type MapProps } from 'react-map-gl/maplibre';

const STYLE_SANS_TUILES: MapProps['mapStyle'] = {
  version: 8,
  sources: {},
  layers: [{ id: 'fond', type: 'background', paint: { 'background-color': '#eeeeee' } }]
};

export const CarteSansTuiles = ({ children }: { children: ReactNode }) => (
  <MapLibre
    initialViewState={{ latitude: 47.081, longitude: 2.398, zoom: 12 }}
    style={{ width: '100%', height: '320px' }}
    mapStyle={STYLE_SANS_TUILES}
    attributionControl={false}
  >
    {children}
  </MapLibre>
);
