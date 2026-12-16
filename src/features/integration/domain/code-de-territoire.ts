import { z } from 'zod';
import { defineModel, type TypeOf } from '@/libraries/model';

export const CodeDeTerritoire = defineModel(z.string().min(1).brand('CodeDeTerritoire'));

export type CodeDeTerritoire = TypeOf<typeof CodeDeTerritoire>;
