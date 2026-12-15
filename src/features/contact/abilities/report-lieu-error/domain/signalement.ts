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
  readonly lieuUrl: string;
  readonly informations: InformationInexacte[];
  readonly precision: string;
  readonly email: string;
};
