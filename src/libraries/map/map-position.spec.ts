import { describe, expect, it } from 'vitest';
import { lireMapPosition } from './map-position';

describe('position de la carte lue dans l’adresse', () => {
  it('lit la latitude, la longitude et le zoom', () => {
    expect(lireMapPosition({ latitude: '47.08', longitude: '2.39', zoom: '12' })).toEqual({
      latitude: 47.08,
      longitude: 2.39,
      zoom: 12
    });
  });

  it('accepte une adresse sans position', () => {
    expect(lireMapPosition({})).toStrictEqual({});
  });

  it('ignore une valeur qui n’est pas un nombre et garde les autres', () => {
    expect(lireMapPosition({ latitude: 'nord', longitude: '2.39' })).toStrictEqual({ longitude: 2.39 });
  });

  it('ignore une valeur infinie', () => {
    expect(lireMapPosition({ zoom: 'Infinity' })).toStrictEqual({});
  });
});
