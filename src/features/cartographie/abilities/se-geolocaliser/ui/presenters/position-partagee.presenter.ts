import { autourHref, autourKey } from '@/libraries/inclusion-numerique-api/filters/autour';
import type { ResultatDeLaGeolocalisation } from '../../domain/ports';
import { SE_GEOLOCALISER_ECHECS } from '../labels/se-geolocaliser-echecs.labels';

type SuiteDeLaGeolocalisation = { chemin: string; focus: string } | { message: string };

export const suiteDeLaGeolocalisation = (
  resultat: ResultatDeLaGeolocalisation,
  searchParams: URLSearchParams
): SuiteDeLaGeolocalisation => {
  if (resultat.statut !== 'trouvee') {
    return { message: SE_GEOLOCALISER_ECHECS[resultat.statut] };
  }

  const position = { lat: resultat.latitude, lng: resultat.longitude };

  return { chemin: autourHref({ ...position, geolocalise: '1' }, searchParams), focus: autourKey(position) };
};
