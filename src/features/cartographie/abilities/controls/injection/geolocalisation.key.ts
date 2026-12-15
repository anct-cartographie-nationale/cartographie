import { key } from 'piqure';

export type ResultatDeLaGeolocalisation =
  | { statut: 'trouvee'; latitude: number; longitude: number }
  | { statut: 'introuvable' }
  | { statut: 'non-supportee' };

export type Geolocalisation = () => Promise<ResultatDeLaGeolocalisation>;

export const GEOLOCALISATION = key<Geolocalisation>('geolocalisation');
