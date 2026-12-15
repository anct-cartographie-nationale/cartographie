import { describe, expect, it } from 'vitest';
import { SORTIES, VUES } from './integration-request';

describe('integration request', () => {
  it('should offer the outputs of an integration', () => {
    expect(SORTIES).toEqual(['lien', 'qr-code', 'iframe', 'web-component']);
  });

  it('should offer the views of the map', () => {
    expect(VUES).toEqual(['filtree', 'centree']);
  });
});
