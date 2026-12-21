import { describe, expect, it } from 'vitest';
import { chargementAvecRepli } from './chargement-avec-repli';

const Composant = () => null;

const Repli = () => null;

describe('chargementAvecRepli', () => {
  it('gives the loaded component', async () => {
    const signalees: Error[] = [];

    const charge = await chargementAvecRepli(
      () => Promise.resolve(Composant),
      Repli,
      (erreur) => signalees.push(erreur)
    )();

    expect(charge.default).toBe(Composant);
    expect(signalees).toStrictEqual([]);
  });

  it('gives the fallback and reports the error when the component cannot be loaded', async () => {
    const signalees: Error[] = [];

    const charge = await chargementAvecRepli(
      () => Promise.reject(new Error('réseau')),
      Repli,
      (erreur) => signalees.push(erreur)
    )();

    expect(charge.default).toBe(Repli);
    expect(signalees.map(({ message }) => message)).toStrictEqual(['réseau']);
  });

  it('reports a rejection that is not an error as an error', async () => {
    const signalees: Error[] = [];

    await chargementAvecRepli(
      () => Promise.reject('hors ligne'),
      Repli,
      (erreur) => signalees.push(erreur)
    )();

    expect(signalees.map(({ message }) => message)).toStrictEqual(['hors ligne']);
  });
});
