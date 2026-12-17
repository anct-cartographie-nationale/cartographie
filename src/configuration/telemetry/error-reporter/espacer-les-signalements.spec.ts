import { describe, expect, it } from 'vitest';
import { espacerLesSignalements } from './espacer-les-signalements';

const signalementsAux = (instants: readonly (readonly [number, string])[]): string[] => {
  const recus: string[] = [];
  const horloge = instants.map(([instant]) => instant).values();
  const signaler = espacerLesSignalements((sujet) => recus.push(sujet), {
    ecartEnMs: 100,
    maintenant: () => horloge.next().value ?? 0
  });

  instants.map(([, sujet]) => signaler(sujet));

  return recus;
};

describe('espacer les signalements', () => {
  it('signale une seule fois une panne qui se répète', () => {
    expect(
      signalementsAux([
        [0, 'adresses'],
        [10, 'adresses'],
        [99, 'adresses']
      ])
    ).toEqual(['adresses']);
  });

  it('signale de nouveau une panne qui dure', () => {
    expect(
      signalementsAux([
        [0, 'adresses'],
        [100, 'adresses']
      ])
    ).toEqual(['adresses', 'adresses']);
  });

  it('signale chaque sujet séparément', () => {
    expect(
      signalementsAux([
        [0, 'adresses'],
        [10, 'lieux']
      ])
    ).toEqual(['adresses', 'lieux']);
  });
});
