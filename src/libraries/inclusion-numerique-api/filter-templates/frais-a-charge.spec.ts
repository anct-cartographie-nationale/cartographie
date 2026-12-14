import { describe, expect, it } from 'vitest';
import { fraisAChargeContainsFilter } from './frais-a-charge';

describe('fraisAChargeContainsFilter', () => {
  it('should build a contains filter', () => {
    expect(fraisAChargeContainsFilter('Gratuit')).toBe('frais_a_charge.cs.{Gratuit}');
  });
});
