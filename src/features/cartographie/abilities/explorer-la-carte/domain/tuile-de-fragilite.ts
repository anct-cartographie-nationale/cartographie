import { z } from 'zod';
import { type TuileIndisponible, tuileInconnue } from './errors';

export const ZOOM_MAXIMAL_DES_TUILES = 14;

const CHIFFRES_MAXIMUM = 5;

const entier = z
  .string()
  .max(CHIFFRES_MAXIMUM)
  .regex(/^(?:0|[1-9]\d*)$/)
  .transform(Number);

const tuile = z
  .tuple([z.enum(['department', 'epci', 'city']), entier, entier, entier])
  .refine(([, zoom, x, y]) => zoom <= ZOOM_MAXIMAL_DES_TUILES && Math.max(x, y) < 2 ** zoom)
  .transform(([maille, zoom, x, y]) => ({ maille, z: zoom, x, y }));

export type TuileDeFragilite = Readonly<z.infer<typeof tuile>>;

export type MailleDeFragilite = TuileDeFragilite['maille'];

export const tuileDeFragilite = (segments: readonly string[]): TuileDeFragilite | TuileIndisponible => {
  const { success, data } = tuile.safeParse(segments);

  return success ? data : tuileInconnue();
};
