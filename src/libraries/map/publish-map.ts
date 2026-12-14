import type { Map as MapLibreMap } from 'maplibre-gl';
import { setBoundingBox, setMap, setZoom } from './streams';

export const publishBoundingBox = (map: MapLibreMap) => {
  const lngLatBounds = map.getBounds();
  setBoundingBox([lngLatBounds.getWest(), lngLatBounds.getSouth(), lngLatBounds.getEast(), lngLatBounds.getNorth()]);
};

export const publishZoom = (map: MapLibreMap) => {
  setZoom(map.getZoom());
};

export const publishMap = (map: MapLibreMap) => {
  setMap(map);
  publishBoundingBox(map);
};
