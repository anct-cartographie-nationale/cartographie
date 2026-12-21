import { z } from 'zod';

const LATITUDE_MAXIMALE = 90;

const LONGITUDE_MAXIMALE = 180;

const LONGUEUR_MAXIMALE_DE_L_ADRESSE = 200;

const coordinate = (min: number, max: number) => z.string().min(1).transform(Number).pipe(z.number().min(min).max(max));

export const autourSchema = z.object({
  lat: coordinate(-LATITUDE_MAXIMALE, LATITUDE_MAXIMALE).meta({ description: 'Latitude du point de recherche' }),
  lng: coordinate(-LONGITUDE_MAXIMALE, LONGITUDE_MAXIMALE).meta({ description: 'Longitude du point de recherche' }),
  adresse: z
    .string()
    .trim()
    .min(1)
    .max(LONGUEUR_MAXIMALE_DE_L_ADRESSE)
    .optional()
    .catch(undefined)
    .meta({ description: 'Adresse cherchée' }),
  commune: z
    .string()
    .regex(/^(\d{5}|2[AB]\d{3})$/)
    .optional()
    .catch(undefined)
    .meta({ description: 'Code INSEE de la commune cherchée' }),
  geolocalise: z.literal('1').optional().catch(undefined).meta({ description: 'Position issue de la géolocalisation' })
});

export type Autour = z.infer<typeof autourSchema>;
