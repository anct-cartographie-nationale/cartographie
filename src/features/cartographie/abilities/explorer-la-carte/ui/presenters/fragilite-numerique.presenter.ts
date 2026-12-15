import { type Maillage, maillage, ZOOM_MAXIMAL_DES_DEPARTEMENTS, ZOOM_MINIMAL_DES_COMMUNES } from '@/libraries/map';

type Tuiles = { couche: string; minzoom: number; maxzoom: number };

const ZOOM_MAXIMAL_DES_TUILES = 14;

const TUILES_PAR_MAILLAGE: Record<Maillage, Tuiles> = {
  departement: { couche: 'department', minzoom: 0, maxzoom: ZOOM_MAXIMAL_DES_DEPARTEMENTS },
  epci: { couche: 'epci', minzoom: ZOOM_MAXIMAL_DES_DEPARTEMENTS, maxzoom: ZOOM_MINIMAL_DES_COMMUNES },
  commune: { couche: 'city', minzoom: ZOOM_MINIMAL_DES_COMMUNES, maxzoom: ZOOM_MAXIMAL_DES_TUILES }
};

export const tuilesDeFragilite = (demandee: boolean, zoom: number): Tuiles | undefined =>
  demandee ? TUILES_PAR_MAILLAGE[maillage(zoom)] : undefined;
