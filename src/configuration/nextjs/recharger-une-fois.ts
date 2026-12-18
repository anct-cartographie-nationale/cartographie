type Memoire = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const MARQUEUR = 'cartographie:rechargement-apres-un-deploiement';

const sansException = <T>(operation: () => T, aDefaut: T): T => {
  try {
    return operation();
  } catch {
    return aDefaut;
  }
};

const marquerLaPremiereTentative = (memoire: Memoire): boolean => {
  if (memoire.getItem(MARQUEUR) !== null) {
    return false;
  }
  memoire.setItem(MARQUEUR, 'tente');
  return true;
};

export const rechargerUneFois = (memoire: () => Memoire, recharger: () => void) => ({
  tenter: (): boolean => {
    const premiereTentative = sansException(() => marquerLaPremiereTentative(memoire()), false);
    if (premiereTentative) {
      recharger();
    }
    return premiereTentative;
  },
  clore: (): void => sansException(() => memoire().removeItem(MARQUEUR), undefined)
});
