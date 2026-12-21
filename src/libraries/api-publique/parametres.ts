import { z } from 'zod';
import { autourSchema } from '@/libraries/inclusion-numerique-api/filters/autour.schema';
import { filtersSchema } from '@/libraries/inclusion-numerique-api/filters/filters.schema';
import { paginationSchema } from '@/libraries/inclusion-numerique-api/pagination';
import { LONGUEUR_MAXIMALE_DE_LA_RECHERCHE } from '@/libraries/inclusion-numerique-api/search';

export const rechercheParNom = z.object({
  q: z.string().min(1).max(LONGUEUR_MAXIMALE_DE_LA_RECHERCHE).meta({ description: 'Texte cherché dans le nom' })
});

export const listeNationale = paginationSchema(24).extend(filtersSchema.shape);

export const listeLocale = paginationSchema(10).extend(filtersSchema.shape);

export const listeAutour = autourSchema.extend(listeLocale.shape);

export const morceauDeCarte = z
  .object({
    latitude: z.coerce
      .number({ error: 'le paramètre latitude est requis et dois être un nombre, ex : ?latitude=42.1337' })
      .meta({ description: 'Latitude d’un point du morceau de carte', example: 42.1337 }),
    longitude: z.coerce
      .number({ error: 'le paramètre longitude est requis et dois être un nombre, ex : ?longitude=0.07' })
      .meta({ description: 'Longitude d’un point du morceau de carte', example: 0.07 })
  })
  .extend(filtersSchema.shape);
