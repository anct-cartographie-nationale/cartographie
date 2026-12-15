import type { StyleSpecification } from 'react-map-gl/maplibre';

export const STYLE_SANS_TUILES: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: 'fond', type: 'background', paint: { 'background-color': '#eeeeee' } }]
};
