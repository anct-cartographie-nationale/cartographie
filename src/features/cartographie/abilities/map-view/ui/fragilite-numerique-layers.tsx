'use client';

import { Layer, type LayerProps, Source } from 'react-map-gl/maplibre';
import { inject } from '@/libraries/injection';
import { API_BASE_URL } from '@/shared/injection';

const toAbsoluteUrl = (baseUrl: string): string => {
  if (baseUrl.startsWith('http')) {
    return baseUrl;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${baseUrl}`;
  }
  return baseUrl;
};

const ZOOM_MAXIMAL_DES_DEPARTEMENTS = 9;

const ZOOM_MINIMAL_DES_COMMUNES = 12;

const COULEURS_PAR_SCORE: readonly { score: number; couleur: string }[] = [
  { score: 0, couleur: '#4a6bae' },
  { score: 2, couleur: '#5f8ec7' },
  { score: 4, couleur: '#aac4e6' },
  { score: 6, couleur: '#ebb5bd' },
  { score: 8, couleur: '#dd7480' },
  { score: 10, couleur: '#d95c5e' }
];

const layerStyle: LayerProps = {
  id: 'fragilite-fill',
  type: 'fill',
  source: 'fragilite',
  paint: {
    'fill-color': [
      'interpolate',
      ['linear'],
      ['get', 'score'],
      ...COULEURS_PAR_SCORE.flatMap(({ score, couleur }) => [score, couleur])
    ],
    'fill-opacity': 0.6
  }
};

const departementLayerStyle: LayerProps = {
  ...layerStyle,
  'source-layer': 'department'
};

const epciLayerStyle: LayerProps = {
  ...layerStyle,
  'source-layer': 'epci'
};

const cityLayerStyle: LayerProps = {
  ...layerStyle,
  'source-layer': 'city'
};

export const FragiliteNumeriqueLayers = ({
  fragiliteNumeriqueLayer,
  zoom
}: {
  fragiliteNumeriqueLayer: boolean;
  zoom: number;
}) => {
  const baseUrl = toAbsoluteUrl(inject(API_BASE_URL));

  return (
    <>
      {fragiliteNumeriqueLayer && zoom <= ZOOM_MAXIMAL_DES_DEPARTEMENTS && (
        <Source
          id='fragilite'
          type='vector'
          minzoom={0}
          maxzoom={9}
          tiles={[`${baseUrl}/fragilite-numerique/department/{z}/{x}/{y}`]}
        >
          <Layer {...departementLayerStyle} />
        </Source>
      )}
      {fragiliteNumeriqueLayer && zoom > ZOOM_MAXIMAL_DES_DEPARTEMENTS && zoom < ZOOM_MINIMAL_DES_COMMUNES && (
        <Source
          id='fragilite'
          type='vector'
          minzoom={9}
          maxzoom={12}
          tiles={[`${baseUrl}/fragilite-numerique/epci/{z}/{x}/{y}`]}
        >
          <Layer {...epciLayerStyle} />
        </Source>
      )}
      {fragiliteNumeriqueLayer && zoom >= ZOOM_MINIMAL_DES_COMMUNES && (
        <Source
          id='fragilite'
          type='vector'
          minzoom={12}
          maxzoom={14}
          tiles={[`${baseUrl}/fragilite-numerique/city/{z}/{x}/{y}`]}
        >
          <Layer {...cityLayerStyle} />
        </Source>
      )}
    </>
  );
};
