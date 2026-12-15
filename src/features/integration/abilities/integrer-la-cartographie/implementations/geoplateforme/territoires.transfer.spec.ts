import { describe, expect, it } from 'vitest';
import type { GeocodedCommune, GeocodedEpci } from '@/libraries/geoplateforme';
import { toCommunes, toEpcis } from './territoires.transfer';

const lyon: GeocodedCommune = {
  code: '69123',
  nom: 'Lyon',
  codeDepartement: '69',
  population: 520_774,
  latitude: 45.758,
  longitude: 4.835
};

const metropole: GeocodedEpci = {
  id: '200046977',
  nom: 'Métropole de Lyon',
  communes: ['69123', '69266'],
  latitude: 45.758,
  longitude: 4.835
};

describe('toCommunes', () => {
  it('should keep the code, the departement and the position of a commune', () => {
    expect(toCommunes([lyon])).toStrictEqual([
      { code: '69123', nom: 'Lyon', codeDepartement: '69', localisation: { latitude: 45.758, longitude: 4.835 } }
    ]);
  });

  it.each<[string, Partial<GeocodedCommune>]>([
    ['code', { code: '' }],
    ['latitude', { latitude: 0 }],
    ['longitude', { longitude: 0 }]
  ])('should drop a commune without %s', (_, manque) => {
    expect(toCommunes([{ ...lyon, ...manque }])).toStrictEqual([]);
  });
});

describe('toEpcis', () => {
  it('should keep the identifier, the communes and the position of an EPCI', () => {
    expect(toEpcis([metropole])).toStrictEqual([
      {
        code: '200046977',
        nom: 'Métropole de Lyon',
        communes: ['69123', '69266'],
        localisation: { latitude: 45.758, longitude: 4.835 }
      }
    ]);
  });

  it.each<[string, Partial<GeocodedEpci>]>([
    ['identifier', { id: '' }],
    ['latitude', { latitude: 0 }],
    ['longitude', { longitude: 0 }],
    ['commune', { communes: [] }]
  ])('should drop an EPCI without %s', (_, manque) => {
    expect(toEpcis([{ ...metropole, ...manque }])).toStrictEqual([]);
  });
});
