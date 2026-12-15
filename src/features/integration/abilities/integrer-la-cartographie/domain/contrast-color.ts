const LIGHT = '#ffffff';
const DARK = '#1e1e1e';
const LUMINANCE_THRESHOLD = 0.5;
const DIESE_INITIAL = /^#/;
const HEXADECIMAL_SUR_SIX_CHIFFRES = /^[0-9a-f]{6}$/;

const CHIFFRES_D_UN_HEXADECIMAL_COURT = 3;
const BASE_HEXADECIMALE = 16;
const VALEUR_MAXIMALE_D_UN_CANAL = 255;
const POIDS_DU_ROUGE = 0.2126;
const POIDS_DU_VERT = 0.7152;
const POIDS_DU_BLEU = 0.0722;

const expandShortHex = (hex: string): string =>
  hex.length === CHIFFRES_D_UN_HEXADECIMAL_COURT ? [...hex].map((c) => c + c).join('') : hex;

const channel = (hex: string, index: number): number =>
  Number.parseInt(hex.slice(index * 2, index * 2 + 2), BASE_HEXADECIMALE) / VALEUR_MAXIMALE_D_UN_CANAL;

const relativeLuminance = (hex: string): number =>
  POIDS_DU_ROUGE * channel(hex, 0) + POIDS_DU_VERT * channel(hex, 1) + POIDS_DU_BLEU * channel(hex, 2);

export const contrastColor = (color: string): string => {
  const hex = expandShortHex(color.replace(DIESE_INITIAL, '').toLowerCase());
  if (!HEXADECIMAL_SUR_SIX_CHIFFRES.test(hex)) {
    return LIGHT;
  }
  return relativeLuminance(hex) > LUMINANCE_THRESHOLD ? DARK : LIGHT;
};
