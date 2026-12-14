import type { Map as MapLibreMap, StyleSpecification } from 'maplibre-gl';
import { key } from 'piqure';

export type MapStyle = {
  style: StyleSpecification;
  addOverlays: (map: MapLibreMap) => void;
};

export const MAP_STYLE = key<MapStyle>('map-style');
