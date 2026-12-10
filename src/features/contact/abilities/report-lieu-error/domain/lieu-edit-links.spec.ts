import { describe, expect, it } from 'vitest';
import { coopLieuUrl, monInclusionNumeriqueLieuUrl } from './lieu-edit-links';

describe('lieu edit links', () => {
  it('should get the url of the lieu on La Coop', () => {
    expect(coopLieuUrl('6403')).toBe('https://coop-numerique.anct.gouv.fr/coop/lieux-activite/registre/6403');
  });

  it('should get the url of the lieu on Mon Inclusion Numérique', () => {
    expect(monInclusionNumeriqueLieuUrl('6403')).toBe('https://mon.inclusion-numerique.anct.gouv.fr/lieu/6403');
  });
});
