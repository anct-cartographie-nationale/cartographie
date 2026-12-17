import type { Rubrique } from '../../domain/plan-du-site';

export const RUBRIQUES_DU_PLAN: Readonly<Record<Rubrique, string>> = {
  Recherche: 'Trouver un lieu',
  Territoires: 'Régions et départements',
  Informations: 'Informations et services'
};
