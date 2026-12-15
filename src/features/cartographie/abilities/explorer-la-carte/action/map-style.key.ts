import type { Map as MapLibreMap, StyleSpecification } from 'maplibre-gl';
import { key } from 'piqure';
import type { MapStyle } from '../domain/ports';

export type MapLibreStyle = MapStyle<StyleSpecification, MapLibreMap>;

export const MAP_STYLE = key<MapLibreStyle>('map-style');
