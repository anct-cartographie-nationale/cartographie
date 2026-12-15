import { afterEach, describe, expect, it } from 'vitest';
import { endLoad, load$, setRequetesEnCours, startLoad } from './load.stream';

const etatsPendant = (chargement: () => void): boolean[] => {
  const etats: boolean[] = [];
  const abonnement = load$.subscribe((etat) => etats.push(etat));
  chargement();
  abonnement.unsubscribe();
  return etats;
};

afterEach(() => {
  endLoad();
  setRequetesEnCours(0);
});

describe('load$', () => {
  it('should be at rest before any loading', () => {
    expect(etatsPendant(() => undefined)).toStrictEqual([false]);
  });

  it('should load from the start to the end of an action', () => {
    const etats = etatsPendant(() => {
      startLoad();
      endLoad();
    });

    expect(etats).toStrictEqual([false, true, false]);
  });

  it('should load until the last request is answered', () => {
    const etats = etatsPendant(() => {
      setRequetesEnCours(1);
      setRequetesEnCours(2);
      setRequetesEnCours(1);
      setRequetesEnCours(0);
    });

    expect(etats).toStrictEqual([false, true, false]);
  });

  it('should keep loading when the action ends before its requests', () => {
    const etats = etatsPendant(() => {
      startLoad();
      setRequetesEnCours(1);
      endLoad();
    });

    expect(etats).toStrictEqual([false, true]);
  });
});
