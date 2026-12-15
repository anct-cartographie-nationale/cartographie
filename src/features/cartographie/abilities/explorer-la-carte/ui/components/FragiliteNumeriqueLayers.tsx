'use client';

import { Layer, type LayerProps, Source } from 'react-map-gl/maplibre';
import { API_BASE_URL } from '@/libraries/inclusion-numerique-api/api-base-url.key';
import { inject } from '@/libraries/injection';
import { type Maillage, maillage, ZOOM_MAXIMAL_DES_DEPARTEMENTS, ZOOM_MINIMAL_DES_COMMUNES } from '@/libraries/map';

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

const ZOOM_MAXIMAL_DES_TUILES = 14;

const TUILES_PAR_MAILLAGE: Record<Maillage, { couche: string; minzoom: number; maxzoom: number }> = {
  departement: { couche: 'department', minzoom: 0, maxzoom: ZOOM_MAXIMAL_DES_DEPARTEMENTS },
  epci: { couche: 'epci', minzoom: ZOOM_MAXIMAL_DES_DEPARTEMENTS, maxzoom: ZOOM_MINIMAL_DES_COMMUNES },
  commune: { couche: 'city', minzoom: ZOOM_MINIMAL_DES_COMMUNES, maxzoom: ZOOM_MAXIMAL_DES_TUILES }
};

const TuilesDeFragilite = ({ baseUrl, maillage }: { baseUrl: string; maillage: Maillage }) => {
  const { couche, minzoom, maxzoom } = TUILES_PAR_MAILLAGE[maillage];

  return (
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
};

export const FragiliteNumeriqueLayers = ({
  fragiliteNumeriqueLayer,
  zoom
}: {
  fragiliteNumeriqueLayer: boolean;
  zoom: number;
}) =>
  fragiliteNumeriqueLayer && (
    <TuilesDeFragilite key={maillage(zoom)} baseUrl={toAbsoluteUrl(inject(API_BASE_URL))} maillage={maillage(zoom)} />
  );
