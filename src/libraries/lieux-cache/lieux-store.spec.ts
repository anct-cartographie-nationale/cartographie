import { describe, expect, it } from 'vitest';
import type { LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { buildStore, sourceOf, sourcesOf } from './lieux-store';

const lieu = (id: string, nom: string, source = 'source'): LieuxRouteResponse[number] => ({
  id,
  nom,
  pivot: '',
  adresse: { code_insee: '75056', commune: 'Paris', nom_voie: '', code_postal: '75000', numero_voie: '', repetition: '' },
  date_maj: '2026-01-01',
  source,
  horaires: 'Mo-Fr 09:00-18:00'
});

const lieux = [lieu('1', 'Zèbre'), lieu('2', 'abri'), lieu('3', 'Écluse'), lieu('4', 'Bateau')];

describe('buildStore', () => {
  it('should sort the lieux by name in french, ignoring case and accents', () => {
    expect(buildStore(lieux).all.map(({ nom }) => nom)).toStrictEqual(['abri', 'Bateau', 'Écluse', 'Zèbre']);
  });

  it('should not sort the given lieux in place', () => {
    buildStore(lieux);

    expect(lieux.map(({ id }) => id)).toStrictEqual(['1', '2', '3', '4']);
  });

  it('should index the lieux by id', () => {
    expect(buildStore(lieux).byId.get('3')?.nom).toBe('Écluse');
  });

  it('should keep the opening hours of the lieux', () => {
    expect(buildStore(lieux).openingHours.get('1')?.getState(new Date('2026-12-16T10:00:00'))).toBe(true);
  });
});

describe('sourceOf', () => {
  const source = sourceOf(buildStore(lieux));

  it('should give all the lieux of the store', async () => {
    expect((await source.getAllLieux()).map(({ id }) => id)).toStrictEqual(['2', '4', '3', '1']);
  });

  it('should give a lieu of the store by its id', async () => {
    expect((await source.getLieuById('4'))?.nom).toBe('Bateau');
  });

  it('should give no lieu for an unknown id', async () => {
    expect(await source.getLieuById('inconnu')).toBeUndefined();
  });

  it('should give the opening hours of the store', async () => {
    expect((await source.getOpeningHoursCache()).get('2')?.getState(new Date('2026-12-19T10:00:00'))).toBe(false);
  });
});

describe('sourcesOf', () => {
  it('should give each source once, sorted in french, without empty ones', () => {
    expect(
      sourcesOf([
        lieu('1', 'a', 'Mednum'),
        lieu('2', 'b', 'aidants'),
        lieu('3', 'c', ''),
        lieu('4', 'd', 'Mednum'),
        lieu('5', 'e', 'Émeraude')
      ])
    ).toStrictEqual(['aidants', 'Émeraude', 'Mednum']);
  });
});
