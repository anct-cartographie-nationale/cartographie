import { describe, expect, it } from 'vitest';
import type { Departement } from '@/libraries/collectivites';
import { departementHorsDeLaRegion } from './departement-hors-de-la-region';

const FINISTERE: Departement = {
  code: '29',
  nom: 'Finistère',
  slug: 'finistere',
  fuseauHoraire: 'Europe/Paris',
  zoom: 8,
  localisation: { latitude: 48.2, longitude: -4 }
};

describe('departementHorsDeLaRegion', () => {
  it('should be false when the departement belongs to the region', () => {
    expect(departementHorsDeLaRegion(FINISTERE, 'bretagne')).toBe(false);
  });

  it('should be true when the departement belongs to another region', () => {
    expect(departementHorsDeLaRegion(FINISTERE, 'normandie')).toBe(true);
  });

  it('should be false when the region is unknown', () => {
    expect(departementHorsDeLaRegion(FINISTERE, 'atlantide')).toBe(false);
  });

  it('should be false without region', () => {
    expect(departementHorsDeLaRegion(FINISTERE, undefined)).toBe(false);
  });
});
