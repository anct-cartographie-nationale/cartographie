export type TuileIndisponible = { readonly _tag: 'TuileIndisponible'; readonly motif: number | 'reseau' | 'delai' };

const INTROUVABLE = 404;
const PASSERELLE_EN_ERREUR = 502;
const PASSERELLE_SANS_REPONSE = 504;

export const tuileIndisponible = (motif: TuileIndisponible['motif']): TuileIndisponible => ({
  _tag: 'TuileIndisponible',
  motif
});

export const tuileInconnue = (): TuileIndisponible => tuileIndisponible(INTROUVABLE);

export const estUnePanne = ({ motif }: TuileIndisponible): boolean => motif !== INTROUVABLE;

export const statutDUneTuileIndisponible = ({ motif }: TuileIndisponible): number => {
  if (motif === INTROUVABLE) {
    return INTROUVABLE;
  }
  return motif === 'delai' ? PASSERELLE_SANS_REPONSE : PASSERELLE_EN_ERREUR;
};
