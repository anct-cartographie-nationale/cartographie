import type { Courriel } from '../../../domain/courriel';

export const STATUTS = [
  "Structure d'inclusion numérique",
  'Médiateur numérique',
  'Conseiller numérique',
  'Coordinateur Conseiller numérique',
  'Usager',
  'Autre'
] as const;

export const TYPES_DE_DEMANDE = [
  'Demander de mettre à jour une page',
  'Demander de supprimer une information',
  'Renseignements sur un lieu',
  'Bug'
] as const;

type Statut = (typeof STATUTS)[number];

export type TypeDeDemande = (typeof TYPES_DE_DEMANDE)[number];

export type DemandeDeContact = {
  readonly prenom: string;
  readonly nom: string;
  readonly email: Courriel;
  readonly statut: Statut;
  readonly pageUrl: string;
  readonly typeDemande: TypeDeDemande;
  readonly description: string;
};
