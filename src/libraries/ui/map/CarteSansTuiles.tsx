'use client';

import type { ReactNode } from 'react';
import type { ViewStateChangeEvent } from 'react-map-gl/maplibre';
import { map$, publishMap, publishVue, publishZoom } from '@/libraries/map';
import { Subscribe } from '@/libraries/reactivity/components';
import { MapLibre } from './MapLibre';
import { STYLE_SANS_TUILES } from './style-sans-tuiles';

const publierLaCarte = ({ target }: { target: ViewStateChangeEvent['target'] }) => {
  publishZoom(target);
  publishMap(target);
};

const estAffichee = (carte: ViewStateChangeEvent['target'] | undefined): boolean => carte?.getContainer().isConnected === true;

const publierLeZoom = ({ target }: ViewStateChangeEvent) => publishZoom(target);

const publierLaVue = ({ target }: ViewStateChangeEvent) => publishVue(target);

export const CarteSansTuiles = ({ children }: { children: ReactNode }) => (
  <MapLibre
    initialViewState={{ latitude: 47.081, longitude: 2.398, zoom: 12 }}
    style={{ width: '100%', height: '320px' }}
    mapStyle={STYLE_SANS_TUILES}
    attributionControl={false}
    onLoad={publierLaCarte}
    onZoomEnd={publierLeZoom}
    onMoveEnd={publierLaVue}
  >
    <Subscribe to$={map$}>{(carte) => estAffichee(carte) && children}</Subscribe>
  </MapLibre>
);
