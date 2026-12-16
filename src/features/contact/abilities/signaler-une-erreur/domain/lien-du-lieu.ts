import { z } from 'zod';
import { defineModel, type TypeOf } from '@/libraries/model';

export const LienDuLieu = defineModel(z.url({ protocol: /^https?$/ }).brand('LienDuLieu'));

export type LienDuLieu = TypeOf<typeof LienDuLieu>;
