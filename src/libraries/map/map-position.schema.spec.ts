import { describe, expect, it } from 'vitest';
import { mapPositionSchema } from './map-position.schema';

describe('position de la carte lue dans l’adresse', () => {
  it('lit la latitude, la longitude et le zoom', () => {
    expect(mapPositionSchema.parse({ latitude: '47.08', longitude: '2.39', zoom: '12' })).toEqual({
      latitude: 47.08,
      longitude: 2.39,
      zoom: 12
    });
  });

  it('accepte une adresse sans position', () => {
    expect(mapPositionSchema.parse({})).toEqual({});
  });

  it('ignore une valeur qui n’est pas un nombre et garde les autres', () => {
    expect(mapPositionSchema.parse({ latitude: 'nord', longitude: '2.39' })).toEqual({ latitude: undefined, longitude: 2.39 });
  });
});
