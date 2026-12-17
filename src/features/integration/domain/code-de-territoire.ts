import { z } from 'zod';
import { defineModel, type TypeOf } from '@/libraries/model';

const LONGUEUR_MAXIMALE_DU_CODE = 50;

export const CodeDeTerritoire = defineModel(z.string().min(1).max(LONGUEUR_MAXIMALE_DU_CODE).brand('CodeDeTerritoire'));

export type CodeDeTerritoire = TypeOf<typeof CodeDeTerritoire>;
