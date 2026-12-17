import { type TuileIndisponible, tuileInconnue } from './errors';

const MAILLES = ['department', 'epci', 'city'] as const;

export const ZOOM_MAXIMAL_DES_TUILES = 14;

const TAILLE_D_UNE_POSITION = 3;

const ENTIER = /^(?:0|[1-9]\d{0,4})$/;

export type MailleDeFragilite = (typeof MAILLES)[number];

export type TuileDeFragilite = {
  readonly maille: MailleDeFragilite;
  readonly z: number;
  readonly x: number;
  readonly y: number;
};

const estDansLaGrille = ({ z, x, y }: TuileDeFragilite): boolean => z <= ZOOM_MAXIMAL_DES_TUILES && Math.max(x, y) < 2 ** z;

export const tuileDeFragilite = ([nom, ...position]: readonly string[]): TuileDeFragilite | TuileIndisponible => {
  const maille = MAILLES.find((connue) => connue === nom);
  const [z, x, y] = position.map((nombre) => (ENTIER.test(nombre) ? Number(nombre) : undefined));

  if (
    maille === undefined ||
    z === undefined ||
    x === undefined ||
    y === undefined ||
    position.length > TAILLE_D_UNE_POSITION
  ) {
    return tuileInconnue();
  }

  const tuile = { maille, z, x, y };

  return estDansLaGrille(tuile) ? tuile : tuileInconnue();
};
