import { describe, expect, it } from 'vitest';
import { estDansLaVue } from './est-dans-la-vue';

const FRANCE_METROPOLITAINE = { boundingBox: [-5, 41, 10, 51] as [number, number, number, number] };

describe('marqueur dans la vue de la carte', () => {
  it.each([
    { lieu: 'Bourges', latitude: 47.08, longitude: 2.4, attendu: true },
    { lieu: 'la Guadeloupe', latitude: 16.25, longitude: -61.58, attendu: false },
    { lieu: 'La Réunion', latitude: -21.1, longitude: 55.5, attendu: false },
    { lieu: 'Londres', latitude: 51.5, longitude: 0, attendu: false },
    { lieu: 'Alger', latitude: 36.75, longitude: 3, attendu: false },
    { lieu: 'un point à l’ouest', latitude: 47, longitude: -5.1, attendu: false },
    { lieu: 'un point à l’est', latitude: 47, longitude: 10.1, attendu: false },
    { lieu: 'l’angle sud-ouest', latitude: 41, longitude: -5, attendu: true },
    { lieu: 'l’angle nord-est', latitude: 51, longitude: 10, attendu: true }
  ])('répond $attendu pour $lieu', ({ latitude, longitude, attendu }) => {
    expect(estDansLaVue(FRANCE_METROPOLITAINE)({ latitude, longitude })).toBe(attendu);
  });
});
