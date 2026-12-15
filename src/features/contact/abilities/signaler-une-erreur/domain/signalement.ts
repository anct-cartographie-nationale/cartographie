import type { Courriel } from '../../../domain/courriel';
import type { LienDuLieu } from './lien-du-lieu';

export const INFORMATIONS_INEXACTES = [
  'Horaires d’ouverture',
  'Adresse',
  'Coordonnées (téléphone, e-mail, site internet)',
  'Services et types d’accompagnement proposés',
  'Le lieu est définitivement fermé',
  'Autre information'
] as const;

type InformationInexacte = (typeof INFORMATIONS_INEXACTES)[number];

export type Signalement = {
  readonly lieuNom: string;
  readonly lieuUrl: LienDuLieu;
  readonly informations: readonly InformationInexacte[];
  readonly precision: string;
  readonly email: Courriel | '';
};
