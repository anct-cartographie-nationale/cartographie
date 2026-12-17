'use client';

import type { ComponentProps } from 'react';
import { Map as MapLibreAnglais } from 'react-map-gl/maplibre';

const TEXTES_DE_LA_CARTE = {
  'AttributionControl.MapFeedback': 'Signaler une erreur sur le fond de carte',
  'AttributionControl.ToggleAttribution': 'Afficher ou masquer les sources de la carte',
  'Map.Title': 'Carte',
  'Marker.Title': 'Repère sur la carte',
  'NavigationControl.ZoomIn': 'Zoomer',
  'NavigationControl.ZoomOut': 'Dézoomer',
  'Popup.Close': 'Fermer'
};

export const MapLibre = (props: ComponentProps<typeof MapLibreAnglais>) => (
  <MapLibreAnglais locale={TEXTES_DE_LA_CARTE} {...props} />
);
