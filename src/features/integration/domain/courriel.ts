import { z } from 'zod';
import { defineModel, type TypeOf } from '@/libraries/model';

export const Courriel = defineModel(z.email('Adresse e-mail invalide').brand('Courriel'));

export type Courriel = TypeOf<typeof Courriel>;
