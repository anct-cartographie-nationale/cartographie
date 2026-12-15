const ZOOM_MAXIMAL_DES_REGIONS = 7;

export const ZOOM_MAXIMAL_DES_DEPARTEMENTS = 9;

export const ZOOM_MINIMAL_DES_COMMUNES = 12;

type NiveauDeDetail = 'regions' | 'departements' | 'lieux';

export type Maillage = 'departement' | 'epci' | 'commune';

const NIVEAUX_JUSQU_AU_ZOOM: readonly { niveau: NiveauDeDetail; zoomMaximal: number }[] = [
  { niveau: 'regions', zoomMaximal: ZOOM_MAXIMAL_DES_REGIONS },
  { niveau: 'departements', zoomMaximal: ZOOM_MAXIMAL_DES_DEPARTEMENTS }
];

export const niveauDeDetail = (zoom: number): NiveauDeDetail =>
  NIVEAUX_JUSQU_AU_ZOOM.find(({ zoomMaximal }) => zoom <= zoomMaximal)?.niveau ?? 'lieux';

const maillageDesLieux = (zoom: number): Maillage => (zoom < ZOOM_MINIMAL_DES_COMMUNES ? 'epci' : 'commune');

export const maillage = (zoom: number): Maillage => (niveauDeDetail(zoom) === 'lieux' ? maillageDesLieux(zoom) : 'departement');
