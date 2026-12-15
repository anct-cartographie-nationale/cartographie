import { describe, expect, it } from 'vitest';
import { positionDeLaCarte } from './position-de-la-carte.presenter';

const FRANCE = { zoom: 5, localisation: { latitude: 46.7, longitude: 1.7 } };

const BOURGES = { zoom: 13, latitude: 47.081, longitude: 2.398 };

const SUR_LA_FRANCE = { zoom: 5, latitude: 46.7, longitude: 1.7 };

const ouverture = {
  territoire: FRANCE,
  positionImposee: undefined,
  dernierePosition: BOURGES,
  retourSurLaDernierePosition: true
};

describe('positionDeLaCarte', () => {
  it('should find the last position again when coming back to it', () => {
    expect(positionDeLaCarte(ouverture)).toStrictEqual(BOURGES);
  });

  it('should frame the territory when the person asks for another place', () => {
    expect(positionDeLaCarte({ ...ouverture, retourSurLaDernierePosition: false })).toStrictEqual(SUR_LA_FRANCE);
  });

  it('should frame the territory without a last position', () => {
    expect(positionDeLaCarte({ ...ouverture, dernierePosition: null })).toStrictEqual(SUR_LA_FRANCE);
  });

  it('should follow the position set by the integration', () => {
    expect(
      positionDeLaCarte({ ...ouverture, dernierePosition: null, positionImposee: { zoom: 8, latitude: 48.1 } })
    ).toStrictEqual({ zoom: 8, latitude: 48.1, longitude: 1.7 });
  });
});
