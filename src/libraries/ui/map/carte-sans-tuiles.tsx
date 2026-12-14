'use client';

import type { ReactNode } from 'react';
import { Map as MapLibre, type StyleSpecification, type ViewStateChangeEvent } from 'react-map-gl/maplibre';
import { map$, publishBoundingBox, publishMap, publishZoom } from '@/libraries/map';
import { Subscribe } from '@/libraries/reactivity';

export const STYLE_SANS_TUILES: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: 'fond', type: 'background', paint: { 'background-color': '#eeeeee' } }]
};

const publierLaCarte = ({ target }: { target: ViewStateChangeEvent['target'] }) => {
  publishZoom(target);
  publishMap(target);
};

const estAffichee = (carte: ViewStateChangeEvent['target'] | undefined): boolean => carte?.getContainer().isConnected === true;

const publierLeZoom = ({ target }: ViewStateChangeEvent) => publishZoom(target);

const publierLaZone = ({ target }: ViewStateChangeEvent) => publishBoundingBox(target);

export const CarteSansTuiles = ({ children }: { children: ReactNode }) => (
  <MapLibre
    initialViewState={{ latitude: 47.081, longitude: 2.398, zoom: 12 }}
    style={{ width: '100%', height: '320px' }}
    mapStyle={STYLE_SANS_TUILES}
    attributionControl={false}
    onLoad={publierLaCarte}
    onZoomEnd={publierLeZoom}
    onMoveEnd={publierLaZone}
  >
    <Subscribe to$={map$}>{(carte) => estAffichee(carte) && children}</Subscribe>
  </MapLibre>
);
