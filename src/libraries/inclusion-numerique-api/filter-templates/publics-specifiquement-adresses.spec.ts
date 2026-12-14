import { describe, expect, it } from 'vitest';
import { publicsSpecifiquementAdressesContainsFilter } from './publics-specifiquement-adresses';

describe('publicsSpecifiquementAdressesContainsFilter', () => {
  it('should build a contains filter', () => {
    expect(publicsSpecifiquementAdressesContainsFilter('Seniors')).toBe('publics_specifiquement_adresses.cs.{Seniors}');
  });
});
