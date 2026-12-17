import type { LieuListItem } from '@/libraries/inclusion-numerique-api/types';

export const adresseComplete = ({
  numero_voie: numeroVoie,
  repetition,
  nom_voie: nomVoie,
  code_postal: codePostal,
  commune
}: LieuListItem['adresse']): string =>
  [[[numeroVoie, repetition].filter(Boolean).join(''), nomVoie].filter(Boolean).join(' '), `${codePostal} ${commune}`]
    .filter(Boolean)
    .join(', ');
