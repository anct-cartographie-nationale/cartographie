import type { Map as MapLibreMap } from 'maplibre-gl';
import { setMap, setVue, setZoom } from './streams';

export const publishVue = (map: MapLibreMap) => {
  const lngLatBounds = map.getBounds();
  setVue({
    zoom: map.getZoom(),
    boundingBox: [lngLatBounds.getWest(), lngLatBounds.getSouth(), lngLatBounds.getEast(), lngLatBounds.getNorth()]
  });
};

export const publishZoom = (map: MapLibreMap) => {
  setZoom(map.getZoom());
};

export const publishMap = (map: MapLibreMap) => {
  setMap(map);
  publishVue(map);
};
