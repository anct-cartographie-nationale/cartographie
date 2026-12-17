import { z } from 'zod';
import { defineModel, type TypeOf } from '@/libraries/model';

const LONGUEUR_MAXIMALE_DU_LIEN = 5000;

export const LienDuLieu = defineModel(
  z
    .url({ protocol: /^https?$/ })
    .max(LONGUEUR_MAXIMALE_DU_LIEN)
    .brand('LienDuLieu')
);

export type LienDuLieu = TypeOf<typeof LienDuLieu>;
