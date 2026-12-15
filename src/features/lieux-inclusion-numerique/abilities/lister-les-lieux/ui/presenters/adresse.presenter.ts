import type { LieuListItem } from '@/libraries/inclusion-numerique-api/types';

export const adresseComplete = ({
  numero_voie: numeroVoie,
  repetition,
  nom_voie: nomVoie,
  code_postal: codePostal,
  commune
}: LieuListItem['adresse']): string => `${numeroVoie}${repetition} ${nomVoie}, ${codePostal} ${commune}`;
