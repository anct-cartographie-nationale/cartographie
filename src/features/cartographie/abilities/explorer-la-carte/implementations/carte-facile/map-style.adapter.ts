'use client';

import { addOverlay, mapOverlays, mapStyles, Overlay } from 'carte-facile';
import type { MapStyle } from '../../domain/ports';

export const carteFacileMapStyle: MapStyle<typeof mapStyles.simple, Parameters<typeof addOverlay>[0]> = {
  style: mapStyles.simple,
  couches: [...mapStyles.simple.layers, ...mapOverlays[Overlay.administrativeBoundaries].neutral.layers],
  addOverlays: (map) => addOverlay(map, Overlay.administrativeBoundaries)
};
