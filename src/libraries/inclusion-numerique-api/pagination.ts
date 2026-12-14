import { z } from 'zod';

export const paginationSchema = (limit: number) =>
  z.object({
    page: z.coerce.number().int().positive().default(1).catch(1).meta({ description: 'Numéro de la page, à partir de 1' }),
    limit: z.coerce.number().int().positive().default(limit).catch(limit).meta({ description: 'Nombre de lieux par page' })
  });
