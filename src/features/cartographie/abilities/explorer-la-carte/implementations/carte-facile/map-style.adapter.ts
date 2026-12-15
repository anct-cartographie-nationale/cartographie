'use client';

import { addOverlay, mapStyles, Overlay } from 'carte-facile';
import type { MapStyle } from '../../domain/ports';

export const carteFacileMapStyle: MapStyle<typeof mapStyles.simple, Parameters<typeof addOverlay>[0]> = {
  style: mapStyles.simple,
  addOverlays: (map) => addOverlay(map, Overlay.administrativeBoundaries)
};
