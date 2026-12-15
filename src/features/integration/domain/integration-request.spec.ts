import { describe, expect, it } from 'vitest';
import { SORTIES, TERRITOIRES_ADMINISTRATIFS, VUES } from './integration-request';

describe('integration request', () => {
  it('should offer the outputs of an integration', () => {
    expect(SORTIES).toEqual(['lien', 'qr-code', 'iframe', 'web-component']);
  });

  it('should offer the views of the map', () => {
    expect(VUES).toEqual(['filtree', 'centree']);
  });

  it('should identify a region, a departement and a commune by their code alone', () => {
    expect(TERRITOIRES_ADMINISTRATIFS).toEqual(['region', 'departement', 'commune']);
  });
});
