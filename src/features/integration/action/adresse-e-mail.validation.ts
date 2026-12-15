import { z } from 'zod';

export const emailSchema = z.email('Adresse e-mail invalide');
