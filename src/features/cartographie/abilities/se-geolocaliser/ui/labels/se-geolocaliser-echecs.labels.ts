import type { ResultatDeLaGeolocalisation } from '../../domain/ports';

type EchecDeLaGeolocalisation = Exclude<ResultatDeLaGeolocalisation['statut'], 'trouvee'>;

export const SE_GEOLOCALISER_ECHECS: Readonly<Record<EchecDeLaGeolocalisation, string>> = {
  introuvable: 'Impossible de vous géolocaliser.',
  'non-supportee': 'La géolocalisation n’est pas supportée par ce navigateur.'
};
