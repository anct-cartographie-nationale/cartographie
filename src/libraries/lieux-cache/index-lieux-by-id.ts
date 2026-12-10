import type { LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';

type Lieu = LieuxRouteResponse[number];

const lieuHerite = (lieu: Lieu): [string, Lieu][] =>
  lieu.id_cartographie_nationale != null && lieu.id_cartographie_nationale !== ''
    ? [[lieu.id_cartographie_nationale, lieu]]
    : [];

export const indexLieuxById = (lieux: LieuxRouteResponse): Map<string, Lieu> =>
  new Map<string, Lieu>([
    ...lieux.toReversed().flatMap(lieuHerite),
    ...lieux.map((lieu: Lieu): [string, Lieu] => [lieu.id, lieu])
  ]);
