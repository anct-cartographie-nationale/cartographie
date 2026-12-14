import { describe, expect, it } from 'vitest';
import { priseEnChargeSpecifiqueContainsFilter } from './prise-en-charge-specifique';

describe('priseEnChargeSpecifiqueContainsFilter', () => {
  it('should build a contains filter', () => {
    expect(priseEnChargeSpecifiqueContainsFilter('Surdité')).toBe('prise_en_charge_specifique.cs.{Surdité}');
  });
});
