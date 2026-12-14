'use client';

import { addOverlay, mapStyles, Overlay } from 'carte-facile';
import type { MapStyle } from '../injection';

export const carteFacileMapStyle: MapStyle = {
  style: mapStyles.simple,
  addOverlays: (map) => addOverlay(map, Overlay.administrativeBoundaries)
};
