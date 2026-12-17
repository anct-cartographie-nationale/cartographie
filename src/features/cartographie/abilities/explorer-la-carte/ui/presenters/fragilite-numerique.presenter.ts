import { type Maillage, maillage, ZOOM_MAXIMAL_DES_DEPARTEMENTS, ZOOM_MINIMAL_DES_COMMUNES } from '@/libraries/map';
import { type MailleDeFragilite, ZOOM_MAXIMAL_DES_TUILES } from '../../domain/tuile-de-fragilite';

type Tuiles = { couche: MailleDeFragilite; minzoom: number; maxzoom: number };

const TUILES_PAR_MAILLAGE: Record<Maillage, Tuiles> = {
  departement: { couche: 'department', minzoom: 0, maxzoom: ZOOM_MAXIMAL_DES_DEPARTEMENTS },
  epci: { couche: 'epci', minzoom: ZOOM_MAXIMAL_DES_DEPARTEMENTS, maxzoom: ZOOM_MINIMAL_DES_COMMUNES },
  commune: { couche: 'city', minzoom: ZOOM_MINIMAL_DES_COMMUNES, maxzoom: ZOOM_MAXIMAL_DES_TUILES }
};

export const tuilesDeFragilite = (demandee: boolean, zoom: number): Tuiles | undefined =>
  demandee ? TUILES_PAR_MAILLAGE[maillage(zoom)] : undefined;
