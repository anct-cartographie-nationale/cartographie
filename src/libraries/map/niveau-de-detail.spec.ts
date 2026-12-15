import { describe, expect, it } from 'vitest';
import { maillage, niveauDeDetail } from './niveau-de-detail';

describe('niveauDeDetail', () => {
  it('should show the regions from afar', () => {
    expect(niveauDeDetail(5.5)).toBe('regions');
  });

  it('should still show the regions at zoom 7', () => {
    expect(niveauDeDetail(7)).toBe('regions');
  });

  it('should show the departements just after zoom 7', () => {
    expect(niveauDeDetail(7.1)).toBe('departements');
  });

  it('should still show the departements at zoom 9', () => {
    expect(niveauDeDetail(9)).toBe('departements');
  });

  it('should show the lieux just after zoom 9', () => {
    expect(niveauDeDetail(9.1)).toBe('lieux');
  });
});

describe('maillage', () => {
  it('should mesh by departement while the map shows the regions', () => {
    expect(maillage(5.5)).toBe('departement');
  });

  it('should still mesh by departement at zoom 9', () => {
    expect(maillage(9)).toBe('departement');
  });

  it('should mesh by epci just after zoom 9', () => {
    expect(maillage(9.1)).toBe('epci');
  });

  it('should still mesh by epci just before zoom 12', () => {
    expect(maillage(11.9)).toBe('epci');
  });

  it('should mesh by commune from zoom 12', () => {
    expect(maillage(12)).toBe('commune');
  });
});
