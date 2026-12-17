import { z } from 'zod';
import { defineModel, type TypeOf } from '@/libraries/model';

const LONGUEUR_MAXIMALE_D_UN_COURRIEL = 254;

export const Courriel = defineModel(
  z
    .email('Adresse e-mail invalide. Exemple : nom@domaine.fr')
    .max(LONGUEUR_MAXIMALE_D_UN_COURRIEL, 'L’adresse e-mail ne doit pas dépasser 254 caractères')
    .brand('Courriel')
);

export type Courriel = TypeOf<typeof Courriel>;
