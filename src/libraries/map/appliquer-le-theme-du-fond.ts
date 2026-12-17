import type { Map as MapLibreMap } from 'maplibre-gl';
import type { couleursDuFond } from './theme-du-fond';

export const appliquerLeThemeDuFond = (carte: MapLibreMap, couleurs: ReturnType<typeof couleursDuFond>) =>
  couleurs
    .filter(({ couche }) => carte.getLayer(couche))
    .map(({ couche, propriete, valeur }) => carte.setPaintProperty(couche, propriete, valeur));
