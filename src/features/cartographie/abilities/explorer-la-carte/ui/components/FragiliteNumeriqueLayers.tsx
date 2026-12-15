'use client';

import { Layer, type LayerProps, Source } from 'react-map-gl/maplibre';
import { API_BASE_URL } from '@/libraries/inclusion-numerique-api/api-base-url.key';
import { inject } from '@/libraries/injection';
import { tuilesDeFragilite } from '../presenters/fragilite-numerique.presenter';

const toAbsoluteUrl = (baseUrl: string): string => {
  if (baseUrl.startsWith('http')) {
    return baseUrl;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${baseUrl}`;
  }
  return baseUrl;
};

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

type Tuiles = NonNullable<ReturnType<typeof tuilesDeFragilite>>;

const TuilesDeFragilite = ({ baseUrl, tuiles: { couche, minzoom, maxzoom } }: { baseUrl: string; tuiles: Tuiles }) => (
  <Source
    id='fragilite'
    type='vector'
    minzoom={minzoom}
    maxzoom={maxzoom}
    tiles={[`${baseUrl}/fragilite-numerique/${couche}/{z}/{x}/{y}`]}
  >
    <Layer {...layerStyle} source-layer={couche} />
  </Source>
);

export const FragiliteNumeriqueLayers = ({
  fragiliteNumeriqueLayer,
  zoom
}: {
  fragiliteNumeriqueLayer: boolean;
  zoom: number;
}) => {
  const tuiles = tuilesDeFragilite(fragiliteNumeriqueLayer, zoom);

  return tuiles && <TuilesDeFragilite key={tuiles.couche} baseUrl={toAbsoluteUrl(inject(API_BASE_URL))} tuiles={tuiles} />;
};
