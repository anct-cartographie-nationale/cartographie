import { describe, expect, it } from 'vitest';
import { rechargerUneFois } from './recharger-une-fois';

const memoireEnMemoire = (initiale: Record<string, string> = {}) => {
  const valeurs = new Map(Object.entries(initiale));
  return {
    valeurs,
    getItem: (cle: string): string | null => valeurs.get(cle) ?? null,
    setItem: (cle: string, valeur: string): void => {
      valeurs.set(cle, valeur);
    },
    removeItem: (cle: string): void => {
      valeurs.delete(cle);
    }
  };
};

const memoireInaccessible = () => {
  throw new DOMException('Accès refusé', 'SecurityError');
};

const temoinDeRechargement = () => {
  const rechargements: string[] = [];
  return { rechargements, recharger: () => rechargements.push('rechargé') };
};

describe('rechargerUneFois', () => {
  it('should reload the page on the first attempt', () => {
    const { rechargements, recharger } = temoinDeRechargement();

    const tentee = rechargerUneFois(() => memoireEnMemoire(), recharger).tenter();

    expect({ tentee, rechargements }).toStrictEqual({ tentee: true, rechargements: ['rechargé'] });
  });

  it('should remember the attempt across the reload', () => {
    const memoire = memoireEnMemoire();

    rechargerUneFois(
      () => memoire,
      () => undefined
    ).tenter();

    expect([...memoire.valeurs]).toStrictEqual([['cartographie:rechargement-apres-un-deploiement', 'tente']]);
  });

  it('should not reload again when the previous reload did not help', () => {
    const { rechargements, recharger } = temoinDeRechargement();
    const memoire = memoireEnMemoire({ 'cartographie:rechargement-apres-un-deploiement': 'tente' });

    const tentee = rechargerUneFois(() => memoire, recharger).tenter();

    expect({ tentee, rechargements }).toStrictEqual({ tentee: false, rechargements: [] });
  });

  it('should allow a new reload once an action has reached the server', () => {
    const { rechargements, recharger } = temoinDeRechargement();
    const memoire = memoireEnMemoire({ 'cartographie:rechargement-apres-un-deploiement': 'tente' });
    const rechargement = rechargerUneFois(() => memoire, recharger);

    rechargement.clore();

    expect({ tentee: rechargement.tenter(), rechargements }).toStrictEqual({ tentee: true, rechargements: ['rechargé'] });
  });

  it('should not reload when the session storage is not available', () => {
    const { rechargements, recharger } = temoinDeRechargement();

    const tentee = rechargerUneFois(memoireInaccessible, recharger).tenter();

    expect({ tentee, rechargements }).toStrictEqual({ tentee: false, rechargements: [] });
  });

  it('should close without failing when the session storage is not available', () => {
    expect(rechargerUneFois(memoireInaccessible, () => undefined).clore()).toBeUndefined();
  });
});
